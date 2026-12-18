window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  if (event.data && event.data.source === "AUTO_MUTE_MIC_EXT") {
    chrome.runtime.sendMessage({
      type: "MIC_STATE_CHANGE",
      active: event.data.micActive
    }).catch(() => {
      // Ignore si le service worker est en cours de réveil/rechargement
    });
  }
});
