# AR CONSEIL — site vitrine

Site statique (HTML, CSS, JavaScript), sans étape de compilation. Compatible GitHub Pages : publier la racine du dépôt.

- `index.html` : accueil (maquette « Accueil 1 » + retours d'Alexis ROLLET du 14/12/2026)
- `le-cabinet.html` : page Le cabinet
- `transaction-immobiliere.html`, `expertise-evaluation-immobiliere.html`, `biens-a-vendre.html`, `contact.html` : gabarits d'attente (pages non maquettées)
- `assets/css/style.css` : charte (Prata, Inter, palette) et animations
- `assets/js/main.js` : animations de texte, apparitions au défilement, transition de page, menu mobile

Les pages portent `noindex, nofollow` tant que le site est en validation : retirer cette balise à la mise en ligne.

## Versions

- Racine : V1 (accueil et page Le cabinet d'après les maquettes).
- `v2/` : V2 (premier écran du cabinet, citation, pages Contact, Biens, Références, Expertises, témoignages).
- `v3/` : V3, version de travail courante.
  - Pages en français dans `v3/`, pages en anglais dans `v3/en/` (mêmes noms de fichiers, bascule FR / EN dans l'en-tête).
  - Une page par bien à vendre (`appartement-…html`, `maison-…html`). Les annonces, prix, diagnostics et témoignages sont des contenus d'exemple à remplacer.
  - En-tête fixe avec effet verre dépoli au défilement, animations rejouées à l'envers quand on remonte.
  - Le formulaire de contact ouvre la messagerie du visiteur (pas de serveur) : à brancher sur un service d'envoi à la mise en ligne.
  - `alexis-bureau.jpg` et `hero-bureau.jpg` sont des agrandissements x2 des fichiers fournis (641 px et 1937 px de large) : à remplacer par les originaux du photographe.
