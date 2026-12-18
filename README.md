# Auto-Pause YouTube au Micro (v1.2)

Extension navigateur open-source (**Manifest V3**, 100 % locale) qui met automatiquement **en pause** ou **en sourdine (mute)** vos onglets **YouTube** dès qu'un autre onglet (Gemini, outil de dictée, visio…) active votre microphone, puis relance la musique après un **délai configurable**.

## Fonctionnalités

- **Détection automatique du micro** via interception de `navigator.mediaDevices.getUserMedia`.
- **Deux modes au choix** :
  - **Pause** : met la vidéo en pause et la relance exactement au même endroit.
  - **Mute** : coupe le son de l'onglet sans interrompre la lecture.
- **Délai de reprise configurable** (`0` à `5 s`, par pas de `0,5 s`) : évite les reprises brusques entre deux phrases. Si vous reparlez pendant le compte à rebours, il est automatiquement annulé.
- **Popup en mode sombre** accessible depuis la barre d'outils.
- **Raccourci clavier global** : `Alt+Shift+M` (Windows) / `Option+Shift+M` (macOS) pour activer/désactiver instantanément.
- **Badge d'état** (`ON` en vert / `OFF` en gris) sur l'icône de l'extension.
- **100 % locale** : aucune télémétrie, aucune requête externe.

## Installation (Chrome, Brave, Edge)

1. Téléchargez et décompressez le dossier `auto-mute-mic/`.
2. Ouvrez `chrome://extensions` (ou `brave://extensions` / `edge://extensions`).
3. Activez le **Mode développeur** (en haut à droite).
4. Cliquez sur **Charger l'extension non empaquetée** et sélectionnez le dossier `auto-mute-mic/`.
5. **Rechargez** vos onglets déjà ouverts (YouTube et Gemini) pour activer l'injection.

## Documentation incluse

- `docs/guide-installation.md` : guide d'installation, d'utilisation et de dépannage étape par étape.
- `docs/code-commente-reference.md` : code complet des 6 fichiers commentés ligne par ligne.
- `docs/guide-publication-github.md` : procédure pas à pas pour publier ce dépôt sur GitHub.

## Licence

MIT
