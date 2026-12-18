(() => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;

  const originalGetUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  let activeAudioTracks = new Set();

  function notify(micActive) {
    window.postMessage({ source: "AUTO_MUTE_MIC_EXT", micActive }, "*");
  }

  function trackLifecycle(track) {
    if (track.kind !== "audio") return;
    if (activeAudioTracks.has(track.id)) return;

    activeAudioTracks.add(track.id);
    if (activeAudioTracks.size === 1) {
      notify(true);
    }

    const onTrackEnd = () => {
      activeAudioTracks.delete(track.id);
      if (activeAudioTracks.size === 0) {
        notify(false);
      }
    };

    // Intercepte l'arrêt explicite par le site (track.stop())
    const originalStop = track.stop.bind(track);
    track.stop = () => {
      originalStop();
      onTrackEnd();
    };

    // Intercepte l'arrêt naturel / système
    track.addEventListener("ended", onTrackEnd, { once: true });
  }

  navigator.mediaDevices.getUserMedia = async function (constraints) {
    const stream = await originalGetUserMedia(constraints);
    if (constraints && constraints.audio) {
      stream.getAudioTracks().forEach(trackLifecycle);
    }
    return stream;
  };
})();
