# Auto Mute Mic (v1.5)

Extension navigateur open-source (**Manifest V3**, 100 % locale) qui met automatiquement **en pause** ou **en sourdine (mute)** **tous vos onglets audio et vidéo** (YouTube, Spotify Web, Deezer, Twitch, SoundCloud…) dès qu'un autre onglet (Gemini, outil de dictée, visio…) active votre microphone, puis relance le son après un **délai configurable**.

## Fonctionnalités

- **Compatible avec tous les sites audio/vidéo** : cible dynamiquement tous les onglets qui produisent du son (`chrome.tabs.query({ audible: true })`) et gère les balises `<video>` et `<audio>`.
- **Détection fiable du micro** :
  - Intercepte `navigator.mediaDevices.getUserMedia` (avec filtre anti-sonde de `100 ms` et anti-rebond de `300 ms` pour ignorer les micro-coupures ou tests de permission).
  - Intercepte également `SpeechRecognition` / `webkitSpeechRecognition`.
- **Deux modes au choix** :
  - **Pause** : met les médias en pause et les relance exactement au même endroit.
  - **Mute** : coupe le son de l'onglet sans interrompre la lecture.
- **Délai de reprise configurable** (`0` à `5 s`, par pas de `0,5 s`) : évite les reprises brusques entre deux phrases. Si vous reparlez pendant le compte à rebours, le timer s'annule automatiquement.
- **État persistant (Manifest V3)** : utilise `chrome.storage.session` pour survivre à la mise en veille du *service worker* et une file d'attente sérialisée pour éviter tout conflit entre événements.
- **Bouton de secours** : *« Tout réactiver maintenant »* dans la popup pour forcer la réactivation du son en un clic.
- **Popup en mode sombre**, icônes dédiées et **badge d'état** (`ON` en vert / `OFF` en gris).
- **Raccourci clavier global** : `Alt+Shift+M` (Windows) / `Option+Shift+M` (macOS) pour activer ou désactiver l'extension à la volée.
- **100 % locale** : aucune télémétrie, aucune requête externe.

## Installation (Chrome, Brave, Edge)

1. Téléchargez et décompressez l'archive de la dernière **Release** (ou clonez ce dépôt).
2. Ouvrez `chrome://extensions` (ou `brave://extensions` / `edge://extensions`).
3. Activez le **Mode développeur** (en haut à droite).
4. Cliquez sur **Charger l'extension non empaquetée** et sélectionnez le dossier `auto-mute-mic/`.
5. **Rechargez** vos onglets déjà ouverts (Gemini, YouTube, etc.) pour activer l'injection.

> **Mise à jour depuis une ancienne version :** après avoir remplacé les fichiers du dossier, cliquez sur **Recharger** (ou **Supprimer** puis recharger) sur la fiche de l'extension, puis rechargez vos onglets ouverts (`F5` / `Cmd+R`).

## Documentation incluse

- `docs/guide-installation.md` : guide d'installation, d'utilisation et de dépannage étape par étape.
- `docs/code-commente-reference.md` : référence technique de l'architecture.
- `docs/guide-publication-github.md` : procédure de mise en ligne sur GitHub.

## Licence

MIT
