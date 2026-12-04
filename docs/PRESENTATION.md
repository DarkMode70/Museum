# MUSEUM 2046 — Présentation au jury

## Le projet en 30 secondes

Nous sommes en 2026. Grâce à une question posée à une intelligence artificielle, nous avons voyagé jusqu'en 2046. Nous en sommes revenus avec une mission : créer un musée qui raconte les réussites de l'humanité et donne envie aux générations d'aujourd'hui de construire l'avenir.

MUSEUM 2046 est ce musée. On y entre par un portail temporel, on visite cinq salles thématiques et une exposition temporaire, on voyage dans le temps de 2006 à 2046, et on termine la visite en proposant sa propre invention.

## Notre réponse au défi « Créer votre musée des réussites de l'Humanité »

| Ce que demande le défi | Ce que nous avons construit |
| --- | --- |
| Des salles d'exposition thématiques | Cinq salles permanentes : santé, technologie et IA, environnement, transport, société |
| Des collections insolites, des expositions temporaires | « La Collection insolite », exposition temporaire de cinq exploits réels et surprenants |
| Des expositions permanentes | Les cinq salles, avec 15 œuvres détaillées |
| Des visites guidées | Trois visites : express, grande visite, visite insolite, avec progression et reprise |
| Partager les découvertes avec les générations d'aujourd'hui | Une fiche claire par œuvre : le problème, le fonctionnement, l'impact, la source |
| Inspirer à construire un avenir meilleur | « Un message aux générations futures » et « Ma contribution au futur » |
| Un musée accessible au plus grand nombre | Clavier, contrastes, lecteurs d'écran, animations réduites, mobile ; 0 erreur au test automatique WCAG 2.1 AA |

## Notre engagement : le vrai et l'imaginé, toujours séparés

Les réalisations de 2006 à 2026 sont réelles et accompagnées de leur source. Les projections de 2027 à 2046 sont des fictions inspirées de recherches actuelles, et elles le disent partout. Chaque œuvre porte une étiquette qui ne repose pas uniquement sur la couleur : point plein pour le réel, cercle en pointillés pour la fiction. Même les images respectent cette règle : toutes les photos sont libres de droits (crédits sur la page « Crédits des images »), et une projection n'est jamais illustrée par une fausse photo de l'invention. Elle montre une vraie photo de la recherche d'aujourd'hui qui l'a inspirée, avec l'étiquette « Photo d'inspiration ».

## Fonctionnalités principales

