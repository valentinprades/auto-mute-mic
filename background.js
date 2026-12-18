const DEFAULT_SETTINGS = {
  enabled: true,
  mode: "pause",      // "pause" ou "mute"
  resumeDelay: 1000   // délai en ms avant de relancer YouTube (1000 = 1s)
};

let activeMicTabs = new Set();
let pausedYouTubeTabIds = new Set();
let resumeTimer = null;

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

// Initialisation au démarrage / installation
chrome.runtime.onInstalled.addListener(async () => {
  const settings = await getSettings();
  await chrome.storage.local.set(settings);
  await updateBadge(settings.enabled);
});

chrome.runtime.onStartup.addListener(async () => {
  const settings = await getSettings();
  await updateBadge(settings.enabled);
});

// Synchronisation du badge si modifié depuis la popup
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.enabled) {
    const isEnabled = Boolean(changes.enabled.newValue);
    updateBadge(isEnabled);
    if (!isEnabled && pausedYouTubeTabIds.size > 0) {
      clearResumeTimer();
      handleYouTubeTabs(false);
    }
  }
});

// Raccourci clavier global (Alt+Shift+M)
chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-enabled") return;
  const settings = await getSettings();
  await chrome.storage.local.set({ enabled: !settings.enabled });
});

function scheduleResume(mode, delayMs) {
  clearResumeTimer();
  if (delayMs <= 0) {
    handleYouTubeTabs(false, mode);
    return;
  }
  resumeTimer = setTimeout(() => {
    resumeTimer = null;
    if (activeMicTabs.size === 0 && pausedYouTubeTabIds.size > 0) {
      handleYouTubeTabs(false, mode);
    }
  }, delayMs);
}

chrome.runtime.onMessage.addListener(async (msg, sender) => {
  if (msg.type !== "MIC_STATE_CHANGE" || !sender.tab) return;

  const settings = await getSettings();
  const tabId = sender.tab.id;

  if (msg.active) {
    // Si un délai de reprise était en cours, on l'annule : l'utilisateur reparle
    clearResumeTimer();
    const wasIdle = activeMicTabs.size === 0;
    activeMicTabs.add(tabId);
    if (wasIdle && settings.enabled && pausedYouTubeTabIds.size === 0) {
      handleYouTubeTabs(true, settings.mode);
    }
  } else {
    activeMicTabs.delete(tabId);
    if (activeMicTabs.size === 0 && pausedYouTubeTabIds.size > 0) {
      scheduleResume(settings.mode, settings.resumeDelay);
    }
  }
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  if (activeMicTabs.has(tabId)) {
    activeMicTabs.delete(tabId);
    if (activeMicTabs.size === 0 && pausedYouTubeTabIds.size > 0) {
      const settings = await getSettings();
      scheduleResume(settings.mode, settings.resumeDelay);
    }
  }
});

async function handleYouTubeTabs(shouldSilence, modeOverride) {
  const mode = modeOverride || (await getSettings()).mode;
  const ytTabs = await chrome.tabs.query({ url: "*://*.youtube.com/*" });

  if (shouldSilence) {
    pausedYouTubeTabIds.clear();
    for (const tab of ytTabs) {
      if (mode === "mute") {
        if (!tab.mutedInfo?.muted) {
          await chrome.tabs.update(tab.id, { muted: true });
          pausedYouTubeTabIds.add(tab.id);
        }
      } else {
        try {
          const results = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => {
              const video = document.querySelector("video");
              if (video && !video.paused) {
                video.pause();
                return true;
              }
              return false;
            }
          });
          if (results && results[0]?.result === true) {
            pausedYouTubeTabIds.add(tab.id);
          }
        } catch (err) {
          // Ignore les onglets non scriptables
        }
      }
    }
  } else {
    for (const tabId of pausedYouTubeTabIds) {
      try {
        if (mode === "mute") {
          await chrome.tabs.update(tabId, { muted: false });
        } else {
          await chrome.scripting.executeScript({
            target: { tabId },
            func: () => {
              const video = document.querySelector("video");
              if (video && video.paused) {
                video.play();
              }
            }
          });
        }
      } catch (err) {
        // L'onglet a peut-être été fermé entre-temps
      }
    }
    pausedYouTubeTabIds.clear();
  }
}
