const toggleEnabled = document.getElementById("toggle-enabled");
const btnPause = document.getElementById("mode-pause");
const btnMute = document.getElementById("mode-mute");
const delaySlider = document.getElementById("resume-delay");
const delayValue = document.getElementById("delay-value");
const btnRestore = document.getElementById("btn-restore");

function renderMode(mode) {
  btnPause.classList.toggle("active", mode === "pause");
  btnMute.classList.toggle("active", mode === "mute");
}

function renderDelay(ms) {
  const seconds = (Number(ms) / 1000).toFixed(1).replace(".", ",");
  delayValue.textContent = ms === 0 ? "Immédiat" : `${seconds} s`;
}

chrome.storage.local.get(
  { enabled: true, mode: "pause", resumeDelay: 1000 },
  (data) => {
    toggleEnabled.checked = Boolean(data.enabled);
    renderMode(data.mode === "mute" ? "mute" : "pause");
    delaySlider.value = String(data.resumeDelay);
    renderDelay(Number(data.resumeDelay));
  }
);

toggleEnabled.addEventListener("change", () => {
  chrome.storage.local.set({ enabled: toggleEnabled.checked });
});

btnPause.addEventListener("click", () => {
  chrome.storage.local.set({ mode: "pause" });
  renderMode("pause");
});

btnMute.addEventListener("click", () => {
  chrome.storage.local.set({ mode: "mute" });
  renderMode("mute");
});

delaySlider.addEventListener("input", () => {
  const ms = Number(delaySlider.value);
  renderDelay(ms);
  chrome.storage.local.set({ resumeDelay: ms });
});

btnRestore.addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "FORCE_RESTORE" }, () => {
    const original = btnRestore.textContent;
    btnRestore.textContent = "Son réactivé ✓";
    setTimeout(() => {
      btnRestore.textContent = original;
    }, 1200);
  });
});
