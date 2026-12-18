(() => {
  const notifiedState = { active: false };
  const activeAudioTracks = new Set();
  let activeSpeechRecognitions = 0;
  let stopDebounceTimer = null;

  function sendState(active) {
    if (active === notifiedState.active) return;
    notifiedState.active = active;
    window.postMessage({ source: "AUTO_MUTE_MIC_EXT", micActive: active }, "*");
  }

  function syncState() {
    const isNowActive = activeAudioTracks.size > 0 || activeSpeechRecognitions > 0;

    if (isNowActive) {
      // Micro actif : on annule toute demande d'arrêt en attente et on notifie immédiatement
      if (stopDebounceTimer !== null) {
        clearTimeout(stopDebounceTimer);
        stopDebounceTimer = null;
      }
      sendState(true);
    } else {
      // Micro inactif : on attend 300 ms pour absorber les micro-coupures / changements de piste
      if (stopDebounceTimer !== null) return;
      stopDebounceTimer = setTimeout(() => {
        stopDebounceTimer = null;
        if (activeAudioTracks.size === 0 && activeSpeechRecognitions === 0) {
          sendState(false);
        }
      }, 300);
    }
  }

  // 1. Interception de navigator.mediaDevices.getUserMedia
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    const originalGetUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);

    function trackLifecycle(track) {
      if (!track || track.kind !== "audio" || track.readyState === "ended") return;
      if (activeAudioTracks.has(track.id)) return;

      activeAudioTracks.add(track.id);
      syncState();

      const onTrackEnd = () => {
        if (!activeAudioTracks.has(track.id)) return;
        activeAudioTracks.delete(track.id);
        syncState();
      };

      const originalStop = track.stop.bind(track);
      track.stop = () => {
        originalStop();
        onTrackEnd();
      };

      track.addEventListener("ended", onTrackEnd, { once: true });
    }

    navigator.mediaDevices.getUserMedia = async function (constraints) {
      const stream = await originalGetUserMedia(constraints);
      if (constraints && constraints.audio) {
        const tracks = stream.getAudioTracks();
        // On attend 100 ms pour ignorer les sondes de permission fermées instantanément
        setTimeout(() => {
          tracks.forEach((t) => {
            if (t.readyState === "live") {
              trackLifecycle(t);
            }
          });
        }, 100);
      }
      return stream;
    };
  }

  // 2. Interception de SpeechRecognition / webkitSpeechRecognition
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRec && SpeechRec.prototype && SpeechRec.prototype.start) {
    const originalStart = SpeechRec.prototype.start;
    SpeechRec.prototype.start = function (...args) {
      if (!this.__autoMuteMicBound) {
        this.__autoMuteMicBound = true;
        this.addEventListener("start", () => {
          activeSpeechRecognitions++;
          syncState();
        });
        const onStop = () => {
          if (activeSpeechRecognitions > 0) activeSpeechRecognitions--;
          syncState();
        };
        this.addEventListener("end", onStop);
        this.addEventListener("error", onStop);
      }
      return originalStart.apply(this, args);
    };
  }
})();