- Le portail du futur : l'année passe de 2026 à 2046 au chargement de la page.
- La découverte du jour : une œuvre différente chaque jour.
- La machine à remonter le temps : un curseur de 2006 à 2046, utilisable au clavier.
- La visite guidée : œuvre par œuvre, avec le mot du guide, une barre de progression et une reprise possible.
- La recherche et les filtres : par mot, par salle, par période, par type.
- Les favoris : enregistrés sur l'appareil, même après avoir fermé la page.
- Ma contribution au futur : un formulaire pour proposer une invention, présenté honnêtement comme une démonstration (rien n'est envoyé sur Internet).
- L'aventure de Pingu : un jeu de plateforme en trois niveaux, intégré à la page d'accueil, où chaque objet du jeu est une vraie balise HTML (défi Kernel Panic Systems « Le pingouin prend la page ! », détails dans `JEU-PINGU.md`).

## Défi Cyberg « IA qu'à demander » : une IA visite le musée

Un serveur MCP (dossier `mcp-server/`) permet à un assistant IA d'utiliser le musée comme un vrai visiteur : chercher des œuvres, lire leur fiche, voyager dans la frise, préparer une visite, et proposer une idée qui est enregistrée dans la base du musée. Un conservateur humain la valide, et elle apparaît sur le site. Chaque page a aussi sa bulle de chat « Demandez au musée », dont le guide IA répond avec ces mêmes outils MCP. Le scénario complet de démonstration est dans `mcp-server/DEMO-JURY.md`.

## Défi A2TS « Info ou intox ? » : THE TRUTH LAB

Le musée célèbre les réussites de l’humanité ; son laboratoire apprend à questionner les informations sur ces réussites. C’est un projet à part (`truthLab/`), avec sa propre page et la même clé Gemini que le musée. Le visiteur colle un texte. Notre code le mesure, Gemini le découpe en affirmations, la recherche Google les confronte à des sources, et un barème public calcule un indice de fiabilité des éléments examinés. Le laboratoire montre aussi la couverture de l’analyse, une fourchette et l’incertitude, et il refuse de conclure quand il ne sait pas assez. La méthode, les exemples et le scénario de démonstration sont dans `TRUTH-LAB.md`.

## Technologies

HTML, CSS et JavaScript, sans framework, sans clé d'API dans le navigateur. Le site fonctionne seul, même hors connexion. Le serveur facultatif (`mcp-server/`) est écrit en TypeScript avec Node.js, le SDK MCP officiel et SQLite ; c’est lui seul qui appelle Google Gemini pour la bulle de chat ; le Truth Lab, projet à part, a son petit serveur et réutilise la même clé. Les illustrations sont générées par le code, à partir des données de chaque œuvre. Les contenus sont rangés dans des fichiers de données séparés, ce qui permettra d'ajouter facilement une version anglaise.

## L'équipe

| Rôle | Membre |
| --- | --- |
| Coordination et présentation | [Prénom] |
| Design de l'interface | [Prénom] |
| Développement des pages | [Prénom], [Prénom] |
| Développement JavaScript | [Prénom] |
| Recherche et vérification des contenus | [Prénom] |
| Tests et accessibilité | [Prénom] |

## Scénario de démonstration (3 minutes 40)

1. **Le portail (20 s).** Ouvrir `index.html`. Laisser l'année passer de 2026 à 2046. Lire le titre et le slogan.
2. **La découverte du jour (20 s).** Descendre d'un écran, ouvrir la fiche complète. Montrer l'étiquette « Réalisation historique » et la source.
3. **Une salle (30 s).** Cliquer sur « Entrer dans le musée », puis sur la salle 01. Ouvrir la projection « Le jumeau numérique du patient » et montrer l'avertissement « Projection fictive ». Ajouter l'œuvre aux favoris.
4. **La machine à remonter le temps (30 s).** Ouvrir « La frise ». Déplacer le curseur avec les flèches du clavier jusqu'en 2020, puis passer après 2026 : la couleur et l'étiquette changent.
5. **La visite guidée (30 s).** Lancer « La visite express », avancer avec la flèche droite jusqu'à la fin, lire la première phrase du message aux générations futures.
6. **Ma contribution au futur (20 s).** Proposer une invention en direct, montrer qu'elle apparaît dans la salle des visiteurs.
7. **L'aventure de Pingu (40 s).** Cliquer sur « L'aventure de Pingu » dans le menu, puis « Commencer l'aventure ». Ramasser un fragment, sauter sur le bouton « ON » pour ouvrir la porte, puis cliquer sur « Voir les balises HTML » (au-dessus du jeu) : chaque objet affiche sa balise. « Ici, le HTML n'est pas un décor : c'est le niveau. »
8. **L'accessibilité (20 s).** Revenir à l'accueil et naviguer uniquement avec la touche Tab : le contour doré montre toujours où l'on se trouve. Montrer la version mobile.
9. **Conclusion (10 s).** « La prochaine salle de ce musée est encore vide. Elle vous attend. »

Conseil : avant la démonstration, vider les favoris et les idées de test (F12 > Application > Local Storage).

## Questions possibles du jury

**Les informations sont-elles vérifiées ?** Les réalisations historiques s'appuient sur des sources reconnues (Fondation Nobel, Nations unies, CERN, ESA, NASA, revues scientifiques). Les projections sont clairement présentées comme des fictions.

**Pourquoi ne pas utiliser un framework ?** Notre équipe débute. HTML, CSS et JavaScript suffisent, le site reste léger, rapide et facile à reprendre.

**Les idées des visiteurs sont-elles enregistrées en ligne ?** Non. C'est une démonstration : les idées restent dans le navigateur, et la page le dit clairement.

**Pourquoi le jeu n'utilise-t-il pas de canvas ?** Parce que le défi demande que la page devienne le terrain de jeu. Les plateformes sont des `<div>`, les objets des `<span>`, les interrupteurs des `<button>`, le pont des `<li>`, le terminal un `<form>` : le moteur lit leur position dans la page pour calculer les collisions.

**Pingu est-il la mascotte officielle ?** Non. Sans fichier officiel, nous avons dessiné un Pingu provisoire avec des `<span>`, et la page le précise. L'image officielle peut le remplacer en une ligne.

**Comment ajouter une œuvre ?** En copiant un bloc dans `data/exhibitions.js`. Elle apparaît automatiquement dans sa salle, la frise, la recherche et les visites.
