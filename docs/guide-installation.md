# Guide d'installation et de référence — Auto-Pause YouTube au Micro (v1.2)

Ce guide vous permet de déployer l'extension sur n'importe quel navigateur basé sur Chromium (**Chrome**, **Brave**, **Edge**) sous **macOS** ou **Windows**.

## 1. Structure du dossier

```text
auto-mute-mic/
├── manifest.json
├── inject.js
├── content.js
├── background.js
├── popup.html
├── popup.js
├── README.md
└── docs/
    ├── guide-installation.md
    ├── code-commente-reference.md
    └── guide-publication-github.md
```

## 2. Installation pas à pas

1. Placez le dossier `auto-mute-mic/` à un emplacement permanent (évitez `Téléchargements` pour ne pas le supprimer par erreur).
2. Ouvrez la page des extensions :
   - Chrome : `chrome://extensions`
   - Brave : `brave://extensions`
   - Edge : `edge://extensions`
3. Activez le **Mode développeur** (coin supérieur droit).
4. Cliquez sur **Charger l'extension non empaquetée**.
5. Sélectionnez le dossier `auto-mute-mic/` (celui qui contient `manifest.json`).
6. **Important** : rechargez tous les onglets déjà ouverts (YouTube, Gemini, etc.) avec `F5` / `Cmd+R`.

## 3. Configuration et raccourci

- **Épinglez** l'extension dans la barre d'outils pour voir le badge `ON` / `OFF`.
- Cliquez sur l'icône pour ouvrir la popup :
  - Activer / désactiver l'extension.
  - Choisir entre **Pause** (recommandé) et **Mute**.
  - Régler le **délai avant reprise** (`0` = immédiat, `1,0 s` par défaut, jusqu'à `5,0 s`).
- **Raccourci clavier** : `Alt+Shift+M` (modifiable sur `chrome://extensions/shortcuts`).

## 4. Dépannage rapide

- **La musique ne se coupe pas** : vérifiez que le badge affiche `ON`, rechargez l'onglet Gemini et l'onglet YouTube, et vérifiez que le site utilise bien `getUserMedia`.
- **La musique ne repart pas après la dictée** : certains sites gardent le flux micro ouvert quelques secondes en veille. Désactivez/réactivez via `Alt+Shift+M` ou rechargez l'onglet.
