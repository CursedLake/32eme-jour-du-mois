# 32e jour du mois

Un petit bocal numerique pour noter les choses que l'on aimerait faire un jour, puis en tirer une pour une demi-journee dediee.

Application : https://cursedlake.github.io/32eme-jour-du-mois/

## Principe

L'application sert a noter les phrases du type :

- il faudrait que...
- j'aimerais bien...
- un jour, je devrais...

Le but n'est pas de piocher dedans des que quelques minutes se liberent, mais de reserver une demi-journee et de faire uniquement la chose tiree jusqu'a ce qu'elle soit terminee.

## Confidentialite

Cette application est statique : pas de serveur applicatif, pas de compte, pas de base de donnees.

Les donnees restent dans le stockage local du navigateur de l'appareil. Elles ne sont pas envoyees a GitHub ni a un service tiers.

Le bouton `Exporter` cree un fichier JSON en clair contenant le bocal. Ce fichier doit etre garde comme une sauvegarde personnelle.

## Installation iPhone

1. Ouvrir https://cursedlake.github.io/32eme-jour-du-mois/ dans Safari.
2. Toucher le bouton de partage.
3. Choisir `Sur l'ecran d'accueil`.

## Developpement local

```bash
python3 -m http.server 4173
```

Puis ouvrir :

```text
http://localhost:4173
```

## Mise a jour

```bash
git add .
git commit -m "Update app"
git push
```

GitHub Pages republie ensuite le site automatiquement.
