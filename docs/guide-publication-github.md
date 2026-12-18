# Guide de publication sur GitHub — Auto-Pause YouTube au Micro

## 1. Préparer le dépôt local

Dans un terminal, placez-vous dans le dossier `auto-mute-mic/` :

```bash
cd auto-mute-mic
git init
git add .
git commit -m "feat: initial release v1.2 (auto-pause YouTube on mic)"
```

## 2. Créer le dépôt sur GitHub

1. Allez sur https://github.com/new
2. Nom du dépôt : `auto-pause-youtube-mic`
3. Visibilité : Public (ou Privé)
4. Ne cochez pas « Add a README » (il est déjà présent dans le dossier).
5. Cliquez sur **Create repository**.

## 3. Pousser le code

Remplacez `VOTRE_PSEUDO` par votre nom d'utilisateur GitHub :

```bash
git branch -M main
git remote add origin https://github.com/VOTRE_PSEUDO/auto-pause-youtube-mic.git
git push -u origin main
```

## 4. Publier une Release v1.2 (optionnel)

1. Créez un tag :
   ```bash
   git tag v1.2.0
   git push origin v1.2.0
   ```
2. Sur GitHub, ouvrez l'onglet **Releases** > **Draft a new release**.
3. Sélectionnez le tag `v1.2.0`, joignez l'archive ZIP de l'extension et publiez.
