# Découpage administratif du Mali 2023

Site navigable (PWA, utilisable sans connexion) de toutes les circonscriptions administratives et communes du Mali, avec leur code officiel, selon trois lois du 13 mars 2023 :

- **loi n°2023-006** portant création des circonscriptions administratives : régions, cercles, arrondissements, villages, fractions, quartiers et leurs codes ;
- **loi n°2023-007** portant création des collectivités territoriales : les noms des communes ;
- **loi n°2023-005** portant statut particulier du District de Bamako.

Navigation : Capitale (District de Bamako) - Régions - Cercles - Communes - Villages, fractions et quartiers.

- 19 régions, 159 cercles, 815 communes
- 12 668 villages, fractions et quartiers, chacun avec son code à 12 chiffres
- District de Bamako : 7 arrondissements, 102 quartiers (code à 8 chiffres)

Pour l'ouvrir sur un ordinateur : double-cliquer sur `index.html`.

## Contenu

| Dossier | Contenu |
|---|---|
| `index.html`, `style.css`, `app.js` | le site |
| `data/decoupage-mali-2023.json` | l'arbre complet région › cercle › commune › localité |
| `data/decoupage-mali-2023.csv` | une ligne par localité (s'ouvre dans Excel) |
| `docs/` | les textes officiels scannés des trois lois |

## Règles suivies

- Les noms sont écrits exactement comme dans les lois, sans correction ni ajout.
- Une localité relève d'une commune ; l'arrondissement est indiqué seulement comme information administrative.
- Quand deux textes ne disent pas la même chose, les deux informations sont données avec leur source.

## Signaler une erreur

Écrire à gwokmt2q@duck.com en donnant le code et la page de la loi.

Réalisé par Mahamadou Issiaka MAIGA (MAIGUS) - [ayneha.org](https://ayneha.org)

Police : Atkinson Hyperlegible, sous licence SIL OFL 1.1 (`fonts/OFL.txt`).
