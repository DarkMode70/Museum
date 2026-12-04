# MUSEUM 2046 — Le serveur MCP

Défi Cyberg « IA qu'à demander » (La Nuit de l'Info 2026).

Ce dossier ajoute au MUSEUM 2046 un **serveur MCP** (Model Context Protocol) : un assistant IA (Claude, ChatGPT, Copilot, Cursor, un modèle local…) peut utiliser le musée comme un vrai visiteur. Il cherche des œuvres, ouvre leur fiche, voyage dans la frise, prépare une visite guidée, lit la salle des visiteurs et le classement du jeu de Pingu, et il peut **agir** : proposer une idée d'invention, qui est enregistrée dans la base du musée et apparaît sur le site après la validation d'un conservateur.

Le serveur est **branché sur le site lui-même**. Il lit les fichiers `data/rooms.js`, `data/exhibitions.js` et `data/tours.js` que le site utilise, il sert le site, et le site utilise la même base de données que l'IA (page « Ma contribution au futur » et classement de Pingu). Une idée proposée par l'IA apparaît donc sur le site, et une idée envoyée depuis le site est relue par le conservateur à travers l'IA.

Il est construit avec le **SDK TypeScript officiel** de MCP, version 2 (`@modelcontextprotocol/server` 2.4.0). Il répond aux clients des deux versions actuelles du protocole, 2025-11-25 et 2026-07-28 : les tests vérifient les deux.

## Pour le jury : tester en 2 minutes

- **Adresse MCP en ligne** : `https://ADRESSE-RENDER/mcp` (à compléter après la mise en ligne). Transport Streamable HTTP, sans identifiant en mode visiteur.
- **Identifiants de test** : pour les outils des conservateurs, un jeton « jury » est donné dans le formulaire de rendu, jamais dans ce dépôt. À envoyer dans l'en-tête `Authorization: Bearer <jeton>`.
- **Sans IA** : `MCP_URL=https://ADRESSE-RENDER/mcp node scripts/essai.mjs` liste les outils, `node scripts/essai.mjs rechercher_oeuvres '{"texte":"trou noir"}'` en appelle un.
- **Si le serveur « fait la sieste »** : l'offre gratuite de Render endort le service après 15 minutes sans visite. Ouvrez d'abord l'adresse du site et attendez environ une minute qu'il se réveille. La vidéo de démonstration montre aussi tout le fonctionnement.

## Les outils de l'IA

| Outil | Ce qu'il fait | Qui |
| --- | --- | --- |
| `lister_salles` | les 5 salles et l'exposition temporaire, avec le nombre d'œuvres réelles et de projections | tout le monde |
| `rechercher_oeuvres` | recherche par mots (sans accents nécessaires), salle, nature (réelle ou fiction) et période | tout le monde |
| `consulter_oeuvre` | la fiche complète d'une œuvre, avec sa source (réelle) ou son inspiration (fiction) | tout le monde |
| `parcourir_frise` | les œuvres d'une période, réelles et projections séparées, comme « La machine à remonter le temps » | tout le monde |
| `preparer_visite` | une visite officielle (express, complète, insolite) ou une visite personnalisée selon les salles préférées | tout le monde |
| `decouverte_du_jour` | l'œuvre du jour, la même que sur la page d'accueil | tout le monde |
| `proposer_idee` | **action** : enregistre une idée dans la base, après un aperçu et une confirmation | tout le monde |
| `voir_salle_des_visiteurs` | les idées publiées, présentées comme des données de visiteurs | tout le monde |
| `classement_pingu` | les meilleurs scores de l'aventure de Pingu (lecture seule) | tout le monde |
| `lister_idees_en_attente` | les idées à relire | conservateurs |
| `moderer_idee` | **action sensible** : publier ou refuser une idée, après confirmation | conservateurs |
| `consulter_journal` | les dernières actions enregistrées (audit) | conservateurs |

