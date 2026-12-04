# MUSEUM 2046 — L’avenir de l’humanité

Projet de La Nuit de l’Info 2026. **Un seul dépôt, quatre défis.**

MUSEUM 2046 est un musée numérique des réussites de l’humanité, accompagné de THE TRUTH LAB, son laboratoire de l’esprit critique, qui est un projet à part dans le même dépôt. On y visite des réalisations réelles de 2006 à 2026, et des projections fictives de 2027 à 2046, toujours signalées comme telles. Le site est entièrement en français.

## Les liens pour le jury

| | Lien |
| --- | --- |
| Site en ligne | `ADRESSE-DU-SITE` *(à remplir après la mise en ligne)* |
| THE TRUTH LAB (défi A2TS) | `ADRESSE-DU-TRUTH-LAB` *(service à part, à remplir après la mise en ligne)* |
| L’aventure de Pingu (défi Kernel Panic Systems) | `ADRESSE-DU-SITE/index.html#aventure` |
| Serveur MCP (défi Cyberg) | `ADRESSE-DU-SITE/mcp` |
| Démonstration vidéo | `LIEN-DE-LA-VIDEO` *(à remplir)* |
| Présentation | [`docs/PRESENTATION.md`](docs/PRESENTATION.md) et, pour le Truth Lab, [`docs/TRUTH-LAB.md`](docs/TRUTH-LAB.md) *(remplacer par le lien des diapositives si l’équipe en fait)* |

## Les quatre défis

| Défi | Où le voir | Documentation |
| --- | --- | --- |
| **Sujet national** : « Créer votre musée des réussites de l’humanité » | tout le site : salles, frise du temps, visites guidées, collection, contributions | [`docs/PRESENTATION.md`](docs/PRESENTATION.md) |
| **Kernel Panic Systems** : « Le pingouin prend la page ! » | le jeu de plateforme sur la page d’accueil, où chaque objet est une vraie balise HTML | [`docs/JEU-PINGU.md`](docs/JEU-PINGU.md) |
| **Cyberg** : « IA qu’à demander » | un serveur MCP (12 outils), une API, une base SQLite et la bulle de chat « Demandez au musée » sur toutes les pages | [`mcp-server/README.md`](mcp-server/README.md), [`mcp-server/DEMO-JURY.md`](mcp-server/DEMO-JURY.md) |
| **A2TS** : « Info ou intox ? Les maths et l’IA à l’épreuve » | **THE TRUTH LAB**, un projet à part dans le dossier `truthLab/` : sa propre page et son propre serveur, avec la même clé Gemini que le musée | [`docs/TRUTH-LAB.md`](docs/TRUTH-LAB.md), [`truthLab/README.md`](truthLab/README.md) |

Le journal de tout ce qui a été fait, étape par étape : [`docs/JOURNAL.md`](docs/JOURNAL.md).

## Démarrer

### Avec le serveur du musée (tout fonctionne)

Il faut Node.js 22.13 ou plus récent.

```
cd mcp-server
npm install
npm run build
npm start
```

Ouvrez ensuite `http://localhost:3000`. Le serveur sert le site, l’API (`/api/...`) et le serveur MCP (`/mcp`).

**L’IA** (la bulle de chat) a besoin d’une clé Google Gemini, gratuite sur Google AI Studio. Créez le fichier `mcp-server/.env` (modèle : `mcp-server/.env.example`) avec la ligne `LLM_API_KEY=votre-clé`. `npm start` la lit à chaque démarrage, sans jamais l’afficher, et vérifie que Gemini répond. Ce fichier est exclu de GitHub par `.gitignore`. Sans clé, tout le reste du musée fonctionne, et la bulle dit clairement qu’elle n’est pas activée. Le Truth Lab réutilise cette même clé (voir plus bas).

### Sans serveur (Visual Studio Code + Live Server)

Ouvrez le dossier dans VS Code, installez l’extension **Live Server**, puis faites un clic droit sur `index.html` et choisissez « Open with Live Server ». Le site et le jeu fonctionnent sans Internet ni clé. Les favoris et la visite guidée sont enregistrés dans le navigateur. La bulle de chat, le classement de Pingu et la salle des visiteurs partagée ont besoin du serveur.

## Les technologies

