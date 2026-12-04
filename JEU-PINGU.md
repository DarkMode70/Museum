# Pingu : la dernière mémoire de 2046

Défi Kernel Panic Systems « Le pingouin prend la page ! », La Nuit de l'Info 2026.

Ce document explique le jeu à toute l'équipe, en français simple : comment on y joue, comment il fonctionne, comment le modifier sans rien casser, qui s'occupe de quoi, et comment le mettre en ligne.

## L'idée en une phrase

La page d'accueil du musée devient le terrain de jeu : chaque sol, mur, porte, objet, bouton, liste, indice, formulaire et archive du jeu est une vraie balise HTML de la page, et Pingu court, saute et ramasse des objets sur ces balises. Il n'y a pas de `<canvas>` : tout est du HTML, du CSS et du JavaScript.

## Où se trouve le jeu

Le jeu est dans la page d'accueil (`index.html`), dans la section « Le musée devient un terrain de jeu. », juste après le plan du musée. Le menu a un nouveau lien, « L'aventure de Pingu », qui y mène directement, comme le bouton « Jouer à l'aventure ». Le reste de la page d'accueil n'a pas changé.

Trois fichiers ont été ajoutés : `css/game.css` (l'apparence du jeu), `js/game.js` (le moteur du jeu) et ce document. Les trois niveaux sont écrits directement dans `index.html`, dans trois balises `<template>`.

## Comment jouer

On clique sur « Commencer l'aventure ». Les flèches gauche et droite font avancer Pingu (ou Q et D sur un clavier français, A et D sur un clavier anglais). Espace ou la flèche du haut le font sauter : un appui court donne un petit saut, un appui long un grand saut. Échap met le jeu en pause. Sur téléphone, trois boutons apparaissent sous le jeu : ◀, ▶ et « Sauter ».

Pingu a trois barres d'énergie. Toucher un obstacle ou tomber dans le vide en coûte une, et Pingu repart du dernier point de sauvegarde (le petit poteau qui s'allume quand on passe devant). Sans énergie, on recommence la salle. Le jeu se met tout seul en pause quand on fait défiler la page ou qu'on change d'onglet. Le son est désactivable et ne démarre jamais tout seul : les sons sont fabriqués par le navigateur (aucun fichier audio), seulement après un clic du joueur.

## Les trois niveaux (et leurs solutions, pour l'équipe)

**Niveau 1, « La salle des intelligences »** (thème technologie). Pingu ramasse 3 fragments d'énergie bleus, saute par-dessus une barrière corrompue, monte sur des plateformes, prend une plateforme mobile au-dessus du vide et passe sous une barrière qui monte et descend. Une porte de sécurité bloque la sortie : il faut sauter sur le bouton « ON », qui est un vrai `<button>`. Le noyau de mémoire s'allume quand les 3 fragments sont réunis.

**Niveau 2, « Le jardin de demain »** (thème environnement). Le gué est une vraie liste `<ul>` dont chaque `<li>` est une pierre ; les pierres fêlées s'effondrent si Pingu reste dessus et reviennent après quelques secondes. Ensuite, l'énigme du jardin : il faut sauter sur les boutons dans l'ordre soleil, vent, eau (« le soleil réveille le vent, puis le vent pousse l'eau »). Chaque bon bouton ajoute un `<li>` à une liste vide, et ces `<li>` forment le pont végétal. Un mauvais ordre fait faner le jardin et on recommence l'énigme. À la fin, une haie paraît infranchissable, mais sa partie basse est une illusion : Pingu passe à travers, et le dernier artefact est caché derrière.