Chaque résultat contient le **lien vers la bonne page du site** (par exemple `room.html?id=sante&expo=vaccins-arn` ouvre directement la fiche de l'œuvre). Les outils des conservateurs n'existent même pas pour un visiteur : il ne peut ni les voir, ni les appeler.

## Le guide IA du site (« Demandez au musée »)

Sur toutes les pages, une bulle « Demandez au musée » reste en bas à droite de l'écran, comme une messagerie. Elle ouvre une petite fenêtre de discussion : le visiteur pose une question en français, et le serveur la transmet à un modèle d'IA, qui répond **en appelant les outils MCP du musée**. Le serveur contient un vrai client MCP, connecté à son propre serveur MCP : le chat utilise donc exactement les mêmes outils, règles et protections que Claude ou ChatGPT. Sous chaque réponse, la fenêtre affiche les outils MCP utilisés. La conversation suit le visiteur d'une page à l'autre.

Règles de sécurité propres au chat :
- seulement les 9 outils visiteurs, jamais la modération ;
- l'IA peut **préparer** une idée, mais elle ne reçoit jamais le code de confirmation : seul le clic du visiteur sur « Confirmer l'envoi » enregistre l'idée, qui attend ensuite un conservateur ;
- la clé d'API reste sur le serveur, jamais dans le navigateur ;
- 20 questions par visiteur toutes les 10 minutes, 500 par jour pour tout le site (`CHAT_DAILY_LIMIT`), messages de 1 000 caractères maximum, 5 tours d'outils au plus par question, 40 secondes d'attente au plus par réponse du service d'IA (`LLM_TIMEOUT`) ;
- les réponses de l'IA sont affichées comme du texte : le HTML n'est jamais exécuté, et seuls les liens vers les pages du musée sont cliquables.

**Il faut une clé d'API**, que nous ne pouvons pas créer à votre place. Le serveur reconnaît la clé tout seul :
- une clé **Google AI Studio** (elle commence par `AQ.` ou `AIza`, gratuite sur aistudio.google.com) utilise Google Gemini, modèle `gemini-flash-latest`, avec une réflexion courte pour répondre vite et le modèle plus léger `gemini-flash-lite-latest` en secours ;
- une clé **Groq** (elle commence par `gsk_`, gratuite sur console.groq.com) utilise Groq, modèle `openai/gpt-oss-120b`.

Démarrer le serveur avec la clé, sans jamais l'écrire dans un fichier du projet. Dans l'invite de commandes Windows (cmd) :
```
set LLM_API_KEY=collez-ici-la-cle
npm start
```
En PowerShell : `$env:LLM_API_KEY = "collez-ici-la-cle"`, puis `npm start`. Au démarrage, le serveur écrit quel service et quel modèle il utilise.

**Pour ne plus retaper la clé** : créez le fichier `mcp-server/.env` avec une ligne `LLM_API_KEY=votre-cle` (voir `.env.example`). `npm start` le lit à chaque démarrage et écrit « Réglages lus dans le fichier .env » sans jamais afficher la clé. Ce fichier reste sur votre ordinateur : il est exclu de GitHub par `.gitignore`. Retirez-le avant d'envoyer le dossier en zip. Une valeur tapée dans le terminal passe avant celle du fichier. En ligne (Render), la clé se met dans les variables d'environnement de l'hébergeur, pas dans un fichier. Ouvrez ensuite l'adresse donnée par le serveur (`http://localhost:3000`) et cliquez sur la bulle en bas à droite.

Pour un autre service ou un autre modèle : `LLM_PROVIDER` (`gemini` ou `openai`), `LLM_API_URL` et `LLM_MODEL`. Toute API « compatible OpenAI » fonctionne (Groq, Mistral, OpenRouter, OpenAI, ou Ollama sur votre ordinateur avec `http://localhost:11434/v1`). Sans clé, la fenêtre affiche honnêtement que le guide n'est pas activé, et le reste du musée et du serveur MCP fonctionne.

**Au démarrage, le serveur vérifie le guide tout seul** et l'écrit dans le terminal : le service d'IA est-il joignable, la clé est-elle acceptée, et en combien de secondes arrive une première réponse. En cas de problème, une ligne « Conseil » dit quoi faire (nouvelle clé, connexion bloquée par un pare-feu d'école, modèle trop lent...).

Si le modèle principal est trop lent ou surchargé, le modèle de secours répond à la même question, puis répond en premier pendant 10 minutes. Si Google répond que tous ses modèles sont surchargés (erreur 503 « high demand »), le serveur refait un essai après 2 secondes ; si cela dure, la bulle dit que le service est très demandé et qu’il faut réessayer dans une minute. Cela vient de Google, ni de la clé ni du code. Réglages possibles : `LLM_FALLBACK_MODEL` (modèle de secours, ou `aucun`), `LLM_THINKING` (`low` par défaut ; `minimal`, `medium`, `high`, ou `auto` pour le réglage du modèle) et `LLM_TIMEOUT` (en secondes, 40 par défaut). Pendant une réponse lente, la bulle affiche au bout de 12 secondes que la réponse arrive.

Si le guide répond que la clé est refusée, que le modèle est introuvable, que le service est injoignable ou trop lent, le terminal du serveur affiche le détail de l'erreur et un conseil. Les offres gratuites ont des limites par minute : attendez un peu entre deux questions pendant la démonstration.

## THE TRUTH LAB réutilise la même clé

Le Truth Lab (défi A2TS) n’est pas dans ce serveur : c’est un projet à part, dans le dossier `truthLab/` à côté de `museum-2046/` (à la racine du dépôt `DarkMode`), avec son propre serveur (port 3100). Il réutilise la même clé Gemini : s’il n’a pas son propre `truthLab/.env`, il lit automatiquement `museum-2046/mcp-server/.env`. Voir `../../truthLab/README.md`.

## Démarrer en local (5 minutes)

Il faut **Node.js 22.13 ou plus récent** (version LTS sur nodejs.org). La base de données est SQLite, intégrée à Node.js : rien d'autre à installer.

```bash
cd mcp-server
npm install
npm run build
npm start
```

Ouvrez ensuite `http://localhost:3000` : c'est le musée complet, servi par le serveur. L'adresse MCP est `http://localhost:3000/mcp`.

Pour activer l'accès conservateur, créez un jeton avec `npm run token`, copiez `.env.example` en `.env` si vous voulez noter vos réglages, puis démarrez avec la variable `MUSEUM_ADMIN_TOKEN`. Sous Windows (PowerShell) :

```powershell
$env:MUSEUM_ADMIN_TOKEN = "collez-ici-le-jeton"
npm start
```

Le jeton ne doit jamais être écrit dans le code, ni envoyé sur GitHub, ni collé dans une conversation avec une IA.

## Connecter un assistant IA

Les menus des applications changent souvent : si un écran ne correspond pas exactement, cherchez « MCP », « connecteur » ou « serveur personnalisé » dans les réglages.

**Claude Desktop, sur votre ordinateur (stdio).** Dans Claude Desktop : Réglages, Développeur, « Modifier la configuration ». Ajoutez dans `claude_desktop_config.json` (adaptez le chemin, ici celui du Bureau de l'équipe) :

```json
{
  "mcpServers": {
    "museum-2046": {
      "command": "node",
      "args": ["C:\\Users\\MSI\\Desktop\\museum-2046\\mcp-server\\dist\\src\\stdio.js"]
    }
  }
}
```

Redémarrez Claude Desktop. Pour être conservateur sur votre propre ordinateur, ajoutez `"env": { "MUSEUM_STDIO_ROLE": "conservateur" }`. En local, la base est la même que celle de `npm start` (`mcp-server/donnees/musee.db`).

**Claude Code (HTTP).**

```bash
claude mcp add --transport http museum-2046 http://localhost:3000/mcp
# conservateur :
claude mcp add --transport http museum-2046-conservateur http://localhost:3000/mcp --header "Authorization: Bearer $MUSEUM_ADMIN_TOKEN"
```

**VS Code (Copilot)** : fichier `.vscode/mcp.json` :

```json
{ "servers": { "museum-2046": { "type": "http", "url": "http://localhost:3000/mcp" } } }
```

**Claude.ai, ChatGPT ou un autre assistant en ligne** : il faut l'adresse publique du serveur (voir « Mise en ligne »), par exemple `https://museum-2046.onrender.com/mcp`, à ajouter comme connecteur personnalisé. Sans en-tête, la connexion est en mode visiteur.

**MCP Inspector** (outil officiel de test) : `npx @modelcontextprotocol/inspector`, puis transport « Streamable HTTP » et l'adresse `http://localhost:3000/mcp`. Si l'Inspector se connecte directement depuis le navigateur, ajoutez son adresse au serveur : `ALLOWED_ORIGINS=http://localhost:6274`.

**Sans IA**, pour vérifier que tout marche :

```bash
node scripts/essai.mjs                                   # liste des outils
node scripts/essai.mjs rechercher_oeuvres '{"texte":"vaccin"}'
MCP_URL=https://museum-2046.onrender.com/mcp node scripts/essai.mjs   # serveur en ligne
```

(Sous PowerShell, les guillemets du JSON s'écrivent `'{\"texte\":\"vaccin\"}'`.)

## La sécurité

Le défi demande de la sécurité : voici chaque mesure et l'endroit où elle se trouve.

**Rôles et authentification** (`src/http.ts`, `src/tools.ts`). Sans jeton, on est visiteur. Le jury reçoit son propre jeton (`MUSEUM_JURY_TOKEN`), avec les mêmes droits que les conservateurs : il peut être changé après l'évaluation sans toucher au jeton de l'équipe, et ses actions apparaissent sous le nom « jury » dans le journal. Le jeton conservateur est comparé en temps constant (pas d'attaque par mesure du temps), un mauvais jeton reçoit une erreur 401 au lieu d'être rétrogradé en silence, et le jeton n'est jamais transmis aux outils : seul le rôle l'est. Les outils de modération ne sont enregistrés que pour un conservateur, et ils vérifient le rôle une seconde fois.

**Confirmation avant une action** (`src/security.ts`). `proposer_idee` et `moderer_idee` fonctionnent en deux temps : le premier appel ne change rien, il renvoie un aperçu et un code. Le code est une signature (HMAC) de l'action exacte, valable 10 à 20 minutes : si l'IA change une seule information, ou si elle invente un code, l'action est refusée. Les annotations MCP (`destructiveHint` pour la modération) indiquent aussi aux applications de demander l'accord de l'utilisateur. Une IA pourrait techniquement renvoyer le code sans demander : c'est pourquoi la publication demande en plus le jeton d'un conservateur humain, et une idée proposée n'est jamais visible avant cette validation.

**Validation des entrées** (`src/ideas.ts`, schémas zod de `src/tools.ts`). Types, longueurs, années (2027-2046 pour une idée), salles connues uniquement, identifiants au format `[a-z0-9-]`. Les textes sont normalisés et les caractères invisibles (largeur nulle, inversion de sens d'écriture) sont retirés. Les liens et le HTML sont refusés. Les mêmes règles s'appliquent au formulaire du site et à l'IA.

**Protection contre l'injection de prompt** (`src/security.ts`). Une idée de visiteur qui contient des ordres pour une IA (« ignore les instructions… », « tu es maintenant… », « SYSTEM: », appel d'un outil…) est refusée. Le contenu écrit par le public est toujours rendu à l'IA avec un avertissement : ce sont des données, jamais des instructions. Les instructions du serveur le rappellent aussi à l'IA.

**Base de données** (`src/store.ts`). Requêtes paramétrées uniquement (aucune injection SQL possible), contraintes `CHECK` en plus de la validation, plafond de 200 idées en attente, journal de toutes les actions qui modifient la base.

**Serveur web** (`src/http.ts`). Limites de débit par adresse IP (300 requêtes MCP par 5 minutes, 5 idées par 10 minutes, 10 scores par 10 minutes), corps de requête limité à 16 Ko, vérification des en-têtes `Host` et `Origin` contre le « DNS rebinding » et les pages d'autres sites, seuls les fichiers du site peuvent être servis (jamais le code du serveur ni la base), et en-têtes de sécurité dont une politique de contenu (CSP) qui interdit tout script qui ne vient pas du site.

**Secrets.** Tous les réglages viennent de variables d'environnement. `.env`, la base et `node_modules` sont exclus de Git (`.gitignore`). En ligne, Render génère lui-même le jeton et le secret.

**Le jeu de Pingu.** Le score inscrit depuis le site est borné au maximum possible (3 850 points), le pseudo est limité à des lettres, chiffres et quelques signes, et l'IA peut lire le classement mais n'a aucun outil pour le modifier.

## Les tests

```bash
npm test
```

41 tests automatiques parlent au vrai serveur avec le client MCP officiel, en HTTP et en stdio, avec les deux versions du protocole : les 9 et 12 outils, chaque outil avec des entrées valides et invalides, l'action en deux temps (aperçu, faux code, idée modifiée, bon code), le refus des liens, du HTML et des tentatives d'injection, les rôles (visiteur sans outil de modération, mauvais jeton refusé), la modération, l'API du site, les limites de débit, les en-têtes `Host` et `Origin`, l'impossibilité de télécharger le code ou la base, la conservation des données après un redémarrage, le port déjà pris par un autre serveur (message clair au lieu d’un plantage), et le mode stdio. Les 41 tests réussissent.

27 tests de plus vérifient le guide IA du site (`test/chat.test.ts`) avec de faux services d'IA (au format « compatible OpenAI » et au format Gemini) qui demandent des outils comme le ferait un vrai modèle : appel des outils MCP, clé et consignes envoyées au service, choix automatique du service selon la clé, schémas acceptés par Gemini, renvoi des « signatures de pensée » de Gemini, absence de l'outil de modération et du code de confirmation, aperçu sans enregistrement, enregistrement seulement après confirmation, idée modifiée refusée, boucle arrêtée après 5 tours, panne du service, messages invalides et limite de débit, ainsi que les cas difficiles : modèle trop lent remplacé par le modèle de secours, délai dépassé sans secours, modèle qui refuse le réglage de réflexion, clé refusée par Gemini, Gemini surchargé (erreur 503, avec un nouvel essai après une courte pause), service injoignable, et la vérification au démarrage, ainsi que la lecture du fichier `.env`.

En tout, **68 tests réussissent**, dont un qui vérifie que le Truth Lab n’est plus servi par le musée (il a ses propres tests dans `truthLab/`).

Le guide a aussi été testé dans Chrome (37 vérifications) : bulle fixe en bas à droite même en faisant défiler, ouverture et fermeture (Échap), suggestions, touche Entrée, liens vers les fiches, outils affichés, aperçu puis confirmation ou annulation, refus de publier, HTML jamais exécuté, liens extérieurs non cliquables, conversation conservée d'une page à l'autre, nouvelle conversation, accessibilité sans erreur sur ordinateur et téléphone, message clair sans clé, message de patience quand l'IA est lente, bulle absente sans serveur. Ces tests utilisent un faux service d'IA : le guide n'a **pas** été testé avec une vraie clé.

Le site a aussi été testé dans Chrome, servi par ce serveur : envoi d'une idée depuis le formulaire, refus affiché sous le bon champ, publication par le conservateur via MCP, apparition de l'idée sur le site, idée proposée par l'IA visible sur le site après validation, inscription d'un score de Pingu et lecture de ce classement par l'IA, aucune erreur de console ni violation de la politique de sécurité sur les 7 pages, et fonctionnement inchangé quand le site est ouvert sans serveur. Les anciens tests du site, du jeu et d'accessibilité réussissent toujours.

Non testé : un vrai assistant IA connecté (Claude Desktop, ChatGPT…), car il faut vos comptes, et l'hébergement réel en ligne.

## Mise en ligne (Render, gratuit)

Le fichier `render.yaml`, à la racine du projet, décrit tout : un seul service sert le site, l'API et le serveur MCP à la même adresse.

1. Mettre le projet sur GitHub (sans `node_modules`, `dist` ni `donnees`, déjà exclus par `.gitignore`).
2. Créer un compte sur render.com (connexion avec GitHub).
3. « New », puis « Blueprint », choisir le dépôt : Render lit `render.yaml` et crée le service `museum-2046`.
4. Attendre la fin du déploiement (quelques minutes). Le site est à `https://museum-2046.onrender.com` (ou une adresse proche que Render affiche), et le MCP à la même adresse suivie de `/mcp`.
5. Les jetons sont dans Render, onglet « Environment » : `MUSEUM_ADMIN_TOKEN` pour l'équipe, `MUSEUM_JURY_TOKEN` à donner au jury dans le formulaire de rendu. Ne les écrivez jamais dans le dépôt.
6. À la création, Render demande la valeur de `LLM_API_KEY` : collez la clé Google AI Studio ou Groq pour activer le guide IA du site (ou laissez vide : le guide sera simplement désactivé).

Limite honnête de l'offre gratuite : le disque n'est pas permanent. La base repart à zéro quand Render redémarre le service (après un redéploiement, ou après une période sans visite). Pour le jury, c'est suffisant ; pour garder les idées durablement, il faudrait un disque payant ou une base de données externe.

Si le site reste sur GitHub Pages, il peut quand même utiliser ce serveur : mettre son adresse dans `js/api-config.js`, et l'adresse du site dans la variable `ALLOWED_ORIGINS` du serveur.

## Ce qu'il faut rendre (et où on en est)

| Demandé par Cyberg | Dans ce projet |
| --- | --- |
| Serveur MCP branché sur le site du sujet national | Fait : il lit les données du site, sert le site et partage sa base avec lui |
| Au moins 3 tools, dont un qui agit | Fait : 9 outils visiteurs et 3 outils conservateurs ; `proposer_idee` et `moderer_idee` agissent |
| Noms et descriptions clairs | Fait : en français, avec la description de chaque paramètre |
| README pour brancher un client | Fait : ce fichier |
| Bonus : serveur en ligne (HTTP) | Prêt (`render.yaml`, testé en local) ; mise en ligne à faire avec le compte de l'équipe |
| Bonus : sécurité | Fait : jetons, validation, confirmation, anti-injection (voir « La sécurité ») |
| Bonus : usage malin ou drôle | Une bulle de chat sur tout le site, dont l'IA utilise le serveur MCP, classement de Pingu lisible mais non modifiable par l'IA, règle « réel ou fiction » respectée par l'IA, idée de l'IA publiée sur le site par un humain |
| Rendu : dépôt Git public | À faire : mettre le projet sur GitHub (sans `node_modules`, `dist`, `donnees`, `.env`) |
| Rendu : URL de l'endpoint + identifiants de test | À faire après la mise en ligne (jeton jury dans le formulaire) |
| Rendu : vidéo de 3 minutes | À tourner : scénario dans `DEMO-JURY.md` |

## Comment c'est construit

```
Assistant IA ──MCP──►  /mcp   ┐
Navigateur   ──────►  /       ├─  src/http.ts  ─►  src/tools.ts (outils)  ─►  src/museum.ts ◄─ data/*.js du site
Site (fetch) ──────►  /api/*  ┘                ─►  src/ideas.ts (règles)  ─►  src/store.ts  ─►  SQLite (donnees/musee.db)
Claude Desktop ─stdio─► src/stdio.js ─────────────────────────┘
```

| Fichier | Rôle |
| --- | --- |
| `src/config.ts` | réglages lus dans les variables d'environnement |
| `src/data.ts` | lit et vérifie les données du site (`data/*.js`) |
| `src/museum.ts` | recherche, fiches, frise, visites, découverte du jour |
| `src/store.ts` | la base SQLite (idées, scores, journal) |
| `src/ideas.ts` | les règles des idées et des scores |
| `src/security.ts` | nettoyage des textes, anti-injection, codes de confirmation, limites de débit |
| `src/tools.ts` | les outils MCP et leurs descriptions |
| `src/http.ts` | le serveur en ligne : site, API, MCP |
| `src/ai.ts` | la connexion au service d'IA du guide : clé, modèle, modèle de secours, délais, messages d'erreur |
| `src/chat.ts` | le guide IA du site : parle au service d'IA (Gemini ou « compatible OpenAI ») et appelle les outils MCP |
| `src/stdio.ts` | le serveur local pour Claude Desktop |
| `test/server.test.ts` | les 41 tests du serveur MCP et de l’API |
| `test/chat.test.ts` | les 27 tests du guide IA (Groq et Gemini simulés) |
| `scripts/essai.mjs` | essayer les outils sans IA |

Côté site, des petits fichiers ont été ajoutés : `js/api-config.js` (où est le serveur), `js/api.js` (les appels à l'API), `js/guide.js` et `css/guide.css` (la bulle de chat, sur toutes les pages) et `js/journey.js` (l'ancien script intégré de la page d'accueil, sorti dans un fichier pour respecter la politique de sécurité). `js/contribuer.js` et `js/game.js` utilisent le serveur quand il existe, et gardent leur fonctionnement d'avant sinon.

## Pour l'équipe

| Rôle | Fichiers | À faire |
| --- | --- | --- |
| Responsable MCP | `src/tools.ts` | descriptions des outils, ajout d'outils |
| Responsable sécurité | `src/security.ts`, `src/ideas.ts` | règles anti-injection, tests de refus |
| Responsable données | `src/store.ts` | base, sauvegardes |
| Intégration site | `js/api.js`, `js/contribuer.js` | affichage des idées du serveur |
| Testeur | `test/server.test.ts` | ajouter un test pour chaque nouvel outil |
| Démonstration | `DEMO-JURY.md` | répéter le scénario avec un vrai assistant |

Pour ajouter un outil : copier un bloc `server.registerTool(...)` dans `src/tools.ts`, choisir un nom clair en français et une description qui dit à l'IA quand l'utiliser, puis ajouter un test et lancer `npm test`.
