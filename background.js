const DEFAULT_SETTINGS = {
  enabled: true,
  mode: "pause",      // "pause" ou "mute"
  resumeDelay: 1000   // délai en ms avant de relancer le son (1000 = 1s)
};

let resumeTimer = null;
// File d'attente pour éviter les conflits quand deux messages arrivent à la milliseconde près
let opChain = Promise.resolve();

function enqueue(fn) {
  opChain = opChain.then(fn).catch(() => {});
  return opChain;
}

// --- État persistant (survit à la mise en veille du service worker) ---
async function getSessionState() {
  const data = await chrome.storage.session.get({
    activeMicTabs: [],
    silencedTabIds: [],
    silencedMode: "pause"
  });
  return {
    activeMicTabs: new Set(data.activeMicTabs),
    silencedTabIds: new Set(data.silencedTabIds),
    silencedMode: data.silencedMode === "mute" ? "mute" : "pause"
  };
}

async function saveSessionState({ activeMicTabs, silencedTabIds, silencedMode }) {
  await chrome.storage.session.set({
    activeMicTabs: Array.from(activeMicTabs),
    silencedTabIds: Array.from(silencedTabIds),
    silencedMode
  });
}

async function getSettings() {
  const data = await chrome.storage.local.get(DEFAULT_SETTINGS);
  const parsedDelay = Number(data.resumeDelay);
  return {
    enabled: Boolean(data.enabled),
    mode: data.mode === "mute" ? "mute" : "pause",
    resumeDelay: Number.isFinite(parsedDelay) ? Math.max(0, parsedDelay) : 1000
  };
}

function clearResumeTimer() {
  if (resumeTimer !== null) {
    clearTimeout(resumeTimer);
    resumeTimer = null;
  }
}

async function updateBadge(enabled) {
  await chrome.action.setBadgeText({ text: enabled ? "ON" : "OFF" });
  await chrome.action.setBadgeBackgroundColor({
    color: enabled ? "#16a34a" : "#64748b"
  });
}

chrome.runtime.onInstalled.addListener(async () => {
  const settings = await getSettings();
  await chrome.storage.local.set(settings);
  await updateBadge(settings.enabled);
});

chrome.runtime.onStartup.addListener(async () => {
  const settings = await getSettings();
  await updateBadge(settings.enabled);
  await saveSessionState({
    activeMicTabs: new Set(),
    silencedTabIds: new Set(),
    silencedMode: settings.mode
  });
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.enabled) {
    const isEnabled = Boolean(changes.enabled.newValue);
    enqueue(async () => {
      await updateBadge(isEnabled);
      if (!isEnabled) {
        clearResumeTimer();
        await restoreSilencedTabs();
      }
    });
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-enabled") return;
  const settings = await getSettings();
  await chrome.storage.local.set({ enabled: !settings.enabled });
});

function scheduleResume(delayMs) {
  clearResumeTimer();
  if (delayMs <= 0) {
    enqueue(() => restoreSilencedTabs());
    return;
  }
  resumeTimer = setTimeout(() => {
    resumeTimer = null;
    enqueue(async () => {
      const state = await getSessionState();
      if (state.activeMicTabs.size === 0 && state.silencedTabIds.size > 0) {
        await restoreSilencedTabs();
      }
    });
  }, delayMs);
}

// Coupe tous les onglets qui produisent actuellement du son (hors onglet qui utilise le micro)
async function silenceAudibleTabs(mode, excludeTabId) {
  const state = await getSessionState();
  const audibleTabs = await chrome.tabs.query({ audible: true });
  const newlySilenced = new Set(state.silencedTabIds);

  for (const tab of audibleTabs) {
    if (tab.id === excludeTabId) continue;

    if (mode === "mute") {
      if (!tab.mutedInfo?.muted) {
        try {
          await chrome.tabs.update(tab.id, { muted: true });
          newlySilenced.add(tab.id);
        } catch (_) {}
      }
    } else {
      try {
        const results = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => {
            const mediaEls = Array.from(document.querySelectorAll("video, audio"));
            let pausedAny = false;
            for (const el of mediaEls) {
              if (!el.paused && !el.ended) {
                el.pause();
                el.dataset.autoMuteMicPaused = "1";
                pausedAny = true;
              }
            }
            return pausedAny;
          }
        });
        if (results && results[0]?.result === true) {
          newlySilenced.add(tab.id);
        }
      } catch (_) {
        if (!tab.mutedInfo?.muted) {
          try {
            await chrome.tabs.update(tab.id, { muted: true });
            newlySilenced.add(tab.id);
          } catch (_) {}
        }
      }
    }
  }

  await saveSessionState({
    activeMicTabs: state.activeMicTabs,
    silencedTabIds: newlySilenced,
    silencedMode: mode
  });
}

// Réactive uniquement les onglets que l'extension a coupés
async function restoreSilencedTabs() {
  const state = await getSessionState();
  if (state.silencedTabIds.size === 0) return;

  for (const tabId of state.silencedTabIds) {
    try {
      await chrome.tabs.update(tabId, { muted: false });
    } catch (_) {}

    if (state.silencedMode === "pause") {
      try {
        await chrome.scripting.executeScript({
          target: { tabId },
          func: () => {
            const mediaEls = Array.from(document.querySelectorAll("video, audio"));
            for (const el of mediaEls) {
              if (el.dataset.autoMuteMicPaused === "1") {
                delete el.dataset.autoMuteMicPaused;
                if (el.paused) {
                  el.play().catch(() => {});
                }
              }
            }
          }
        });
      } catch (_) {}
    }
  }

  await saveSessionState({
    activeMicTabs: state.activeMicTabs,
    silencedTabIds: new Set(),
    silencedMode: state.silencedMode
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "FORCE_RESTORE") {
    clearResumeTimer();
    enqueue(async () => {
      await restoreSilencedTabs();
      const state = await getSessionState();
      await saveSessionState({
        activeMicTabs: new Set(),
        silencedTabIds: new Set(),
        silencedMode: state.silencedMode
      });
      sendResponse({ ok: true });
    });
    return true;
  }

  if (msg.type !== "MIC_STATE_CHANGE" || !sender.tab) return;

  const tabId = sender.tab.id;
  enqueue(async () => {
    const settings = await getSettings();
    const state = await getSessionState();

    if (msg.active) {
      clearResumeTimer();
      state.activeMicTabs.add(tabId);
      await saveSessionState(state);
      if (settings.enabled) {
        await silenceAudibleTabs(settings.mode, tabId);
      }
    } else {
      state.activeMicTabs.delete(tabId);
      await saveSessionState(state);
      if (state.activeMicTabs.size === 0 && state.silencedTabIds.size > 0) {
        scheduleResume(settings.resumeDelay);
      }
    }
  });
});

chrome.tabs.onRemoved.addListener((tabId) => {
  enqueue(async () => {
    const state = await getSessionState();
    if (state.activeMicTabs.has(tabId)) {
      state.activeMicTabs.delete(tabId);
      await saveSessionState(state);
      if (state.activeMicTabs.size === 0 && state.silencedTabIds.size > 0) {
        const settings = await getSettings();
        scheduleResume(settings.resumeDelay);
      }
    }
  });
});