**Niveau 3, « Le laboratoire de l'Humanité »** (thème collection insolite). Des lasers clignotent : on passe quand ils sont éteints. Un ascenseur monte Pingu jusqu'à une passerelle. En touchant l'archive cachée, un vrai `<details>` s'ouvre et révèle une note du conservateur. Les 3 souvenirs dorés parlent de la première image d'un trou noir, au cœur de la galaxie M87, dévoilée le 10 avril 2019. Le terminal est un vrai `<form>` : il s'active quand Pingu a les 3 souvenirs, et le code est **2019**. Un code trop court ou faux affiche un message d'erreur. Le bon code ouvre la dernière porte, et le dernier noyau mène à l'écran final « Mémoire de l'Humanité restaurée ! ».

Chaque fin de niveau propose aussi de visiter la vraie salle du musée qui correspond (technologie, environnement, collection insolite). Le meilleur score est gardé sur l'appareil (`localStorage`, clé `museum2046-pingu-record`). Quand le site est servi par le serveur du musée (`mcp-server/`), l'écran final propose aussi d'inscrire son score dans un classement partagé, affiché à côté du jeu et lisible par une IA ; le serveur refuse tout score au-dessus du maximum possible, 3 850 points.

## Chaque balise a un rôle dans le jeu

| Balise | Rôle dans le jeu | Où la trouver dans `index.html` |
| --- | --- | --- |
| `<div class="g-solid">` | sols, plateformes, ascenseurs | dans les trois `<template>` |
| `<div class="g-hazard">` | barrières corrompues, eau, lasers | idem |
| `<div class="g-door">` | portes qui s'ouvrent | `#porte-1`, `#porte-3` |
| `<span class="g-item">` | fragments, artefacts, souvenirs | idem |
| `<button class="g-switch">` | interrupteurs : Pingu les « clique » en sautant dessus | niveaux 1 et 2 |
| `<ul>` et `<li>` | pierres du gué, pont végétal, inventaire à droite du jeu | niveau 2 |
| `<p class="g-clue">` | indices écrits sur les murs | partout |
| `<form>`, `<label>`, `<input>` | le terminal de l'archive centrale | niveau 3 |
| `<details>` | l'archive cachée | niveau 3 |

Le bouton « Voir les balises HTML », au-dessus du jeu à côté de « Pause », affiche le nom de chaque balise directement sur le terrain, sur une étiquette dorée (un nouveau clic les cache). C'est la meilleure preuve à montrer au jury.

## Comment le moteur fonctionne (version simple)

Quand un niveau commence, `js/game.js` copie le contenu de son `<template>` dans le monde du jeu. Il lit ensuite la position et la taille de chaque élément dans la page et lui donne un rôle selon sa balise et sa classe. Soixante fois par seconde (`requestAnimationFrame`), il déplace Pingu, applique la gravité, regarde ce qu'il touche (collisions par rectangles) et met la page à jour. Quand Pingu atterrit sur un `<button>`, le moteur envoie un vrai clic à ce bouton, et c'est l'événement `click` du bouton qui ouvre la porte. Le terminal utilise le vrai événement `submit` du formulaire.

Le monde fait 960 × 540 pixels et il est agrandi ou réduit pour remplir la largeur de l'écran, ce qui garde exactement le même jeu sur ordinateur et sur téléphone. La caméra suit Pingu horizontalement. Les écouteurs d'événements de chaque niveau sont supprimés quand on change de niveau (avec un `AbortController`), et il n'y a jamais qu'une seule boucle de jeu à la fois : rejouer plusieurs fois ne ralentit pas la page.

Le clavier n'est utilisé par le jeu que pendant une partie, et seulement quand on est dans la section du jeu. Le reste du temps, Espace et les flèches font défiler la page normalement, et Tab fonctionne comme d'habitude.

## La mascotte Pingu

Nous n'avons pas trouvé de fichier officiel de la mascotte dans le projet. Le Pingu affiché est donc **provisoire** : un pingouin original dessiné uniquement avec des `<span>` (corps bleu nuit, ventre blanc, bec et pattes dorés, écharpe bleu électrique). Ce n'est pas la mascotte officielle de Kernel Panic Systems, et la page le dit à côté du jeu.

Pour mettre la mascotte officielle, quand le défi la fournit :