| Partie | Choix |
| --- | --- |
| Site | HTML, CSS et JavaScript, sans framework ni étape de construction ; polices et illustrations stockées localement |
| Serveur | Node.js 22 et TypeScript, un seul service pour le site, l’API et le MCP |
| MCP | le SDK TypeScript officiel de MCP, version 2 (HTTP et stdio) |
| Données | SQLite intégré à Node.js (`node:sqlite`), contrôle des données avec `zod` |
| IA | Google Gemini, appelé uniquement par un serveur, avec une seule clé : la bulle de chat du musée (`mcp-server/src/ai.ts`) et le Truth Lab (`truthLab/`, avec la recherche Google pour vérifier les sources) |
| Mise en ligne | Render, offre gratuite, décrite dans `render.yaml` |

Aucun service payant n’est nécessaire.

## Organisation du dépôt

```
museum-2046/
├── README.md                    ce fichier
├── render.yaml                  mise en ligne sur Render (un seul service web)
├── .gitignore                   ce qui ne va jamais sur GitHub (clés, base, modules)
│
├── index.html                   accueil + L’aventure de Pingu (défi KPS)
├── room.html, frise.html, visite.html, collection.html, contribuer.html, credits.html
├── css/                         base.css (charte commune) + un fichier par page
│                                (game.css : Pingu, guide.css : bulle de chat)
├── js/                          layout.js (menu et pied de page communs), main.js (code partagé),
│                                un fichier par page, game.js (Pingu), api.js (appels au serveur),
│                                guide.js (bulle de chat)
├── data/                        rooms.js, exhibitions.js, tours.js (le contenu du musée)
├── assets/                      polices, icônes, images
│
├── truthLab/                    THE TRUTH LAB (défi A2TS), projet à part : sa page (site/), son serveur
│                                (src/, port 3100), ses tests ; même clé Gemini que le musée
│
├── mcp-server/                  serveur Node.js du musée : site + API + MCP + bulle de chat (défi Cyberg)
│   ├── src/                     tools.ts (outils MCP), http.ts (serveur), ai.ts (Gemini), chat.ts (bulle)…
│   ├── test/                    65 tests automatiques
│   ├── .env.example             modèle des réglages, sans aucune vraie clé
│   ├── README.md                le serveur MCP en détail
│   └── DEMO-JURY.md             le scénario de démonstration Cyberg
│
└── docs/
    ├── PRESENTATION.md          le pitch et la démonstration du musée
    ├── JEU-PINGU.md             le jeu de Pingu en détail
    ├── TRUTH-LAB.md             la méthode, l’IA, les limites, les exemples et la démo du Truth Lab
    └── JOURNAL.md               le journal du projet
```

**THE TRUTH LAB** (`truthLab/`) se lance à part : `cd truthLab`, `npm install`, `npm run build`, `npm start`, puis `http://localhost:3100`. Il utilise la même clé Gemini que le musée : sans fichier `truthLab/.env`, il lit automatiquement `mcp-server/.env`, sans rien recopier. Voir [`truthLab/README.md`](truthLab/README.md).

Le site reste à la racine : le serveur le sert directement, et la page s’ouvre aussi avec Live Server ou en double-cliquant sur `index.html`. Les éléments communs (charte, menu, pied de page, appels au serveur) ne sont écrits qu’une fois et servent à toutes les pages et à tous les défis.

## Sécurité

