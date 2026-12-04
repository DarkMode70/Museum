# MUSEUM 2046 — Journal du projet, depuis le début

Ce document raconte tout ce qui a été fait sur le site, dans l'ordre, pour que chaque membre de l'équipe sache ce qui existe, pourquoi, et où le trouver. Il complète le `README.md` (mode d'emploi technique) et `PRESENTATION.md` (pitch et démonstration pour le jury).

## Point de départ

Le 3 décembre 2026 au soir, nous avons reçu le cahier des charges du défi « Créer votre musée des réussites de l'Humanité » de La Nuit de l'Info 2026. Le dossier du projet n'existait pas encore : il n'y avait aucun prototype sur l'ordinateur. Le dossier `museum-2046` a donc été créé sur le Bureau (`C:\Users\MSI\Desktop\museum-2046`).

Les règles que nous avons suivies du début à la fin viennent du cahier des charges : HTML, CSS et JavaScript sans framework, aucun serveur, aucune clé d'API, un site entièrement en français, un design futuriste et accessible, et surtout ne jamais présenter une invention imaginée comme un fait réel.

## Étape 1 : les fondations (phase 1)

Nous avons d'abord défini une identité visuelle. Les couleurs suivent le cahier des charges : un fond presque noir et bleu marine profond, des accents bleu électrique, des touches dorées, un texte blanc et un gris doux pour les textes secondaires. Toutes ces valeurs sont des variables CSS au début de `css/base.css`, ce qui permet de changer une couleur partout en une seule ligne.

Pour la typographie, nous avons choisi deux polices libres, enregistrées dans `assets/fonts/` pour que le site fonctionne même sans Internet : Archivo, une police moderne dont on peut faire varier la largeur, et Newsreader, une police à empattements plus classique. L'idée est simple : la police élargie évoque le futur, la police à empattements évoque le musée et l'histoire.

La page d'accueil (`index.html`) a été construite autour d'un « portail du futur » : au chargement, l'année passe de 2026 à 2046 pendant que les lettres s'étirent et qu'un point voyage sur un cadran du temps. C'est la seule grande animation du site, et elle est désactivée automatiquement si l'appareil du visiteur demande moins d'animations. L'accueil contient aussi la découverte du jour, le plan des salles, un aperçu de la frise et la mission du musée.

La navigation fonctionne sur ordinateur comme sur téléphone : un menu fixe en haut, un bouton « Menu » sur petit écran qui se ferme avec la touche Échap, un lien « Aller au contenu » pour les personnes qui naviguent au clavier, et un contour doré bien visible autour de l'élément sélectionné.

## Étape 2 : les salles et les œuvres (phase 2)

Le contenu est rangé à part, dans le dossier `data/`, pour que l'équipe contenu puisse travailler sans toucher au code. Le fichier `data/rooms.js` décrit les salles, et `data/exhibitions.js` décrit chaque œuvre : son nom, son année, sa salle, un résumé, le problème qu'elle résout, son fonctionnement, son impact, la raison de sa présence au musée, et sa source.

Les cinq salles permanentes sont Santé et médecine, Technologie et intelligence artificielle, Environnement et développement durable, Transport et mobilité, et Société et humanité. Chacune a sa propre couleur et son propre motif généré par le code (double hélice, réseau de neurones, courbes de niveau, trajectoires, constellation), grâce au fichier `js/visuals.js`. Chaque salle contient deux réalisations historiques réelles et une projection fictive, soit quinze œuvres.

Une seule page, `room.html`, affiche n'importe quelle salle selon son adresse (par exemple `room.html?id=sante`). Un clic sur une œuvre ouvre sa fiche détaillée dans une fenêtre accessible qui se ferme avec Échap, le bouton « Fermer » ou un clic à côté.

La règle la plus importante du musée est appliquée partout : une réalisation historique porte une étiquette avec un point doré plein et indique sa source, une projection fictive porte une étiquette avec un cercle en pointillés et un avertissement clair. La différence ne repose jamais uniquement sur la couleur.

## Étape 3 : l'interactivité (phase 3)

Nous avons ensuite ajouté les fonctionnalités demandées, puis les idées créatives proposées dans le cahier des charges.

La machine à remonter le temps (`frise.html`) est un curseur de 2006 à 2046, utilisable à la souris ou avec les flèches du clavier. Elle affiche les œuvres de l'année choisie, ou les années les plus proches quand une année est vide, et l'année change de couleur quand on passe dans le futur. La frise complète est affichée en dessous.

La visite guidée (`visite.html`) propose trois parcours : la visite express (cinq œuvres), la grande visite (les quinze œuvres des salles permanentes) et la visite insolite. Elle avance œuvre par œuvre avec une barre de progression, un « mot du guide », les flèches du clavier, et la possibilité de reprendre plus tard là où on s'était arrêté. Elle se termine par « Un message aux générations futures ».

La collection (`collection.html`) permet de rechercher une œuvre par mot, sans se soucier des accents, et de filtrer par salle, par période et par type. Un message aide le visiteur quand rien ne correspond. Les favoris s'ajoutent avec un cœur sur chaque œuvre ; ils restent enregistrés sur l'appareil, même après avoir fermé la page, et se retrouvent dans « Mes favoris ».

« Ma contribution au futur » (`contribuer.html`) est un formulaire pour proposer une invention. Les erreurs sont expliquées clairement, et les idées apparaissent dans « La salle des visiteurs ». La page dit honnêtement qu'il s'agit d'une démonstration : rien n'est envoyé sur Internet.

« La Collection insolite » est une exposition temporaire de cinq exploits réels et surprenants : un robot posé sur une comète, une bactérie qui mange du plastique, la première image d'un trou noir, un hélicoptère sur Mars et un astéroïde dévié. Le musée compte désormais vingt œuvres.

Pour éviter de répéter le même menu dans chaque page, l'en-tête et le pied de page sont écrits une seule fois, dans `js/layout.js`. Le fichier `PRESENTATION.md` a aussi été rédigé pour le jury, avec un scénario de démonstration de trois minutes.

## Étape 4 : les photos

Dans un premier temps, les douze réalisations réelles pour lesquelles une photo libre existait ont reçu une vraie photo, choisie sur Wikimedia Commons : la colonie de cellules iPS, les flacons de vaccin à ARN, une protéine prédite par AlphaFold, un orque en haute mer, l'avion Solar Impulse 2, le train à hydrogène Coradia iLint, le détecteur CMS du CERN, la comète 67P, la protéine PETase de la bactérie mangeuse de plastique, le trou noir de M87, l'hélicoptère Ingenuity et l'astéroïde Dimorphos.

Pour chacune, l'auteur et la licence ont été vérifiés un par un (domaine public ou licence libre), et chaque photo a été affichée sur l'ordinateur de l'équipe pour s'assurer qu'elle se charge. Chaque photo a une description pour les lecteurs d'écran, un crédit dans sa fiche avec un lien vers sa source, et l'ensemble est listé sur une nouvelle page, `credits.html`.

Les projections et trois réalisations réelles gardaient encore leur illustration dessinée : c'est corrigé à l'étape suivante. Les photos se chargent depuis Internet ; sans connexion, l'illustration générée s'affiche automatiquement à leur place, et le site ne montre jamais d'image cassée.

## Étape 5 : plus aucune place sans image

Après relecture, l'équipe a remarqué que des cartes n'avaient toujours pas de photo : les projections, trois réalisations réelles et les salles elles-mêmes. Chaque œuvre et chaque salle a maintenant une vraie photo libre de droits, vérifiée de la même manière (auteur, licence, affichage sur l'ordinateur de l'équipe).

Pour rester honnêtes, les cinq projections ne montrent jamais une fausse photo de l'invention : elles montrent la recherche réelle d'aujourd'hui qui les a inspirées, avec l'étiquette « Photo d'inspiration ». Par exemple, un ordinateur quantique actuel pour le calcul quantique de 2037, une navette autonome testée en Suisse pour le transport à la demande, une usine de dessalement solaire en Afrique du Sud pour l'eau douce tirée du soleil. Deux réalisations réelles, la Convention sur les droits des personnes handicapées et le pont numérique, portent l'étiquette « Photo d'illustration », car la photo montre un sujet proche et non l'événement lui-même. L'Accord de Paris est illustré par l'arbre à messages des visiteurs de la COP21.

Les six salles ont aussi une photo de couverture : flacons de vaccin, ordinateur quantique, éoliennes en mer, train à hydrogène, salle de l'Assemblée générale de l'ONU et trou noir de M87. La légende de chaque salle explique ce que signifie « Photo d'inspiration », et la page des crédits liste les 21 photos différentes.

## Étape 6 : l'aventure de Pingu

Pour le défi de Kernel Panic Systems « Le pingouin prend la page ! », un jeu de plateforme a été intégré à la page d'accueil, dans une nouvelle section « Le musée devient un terrain de jeu. », avec un lien « L'aventure de Pingu » dans le menu. Le jeu n'utilise pas de `<canvas>` : chaque sol, mur, porte, objet, bouton, pierre, indice, terminal et archive est une vraie balise HTML de la page. Pingu court et saute dessus, et le moteur lit la position des balises pour calculer les collisions.

Le jeu a trois niveaux reliés aux salles du musée : la salle des intelligences (fragments, plateformes mobiles, bouton qui ouvre une porte), le jardin de demain (gué en `<ul>`/`<li>` dont certaines pierres s'effondrent, énigme du soleil, du vent et de l'eau qui fait pousser un pont de `<li>`, passage secret) et le laboratoire de l'Humanité (lasers, ascenseur, archive `<details>`, terminal `<form>` dont le code se déduit des souvenirs ramassés). L'écran final affiche « Mémoire de l'Humanité restaurée ! », le score, le record, et des crédits qui citent le défi sans prétendre à un partenariat.

Comme aucune image officielle de la mascotte n'était disponible, Pingu est un pingouin provisoire dessiné en `<span>`, présenté comme tel sur la page, et remplaçable en une ligne par l'image officielle. Tout est expliqué dans `JEU-PINGU.md` : les commandes, les solutions, le fonctionnement, la façon de modifier un niveau, la répartition de l'équipe et la mise en ligne. Le jeu a été testé en jouant vraiment : 105 vérifications réussissent, dont les trois niveaux joués en entier avec la vraie physique et les commandes tactiles sur un téléphone simulé.

## Étape 7 : une IA peut visiter le musée (défi Cyberg)

Pour le défi Cyberg « IA qu'à demander », le dossier `mcp-server/` ajoute un serveur MCP, construit avec le SDK TypeScript officiel. Un assistant IA (Claude, ChatGPT, Copilot…) peut maintenant utiliser le musée comme un visiteur : lister les salles, chercher des œuvres, lire leur fiche, voyager dans la frise, préparer une visite, connaître la découverte du jour, lire la salle des visiteurs et le classement de Pingu. Il peut aussi agir : proposer une idée d'invention, qui est enregistrée dans une vraie base de données (SQLite) après un aperçu et un code de confirmation.

Le serveur est branché sur le site : il lit les mêmes fichiers de données, il sert le site lui-même, et la page « Ma contribution au futur » envoie désormais ses idées dans la même base quand le serveur est là. Un conservateur, avec un jeton secret, relit les idées et les publie à travers l'IA ; elles apparaissent alors sur le site pour tout le monde. Le jeu de Pingu propose d'inscrire son score dans un classement que l'IA peut lire, sans pouvoir le modifier. Sans serveur, le site fonctionne exactement comme avant.

La sécurité a été traitée sérieusement : rôles visiteur et conservateur, jeton comparé en temps constant, confirmation avant chaque action, validation de toutes les entrées, refus des liens, du HTML et des phrases qui donnent des ordres à une IA (injection de prompt), contenu du public présenté à l'IA comme des données, requêtes SQL paramétrées, limites de débit, protection contre les autres sites et le « DNS rebinding », et politique de sécurité du contenu (CSP) sur toutes les pages. Pour la respecter, le petit script intégré de la page d'accueil a été déplacé dans `js/journey.js`.

## Étape 8 : un guide IA dans une bulle de chat

Toutes les pages ont maintenant une bulle « Demandez au musée » en bas à droite, comme une messagerie : elle ouvre un chat où le visiteur pose ses questions en français. Le serveur transmet la question à un modèle d'IA (Google Gemini ou Groq, reconnu d'après la clé), et l'IA répond en appelant les outils MCP du musée, grâce à un client MCP placé dans le serveur. Sous chaque réponse, le site montre les outils utilisés. L'IA peut préparer une idée d'invention, mais seul le clic du visiteur sur « Confirmer l'envoi » l'enregistre. La clé d'API reste sur le serveur, les réponses sont affichées comme du texte, et seuls les liens vers le musée sont cliquables. Sans clé, la section le dit clairement ; sans serveur, elle n'apparaît pas.