1. Mettre l'image (de préférence un PNG ou un SVG au fond transparent, à peu près 2 fois plus haute que large) dans `assets/images/`, par exemple `assets/images/pingu-officiel.png`.
2. Dans `js/game.js`, au tout début du fichier (section « Settings », ligne 39 environ), remplacer `pinguImage: ""` par `pinguImage: "assets/images/pingu-officiel.png"`.
3. Dans `index.html`, modifier la phrase « Pingu est provisoire… » dans la carte « La page devient le terrain de jeu », à côté du jeu.

Si l'image est introuvable, le Pingu provisoire reste affiché et la console l'indique : le jeu ne casse pas. Les animations (course, saut, chute, victoire, choc) s'appliquent aussi à l'image.

## Modifier un niveau

Chaque objet d'un niveau est une ligne dans son `<template>`, avec sa position en pixels : `--x` (gauche), `--y` (haut), `--w` (largeur), `--h` (hauteur). Le sol est à `--y:480`. Par exemple, pour ajouter une plateforme et un fragment au-dessus :

```html
<div class="g-solid" style="--x:500;--y:380;--w:120;--h:20"></div>
<span class="g-item" style="--x:548;--y:330"></span>
```

Quelques réglages utiles : `data-move="x"` ou `"y"` avec `data-range` (distance) et `data-period` (secondes pour un aller-retour) fait bouger une plateforme ou un obstacle ; `data-blink="1.4,1.1"` fait clignoter un laser (secondes allumé, puis éteint) ; `data-code="2019"` sur le terminal choisit le code ; `data-name` sur un objet change le texte de l'inventaire.

Pour que le niveau reste jouable : Pingu saute au maximum à environ 130 pixels de haut et 180 pixels de long en courant. Une plateforme ne doit donc pas être plus de 120 pixels au-dessus de l'endroit d'où l'on saute, et un trou ne doit pas dépasser 150 pixels. Les réglages de la physique (gravité, vitesse, force du saut, énergie) sont regroupés au début de `js/game.js`, dans `CONFIG`.

Après chaque modification, il faut rejouer le niveau en entier.

## Qui fait quoi (un responsable par fichier)

