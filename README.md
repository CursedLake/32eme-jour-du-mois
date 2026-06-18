# 32e jour du mois

Un bocal numerique minimal pour noter les choses que l'on aimerait faire un jour, puis en tirer une pour une demi-journee dediee.

## Deploiement GitHub Pages

Cette application est statique : aucun serveur, aucune base de donnees, aucun compte utilisateur. Les donnees restent dans le stockage local du navigateur.

1. Cree un repository GitHub public, par exemple `32eme-jour-du-mois`.
2. Pousse ce dossier sur GitHub.
3. Dans le repository GitHub, va dans `Settings` puis `Pages`.
4. Dans `Build and deployment`, choisis `Deploy from a branch`.
5. Selectionne la branche `main` et le dossier `/root`.
6. Enregistre.

L'URL aura la forme :

```text
https://TON-PSEUDO.github.io/32eme-jour-du-mois/
```

Sur l'iPhone, ouvre cette URL avec Safari puis utilise le bouton de partage et `Sur l'ecran d'accueil`.

## Migration depuis l'adresse locale

Le stockage du navigateur depend de l'adresse du site. Les choses ajoutees sur `http://192.168...` ne seront donc pas visibles automatiquement sur `https://...`.

1. Ouvre l'ancienne adresse locale.
2. Utilise `Exporter`.
3. Ouvre la nouvelle adresse GitHub Pages.
4. Utilise `Importer` avec le fichier exporte.

## Mise a jour

Apres une modification :

```bash
git add .
git commit -m "Update app"
git push
```

GitHub Pages republie ensuite le site automatiquement.