Au premier essai avec une vraie clé Gemini, le guide a mis plus de 30 secondes à répondre et le serveur a abandonné. Nous avons donc demandé à Gemini une réflexion courte, ajouté un modèle plus léger qui prend le relais quand le principal est trop lent, un message de patience dans la bulle, et une vérification au démarrage qui écrit dans le terminal si le service est joignable, si la clé est acceptée et en combien de secondes arrive une réponse.

## Étape 9 : THE TRUTH LAB, le laboratoire de l’esprit critique (défi A2TS)

Une nouvelle page, `laboratoire.html`, est arrivée dans le musée pour le défi « Info ou intox ? Les maths et l’IA à l’épreuve ». Comme demandé, elle n’est pas sur la page d’accueil : on y accède par le lien « THE TRUTH LAB » du menu, sur toutes les pages. Le visiteur y colle un texte, et le laboratoire calcule un indice de fiabilité des éléments examinés. Il explique ensuite chaque note et montre ce qui reste incertain.

Le principe est simple : l’IA observe, le barème calcule. Notre code mesure d’abord le texte sans IA (nombres, points d’exclamation, majuscules, mots d’urgence ou de complot). Gemini découpe ensuite le texte en affirmations et les décrit selon une grille fixe, dans un schéma JSON strict que le serveur contrôle. Puis Gemini, avec la recherche Google, confronte les affirmations à des sources : chaque lien vient de Google, jamais de l’IA. Enfin, des règles publiques transforment ces observations en six notes de 0 à 5, puis en un indice sur 100, avec la couverture, une fourchette et l’incertitude. Un critère sans information est « non évaluable » et ne vaut jamais zéro. Sous 80 % de couverture, le laboratoire refuse de conclure.

