# Référence technique commentée — Auto-Pause YouTube au Micro (v1.2)

Ce document détaille le rôle de chaque fichier et des blocs principaux de l'extension.

## Architecture Manifest V3

1. **`manifest.json`** : déclare les permissions (`tabs`, `scripting`, `storage`), le `service_worker`, la popup, le raccourci clavier `toggle-enabled` et les deux mondes d'injection (`MAIN` et `ISOLATED`).
2. **`inject.js` (`world: "MAIN"`)** : s'exécute dans le contexte JavaScript réel de la page pour surcharger (`monkey-patch`) `navigator.mediaDevices.getUserMedia`. Suit chaque piste audio (`track.id`), intercepte `track.stop()` ainsi que l'événement `ended`, et notifie `content.js` via `window.postMessage`.
3. **`content.js` (`world: "ISOLATED"`)** : joue le rôle de passerelle sécurisée. Écoute les messages `AUTO_MUTE_MIC_EXT` venant de la même fenêtre et les transmet au `service_worker` via `chrome.runtime.sendMessage`.
4. **`background.js` (Service Worker)** :
   - Stocke et lit les réglages (`enabled`, `mode`, `resumeDelay`) dans `chrome.storage.local`.
   - Met à jour le badge `ON` (vert) / `OFF` (gris).
   - Écoute le raccourci clavier `chrome.commands.onCommand`.
   - Gère la liste `activeMicTabs` (onglets utilisant le micro) et `pausedYouTubeTabIds` (uniquement les onglets YouTube coupés par l'extension).
   - Utilise `scheduleResume()` et `clearResumeTimer()` pour appliquer le délai configurable et l'annuler si l'utilisateur reparle.
5. **`popup.html`** : interface compacte en mode sombre (case à cocher `ON/OFF`, boutons `Pause`/`Mute`, curseur de délai `0` à `5000 ms` par pas de `500 ms`).
6. **`popup.js`** : lit les valeurs initiales depuis `chrome.storage.local`, met à jour l'interface (`renderMode`, `renderDelay`) et enregistre chaque changement en temps réel.