| Rôle | Fichiers qu'il peut modifier | Ce qu'il fait |
| --- | --- | --- |
| Responsable du jeu | `js/game.js` | moteur, physique, réglages de `CONFIG` |
| Designer des niveaux | les trois `<template>` de `index.html` (et rien d'autre dans ce fichier) | placer les plateformes, objets et indices, tester chaque saut |
| Designer graphique | `css/game.css` | couleurs des thèmes, Pingu provisoire, animations |
| Responsable mascotte | `assets/images/`, la ligne `pinguImage` de `js/game.js` | intégrer la mascotte officielle si elle est fournie |
| Rédacteur | textes des indices dans les `<template>`, textes des panneaux dans `js/game.js` | orthographe, ton, clarté des énigmes |
| Testeur | aucun (il lit et il joue) | jouer les trois niveaux au clavier et sur téléphone, noter les bugs |
| Coordination | `JEU-PINGU.md`, `PRESENTATION.md` | mise en ligne, démonstration au jury |

Le reste du site ne change pas de responsable. Si deux personnes doivent toucher `index.html` le même jour, le designer des niveaux ne modifie que l'intérieur des `<template>`.

## Ce qui a été testé

Les tests ont été faits automatiquement dans Chrome, en jouant vraiment : les touches du clavier sont réellement appuyées pour les contrôles de base, puis les trois niveaux sont joués du début à la fin avec la vraie physique du jeu, image par image, sans téléportation. Au total, 105 vérifications réussissent : démarrage, course, saut, atterrissage, collisions, ramassage des objets, inventaire, point de sauvegarde, plateforme mobile, barrière mobile, bouton qui ouvre la porte, pierres qui s'effondrent, énigme du jardin (mauvais ordre puis bon ordre), passage secret, lasers, ascenseur, archive `<details>`, terminal (code trop court, code faux, Échap, bon code), fin de chaque niveau, écran final, record, « Retourner au musée », « Rejouer », dégâts, chute, fin de partie, recommencer le niveau, pause et reprise (bouton et Échap), pause automatique quand le jeu sort de l'écran, son coupé et rétabli, balises révélées, une seule boucle de jeu même après de nombreuses pauses, aucun écouteur en double après plusieurs redémarrages, et les boutons tactiles sur un téléphone simulé (toucher maintenu sur ◀, ▶ et « Sauter »).

L'outil d'accessibilité axe-core (WCAG 2.1 AA) ne trouve aucun problème dans 10 états du jeu (partie en cours, balises révélées, jardin, terminal ouvert, pause, sur ordinateur et sur téléphone). La validation HTML de la page d'accueil ne relève aucune erreur, aucune largeur d'écran ne déborde, et la console ne montre aucune erreur. Les 67 tests du reste du site et les 15 tests des photos réussissent toujours.

Ce qui n'a pas été testé : Firefox et Safari, un vrai téléphone (les tests utilisent un téléphone simulé dans Chrome), le son entendu avec de vraies enceintes, et un vrai lecteur d'écran. Il faut jouer au moins une fois en entier sur un vrai téléphone avant la présentation.

## Ce que demande le défi, et où nous y répondons

| Demande | Notre réponse |
| --- | --- |
| La page devient le terrain de jeu | Le jeu est dans la page d'accueil, chaque objet est une balise HTML |
| Pas de `<canvas>` comme moteur | Aucun `<canvas>` : tout est en éléments HTML |
| Des balises variées utilisées pour jouer | `div`, `span`, `button`, `ul`/`li`, `p`, `form`/`label`/`input`, `details` (voir le tableau) |
| Pingu, le personnage principal | Pingu provisoire en `<span>`, remplaçable par l'image officielle |
| Un jeu complet | 3 niveaux, objectifs, énigmes, points de sauvegarde, énergie, score, écran final |
| Jouable au clavier et sur téléphone | Flèches, Q/D, A/D, Espace, Échap, boutons tactiles |
| Accessible | Annonces des messages, contrastes, focus visible, animations réduites, 0 erreur axe-core |
| Intégré au projet existant | Lien dans le menu, liens vers les vraies salles du musée, même design |

## Mettre le site en ligne (adresse publique)

Nous ne pouvons pas publier le site à votre place, mais c'est rapide avec GitHub Pages, gratuit et sans installation :

1. Créer un compte sur github.com (si ce n'est pas déjà fait), puis un nouveau dépôt public, par exemple `museum-2046`.
2. Sur la page du dépôt, cliquer sur « uploading an existing file » et glisser **le contenu** du dossier `museum-2046` (le fichier `index.html` doit être à la racine du dépôt, pas dans un sous-dossier). Valider avec « Commit changes ».
3. Aller dans **Settings > Pages**, choisir « Deploy from a branch », la branche `main` et le dossier `/ (root)`, puis « Save ».
4. Après une à deux minutes, l'adresse apparaît en haut de cette page : `https://votre-nom.github.io/museum-2046/`. L'ouvrir sur un ordinateur et sur un téléphone, et jouer une partie complète.

Autre solution sans compte GitHub : app.netlify.com/drop, où l'on glisse le dossier entier pour obtenir une adresse publique. Avant d'envoyer l'adresse au jury, vérifier que les photos s'affichent et que la console (F12) ne montre aucune erreur.

## Pour la démonstration (1 minute)

Cliquer sur « L'aventure de Pingu » dans le menu, puis « Commencer l'aventure ». Ramasser le premier fragment, sauter sur le bouton « ON » pour ouvrir la porte, puis cliquer sur « Voir les balises HTML » : chaque objet affiche sa balise. Conclure par la phrase : « Ici, le HTML n'est pas un décor : c'est le niveau. »