Le laboratoire réutilise exactement le Gemini du guide (même clé, même modèle, même modèle de secours) : pour cela, la connexion à l’IA a été mise dans un fichier partagé, `mcp-server/src/ai.ts`. La page propose aussi trois exemples vérifiés ou présentés comme fictifs, six fiches pour développer son esprit critique, un quiz, un rapport imprimable et un historique qui n’existe que si le visiteur l’accepte. Toute la méthode est dans `docs/TRUTH-LAB.md`.

Le laboratoire existe aussi en projet séparé, dans `truthLab/` : la même page et le même code d’analyse, avec son propre petit serveur. Il s’ouvre seul et reprend la clé du musée. Un script recopie le code du musée, et un test vérifie que les deux versions restent identiques.

Le dépôt a aussi été rangé pour GitHub : la documentation est maintenant dans `docs/`, le `README.md` a été réécrit en français pour le jury, et le `.gitignore` protège la clé, la base et les modules installés.

## Étape 10 : le Truth Lab devient un projet à part

À la demande de l’équipe, le Truth Lab a quitté le site du musée : la page `laboratoire.html`, le lien du menu et la route d’analyse du serveur du musée ont été retirés, et le menu est revenu à sept liens. Le laboratoire vit maintenant uniquement dans `truthLab/`, avec sa page, son serveur, son code d’analyse et ses tests (y compris ceux qui étaient dans le serveur du musée). Il garde la même clé Gemini : sans `truthLab/.env`, il lit celle du musée dans `mcp-server/.env`, et un test le vérifie. Pour la mise en ligne, `render.yaml` crée maintenant deux services, le musée et le laboratoire, qui demandent la même clé.

