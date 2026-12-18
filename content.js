window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  if (!event.data || event.data.source !== "AUTO_MUTE_MIC_EXT") return;

  // Vérification indispensable : évite toute erreur si l'extension a été rechargée
  if (!chrome?.runtime?.id) return;

  try {
    const maybePromise = chrome.runtime.sendMessage({
      type: "MIC_STATE_CHANGE",
      active: Boolean(event.data.micActive)
    });
    if (maybePromise && typeof maybePromise.catch === "function") {
      maybePromise.catch(() => {});
    }
  } catch (_) {
    // Ignore silencieusement
  }
});