- Aucune clé ni aucun secret dans le code : tout passe par des variables d’environnement ou par `mcp-server/.env`, exclu de GitHub.
- La clé Gemini reste sur le serveur ; le navigateur ne la voit jamais.
- Les textes du public sont nettoyés, limités, et traités comme des données, jamais comme des instructions pour l’IA.
- Le serveur limite le nombre de requêtes et applique une politique de sécurité du contenu (CSP) qui interdit les scripts externes.
- Les détails : [`mcp-server/README.md`](mcp-server/README.md#la-sécurité) et [`docs/TRUTH-LAB.md`](docs/TRUTH-LAB.md#sécurité-et-vie-privée).

## Les tests

| Ce qui est testé | Résultat |
| --- | --- |
| Serveur MCP, API et bulle de chat (`cd mcp-server`, puis `npm test`) | 65 tests réussis |
| Bulle de chat dans Chrome | 37 vérifications réussies |
| Site et serveur ensemble | 31 vérifications réussies |
| Jeu de Pingu (vraies touches, trois niveaux joués en entier) | 105 vérifications réussies |
| Parcours du site (favoris, recherche, frise, visite, formulaire) | 67 vérifications réussies |
| THE TRUTH LAB (`cd truthLab`, puis `npm test`) : formules, barème, sources, analyses, même clé que le musée | 52 tests réussis |
| THE TRUTH LAB dans Chrome : saisie, étapes, rapport, sources, quiz, impression, accessibilité, page ouverte comme fichier | 83 vérifications réussies |
| Audit des 7 pages du musée et de la page du Truth Lab : accessibilité (axe-core, WCAG 2.1 AA), HTML valide, aucun débordement de 320 à 1440 px, 52 liens | aucune erreur |

Les tests du navigateur se lancent avec Playwright sur l’ordinateur de l’équipe ; ils ne sont pas dans le dépôt.

**Non testé** : le vrai Gemini et la vraie recherche Google (les tests utilisent un Gemini simulé, au format réel), Firefox, Safari, un vrai téléphone et les lecteurs d’écran.

## Mise en ligne (Render, gratuit)

1. Publier ce dépôt sur GitHub (voir ci-dessous).
2. Sur render.com : **New > Blueprint**, choisir le dépôt : Render lit `render.yaml`.
3. Render crée deux services : `museum-2046` (le musée) et `truth-lab` (le laboratoire). Pour chacun, il demande `LLM_API_KEY` : collez **la même clé Gemini** (elle reste chez Render, jamais dans le dépôt).
4. Une fois les services en ligne, remplacez `ADRESSE-DU-SITE` et `ADRESSE-DU-TRUTH-LAB` dans ce README par les adresses données par Render.

L’offre gratuite met le service en veille après 15 minutes sans visite, et ne garde pas la base SQLite entre deux redémarrages. Les détails sont dans [`mcp-server/README.md`](mcp-server/README.md#mise-en-ligne-render-gratuit).

## Publier sur GitHub

Avant tout : vérifiez que le fichier `mcp-server/.env` (votre clé) n’apparaît **pas** dans la liste des fichiers envoyés. Le `.gitignore` l’exclut, mais un coup d’œil ne coûte rien.

**Avec GitHub Desktop (le plus simple)**
1. Installez GitHub Desktop et connectez votre compte GitHub.
2. **File > Add local repository**, choisissez le dossier `museum-2046`, puis « create a repository » si on vous le propose.
3. Écrivez un message (par exemple « MUSEUM 2046 : site, Pingu, MCP, Truth Lab »), puis **Commit to main**.
4. **Publish repository** : décochez « Keep this code private » pour que le dépôt soit public, puis validez.

**En ligne de commande** (dans le dossier `museum-2046`)
```
git init
git add .
git status
git commit -m "MUSEUM 2046 : site, Pingu, MCP, Truth Lab"
git branch -M main
git remote add origin https://github.com/VOTRE-COMPTE/museum-2046.git
git push -u origin main
```
Avant `git commit`, vérifiez que `git status` ne liste ni `.env`, ni `node_modules`, ni `dist`, ni `donnees`. Le dépôt GitHub vide doit être créé avant `git push`, sur github.com, avec **New repository**, en public.

## Tâches courantes pour l’équipe

- **Ajouter une œuvre** : dans `data/exhibitions.js`, copier un bloc `{ ... },` et changer chaque valeur. `type: "historique"` avec `source` pour un fait réel (2006 à 2026), `type: "projection"` avec `inspiration` pour une fiction (2027 à 2046). L’œuvre apparaît partout automatiquement, et le serveur MCP la voit au prochain démarrage.
- **Ajouter un exemple ou une question au Truth Lab** : `truthLab/site/data/laboratoire.js`. Vérifiez chaque fait et donnez sa source.
- **Changer le menu** : `NAV_ITEMS` dans `js/layout.js`, pour toutes les pages. Avec 7 liens, le menu passe au bouton « Menu » sous 75rem (1 200 px). Si vous ajoutez un lien, augmentez cette valeur dans `css/base.css` et dans `js/main.js`.
- **Changer une couleur ou une taille** : les variables de `css/base.css` (section 2).
- **Remettre à zéro favoris, visite ou historique du Truth Lab** : touche F12, onglet Application, Local Storage, puis supprimer les clés qui commencent par `museum2046-`.

## L’équipe

Plus de cinq étudiants. Le tableau des rôles est dans [`docs/PRESENTATION.md`](docs/PRESENTATION.md), [`docs/JEU-PINGU.md`](docs/JEU-PINGU.md) et [`mcp-server/README.md`](mcp-server/README.md).

## Crédits

Les photos viennent de Wikimedia Commons, avec leurs auteurs et licences sur la page `credits.html`. Polices Archivo et Newsreader, sous licence SIL Open Font License. Les sources des œuvres réelles sont dans chaque fiche. Les projections fictives sont signalées partout.