## Les vérifications

À chaque étape, le site a été testé automatiquement dans le navigateur Chrome, sur cinq largeurs d'écran, du grand écran au petit téléphone (1440, 1000, 768, 390 et 320 pixels). Au total, 67 vérifications portent sur toutes les fonctionnalités (favoris, recherche, filtres, frise au clavier, visite guidée, formulaire, liens), et 15 vérifications portent sur les photos, en ligne et hors ligne. Toutes réussissent.

Un outil d'accessibilité (axe-core, norme WCAG 2.1 AA) n'a trouvé aucun problème sur les 17 états de pages testés. La validation HTML ne relève aucune erreur, aucune page ne déborde horizontalement, la console ne montre aucune erreur, et les 56 liens fonctionnent. Le site marche aussi en ouvrant directement `index.html`, sans Live Server.

Enfin, le contenu du dossier du Bureau a été comparé, fichier par fichier, avec la version testée, pour vérifier que tout y a bien été copié.

Le jeu a ses propres tests : 105 vérifications, et aucun problème d'accessibilité dans 10 états du jeu.

Le serveur du musée a 65 tests automatiques : 40 pour les outils, l'action en deux temps, le refus des entrées dangereuses, les rôles, l'API, la sécurité du serveur web, la persistance, le mode local et les deux versions du protocole, et 25 pour la bulle de chat avec des services d'IA simulés (y compris un modèle trop lent, une clé refusée et un service injoignable). Le Truth Lab, dans `truthLab/`, a ses 52 tests (formules recalculées à la main, chaque règle du barème, sources, JSON invalide, les trois exemples, la même clé que le musée) et 83 vérifications dans le navigateur. Un test d'intégration de 31 vérifications fait travailler ensemble le site, le serveur et l'IA dans un vrai navigateur, et 37 vérifications testent la bulle de chat dans le navigateur. Tout réussit, et les anciens tests du site réussissent aussi quand le site est servi par le serveur.

Ce qui n'a pas pu être testé : le vrai Gemini et la vraie recherche Google pour le Truth Lab (les tests utilisent un Gemini simulé), les navigateurs Firefox et Safari, un vrai téléphone, et les vrais lecteurs d'écran (NVDA, VoiceOver). Les sources des informations historiques viennent d'événements connus, mais l'équipe contenu doit encore les confirmer sur les sites officiels avant la présentation.

## Ce qu'il reste à faire

L'équipe peut maintenant relire le site sur un téléphone, confirmer les sources des œuvres, répéter la démonstration de `PRESENTATION.md` en la chronométrant, et compléter le tableau de l'équipe avec les prénoms. Une version anglaise pourra être ajoutée une fois la version française définitive : tous les textes affichés par le JavaScript sont déjà regroupés dans `js/main.js` pour faciliter la traduction.

## Les fichiers du projet

Le jeu se trouve dans `index.html` (ses trois niveaux sont des balises `<template>`), `css/game.css` et `js/game.js`. Le site compte sept pages : `index.html`, `room.html`, `frise.html`, `visite.html`, `collection.html`, `contribuer.html` et `credits.html`. Le Truth Lab est à part, dans `truthLab/`. Chaque page a son fichier de style dans `css/` et son script dans `js/`, avec le même nom. Ce qui est commun à toutes les pages se trouve dans `css/base.css`, `js/layout.js`, `js/main.js` et `js/visuals.js`. Le contenu est dans `data/rooms.js`, `data/exhibitions.js` et `data/tours.js`. Le serveur et l’IA sont dans `mcp-server/`, la documentation dans `docs/`. Les polices et l'icône sont dans `assets/`.
