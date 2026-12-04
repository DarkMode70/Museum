# THE TRUTH LAB — Le laboratoire de l’esprit critique

Défi A2TS « Info ou intox ? Les maths et l’IA à l’épreuve », La Nuit de l’Info 2026.

> Ne croyez pas tout. Comprenez, vérifiez, réfléchissez.

Le Truth Lab est le laboratoire de l’esprit critique du MUSEUM 2046. C’est un **projet à part**, dans le dossier `truthLab/` du même dépôt, avec sa propre page et son propre serveur ; il utilise la même clé Google Gemini que le musée. Le visiteur colle un texte. Le laboratoire repère les affirmations et les indices, calcule un **indice de fiabilité des éléments examinés** avec une méthode publique, explique le résultat et montre clairement ce qui reste incertain. Il ne dit jamais « vrai » ou « faux ».

Notre idée directrice : **l’IA aide à penser, elle ne pense pas à la place du visiteur**. Gemini observe le texte, mais il ne donne aucune note : c’est un barème écrit, que chacun peut relire et recalculer, qui décide.

## Ce que fait le module

- **Analyser un texte** jusqu’à 5 000 caractères, avec compteur, bouton « Effacer le texte », messages d’erreur en français et trois exemples à charger en un clic.
- **Montrer les vraies étapes** pendant l’analyse : chaque étape s’allume quand le serveur la commence réellement, puis affiche sa durée réelle. Aucun pourcentage inventé.
- **Le rapport d’enquête** :
  - l’indice sur 100 dans un cadran, sa catégorie et un résumé ;
  - la couverture de l’analyse, la fourchette possible et l’incertitude ;
  - les six critères, chacun avec sa note, sa règle et le détail du calcul ;
  - le calcul complet avec les chiffres de l’analyse ;
  - le détecteur d’affirmations : chaque affirmation et son analyse ;
  - ce qui rassure, les signaux d’alerte, le raisonnement, le contexte qui manque et les chiffres du texte ;
  - les deux côtés de l’information : ce qui la soutient et ce qui la questionne ;
  - « Ce que nous ne pouvons pas encore confirmer » ;
  - les sources trouvées par Google, avec leurs liens et ce qu’elles appuient ;
  - les vérifications à faire soi-même ;
  - le parcours de l’analyse.
- **Imprimer ou enregistrer le rapport en PDF** : seul le rapport est imprimé, avec tous ses détails.
- **Historique** sur l’appareil, uniquement si le visiteur coche la case (5 analyses au plus, effaçables).
- **Développez votre esprit critique** : six fiches courtes et un quiz de six questions (fiable, trompeuse, opinion ou invérifiable), avec une explication après chaque réponse.
- **La méthode, sans boîte noire** : les poids, les formules, les catégories et les limites, sur la page elle-même.

## Où le trouver et comment le lancer

Dans le dossier `truthLab/` : `npm install`, `npm run build`, `npm start`, puis `http://localhost:3100`. Sans fichier `truthLab/.env`, le serveur lit automatiquement la clé du musée (`mcp-server/.env`) : c’est la même clé, rien à recopier. Ouverte directement comme fichier (`truthLab/site/index.html`), la page montre les exemples, les fiches, le quiz et la méthode, et explique qu’il faut le serveur pour analyser. En ligne, `render.yaml` crée un service `truth-lab` à côté du musée. Tous les détails : `truthLab/README.md`.

## Qui fait quoi

```
Texte du visiteur
  │
  ├─ 1. Notre code mesure (sans IA)  ─ nombres, « ! », majuscules, 7 familles de mots à surveiller
  ├─ 2. Gemini observe               ─ affirmations + grille fixe, en JSON strict contrôlé par le serveur
  ├─ 3. Google cherche               ─ Gemini + recherche Google : un verdict par affirmation, avec des liens
  └─ 4. Le barème calcule            ─ règles publiques → notes de 0 à 5 → indice, couverture, fourchette, incertitude
```

Les fichiers, tous dans `truthLab/` : `src/verite.ts` (les étapes, Gemini), `src/score.ts` (le barème et les formules), `src/indices.ts` (les mesures sans IA), `src/sources.ts` (les sources), `src/serveur.ts` (le serveur), `site/index.html`, `site/js/laboratoire.js`, `site/css/laboratoire.css`, `site/data/laboratoire.js`.

## La méthode mathématique

### Six critères, six poids

| Critère | Poids | Question |
| --- | --- | --- |
| Qualité et traçabilité des sources | 25 % | Peut-on remonter à une source fiable ? |
| Solidité des preuves | 25 % | Des sources trouvées confirment-elles les affirmations ? |
| Cohérence logique | 20 % | Le raisonnement tient-il debout ? |
| Vérifiabilité des affirmations | 15 % | Peut-on vérifier ce qui est affirmé ? |
| Contexte et précision | 10 % | Dates, lieux, chiffres et acteurs sont-ils précis ? |
| Indices de manipulation du langage | 5 % | Le texte évite-t-il l’urgence, l’exagération, l’émotion ? (5 = aucun indice) |

Ces poids sont un choix de notre équipe pour ce prototype, pas une règle officielle. Nous les avons gardés tels que proposés.

### Le barème : comment une observation devient une note

Chaque note va de 0 (très faible) à 5 (excellent), ou « non évaluable ». Une affirmation principale compte deux fois, une secondaire une fois. Les moyennes sont arrondies au plus proche, 0,5 vers le haut.

| Critère | Règle | Non évaluable quand… |
| --- | --- | --- |
| Sources | Par affirmation factuelle, la meilleure de deux traces. Dans le texte : source d’origine nommée 5, média ou organisme qui rapporte 3, source vague 1, aucune 0. Trouvée par Google et qui confirme ou nuance : institution ou recherche 5, média ou encyclopédie reconnus 4, autre site 2. | le texte ne contient que des opinions |
| Preuves | Par affirmation confrontée à des sources **avec au moins un lien** : confirmée 5, nuancée 3, contredite 0. « Non trouvée » n’est pas comptée. | la recherche n’a pas pu être faite, ou rien n’a été confirmé ni contredit |
| Cohérence | 5, moins 2 par erreur de raisonnement majeure, moins 1 par erreur mineure. | le texte ne contient aucune affirmation |
| Vérifiabilité | Par affirmation factuelle : vérifiable 5, en partie 3, invérifiable 0. | le texte ne contient que des opinions |
| Contexte | Par affirmation factuelle : précise 5, en partie 3, floue 1 ; puis −1 par élément de contexte important qui manque (au plus −2). | le texte ne contient que des opinions |
| Langage | 5 moins le plus grand de deux comptes : les indices relevés par Gemini (majeur 2, mineur 1) et les familles de mots mesurées par notre code (1 par famille). | jamais |

### Les formules

- **Indice** = Σ (poids × note ÷ 5) ÷ Σ poids des critères évalués × 100. Un critère non évaluable n’est jamais compté comme zéro : l’absence de preuve n’est pas une preuve du contraire.
- **Couverture** = Σ poids des critères évalués (en %). Elle est affichée à côté de l’indice. **Sous 80 %, le laboratoire ne conclut pas** et affiche « Évaluation insuffisante pour établir une conclusion fiable ». Sans les preuves extérieures (25 %), il ne conclut donc jamais. Nous avons choisi 80 % pour cette raison.
- **Fourchette possible** : de Σ points à Σ points + Σ poids manquants. C’est l’indice si chaque critère manquant valait 0, ou 5. Elle montre ce que l’inconnu pourrait changer.
- **Incertitude** = 100 − couverture × (0,5 + 0,4 × part vérifiée), où la part vérifiée est la part des affirmations factuelles confrontées à des sources. Le minimum est 10 % : une analyse automatique garde toujours une marge d’erreur. Faible jusqu’à 30 %, moyenne jusqu’à 55 %, élevée au-delà.

| Indice | Résultat |
| --- | --- |
| 80 à 100 | Indices de fiabilité élevés |
| 60 à 79 | Plutôt crédible |
| 40 à 59 | Incertain — preuves insuffisantes |
| 20 à 39 | Plusieurs signaux d’alerte |
| 0 à 19 | Indices de fiabilité très faibles |

**Ce n’est pas une probabilité.** Un indice de 80 ne veut pas dire « vrai à 80 % ». Il dit que les éléments examinés sont de bonne qualité. La page l’explique à côté du résultat.

### Un calcul complet (exemple 02, avec le Gemini simulé des tests)

Sources 0, preuves 0, cohérence 2, vérifiabilité 3, contexte 1, langage 0.
Points : 25 × 0 ÷ 5 + 25 × 0 ÷ 5 + 20 × 2 ÷ 5 + 15 × 3 ÷ 5 + 10 × 1 ÷ 5 + 5 × 0 ÷ 5 = 0 + 0 + 8 + 9 + 2 + 0 = **19** sur 100.
Indice = 19 ÷ 100 × 100 = **19** : « Indices de fiabilité très faibles ». Couverture 100 %, fourchette 19 à 19.

## L’usage de l’IA

### Le Gemini existant, réutilisé

Le Truth Lab n’ajoute **aucune nouvelle clé ni aucun service payant**. Sa connexion à Google Gemini (`truthLab/src/ai.ts`) est le même code que celle du guide du musée (`mcp-server/src/ai.ts`) :

- la même clé `LLM_API_KEY` : celle de `truthLab/.env` s’il y en a une, sinon celle du musée dans `mcp-server/.env`. Elle reste sur le serveur, jamais envoyée au navigateur ni écrite dans un journal ;
- le même modèle, `gemini-flash-latest`, avec une réflexion courte ;
- le même modèle de secours, `gemini-flash-lite-latest`, s’il est trop lent ou surchargé ;
- les mêmes délais, et une limite d’appels par jour.

### Deux appels séparés

1. **L’analyse** : Gemini reçoit le texte entre deux balises, avec des consignes strictes. Le texte y est désigné comme une donnée, jamais comme une instruction : Gemini doit relever des observations, sans donner de note ni inventer de source. Il répond dans un **schéma JSON strict** (`responseJsonSchema`). Le serveur contrôle ensuite toute la réponse : un JSON invalide est refusé et le modèle de secours réessaie, un champ inconnu ou manquant est remplacé par une valeur prudente, et ce remplacement est signalé dans les limites du rapport.
2. **La recherche** : Gemini, avec l’outil de recherche Google (« grounding »), confronte les affirmations factuelles à des sources. Il répond avec un verdict par affirmation. Les liens viennent uniquement des métadonnées renvoyées par Google : **aucun lien n’est écrit par l’IA**. Un verdict ne compte que s’il est appuyé par au moins un lien. Les liens qui ne commencent pas par `https://` sont écartés.

Pourquoi deux appels ? Des développeurs signalent que la recherche Google combinée à une sortie JSON dans le même appel est instable avec Gemini 3 : les sources reviennent parfois vides. Séparer les deux est plus fiable, et chaque étape s’affiche honnêtement pour le visiteur.

La réponse de la recherche est affichée **sans modification**, avec les suggestions de recherche de Google, comme l’exigent les conditions d’utilisation de la recherche Google dans l’API Gemini. Ces suggestions sont nettoyées (aucun script) et isolées dans un « shadow DOM ».

### Correspondance avec le schéma demandé

| Champ demandé | Dans le Truth Lab |
| --- | --- |
| `originalText` | le texte du visiteur, gardé par le navigateur et affiché dans le rapport |
| `language`, `generalSummary`, `extractedClaims` (et pour chaque affirmation `claimText`, `claimType`, `importance`, `availableEvidence`, `evidenceQuality`, `verifiability`, `confidenceInAnalysis`, `uncertainty`, `explanation`) | fournis par Gemini dans le schéma JSON |
| `logicalInconsistencies`, `suspiciousIndicators`, `numericalClaims`, `missingEvidence`, `uncertaintyReasons`, `suggestedVerifications`, `analysisLimitations` | fournis par Gemini dans le schéma JSON |
| `evaluatedCriteria` | **volontairement retiré à l’IA** : calculé par notre barème (`score.ts`) |
| `evidenceFound`, `sourceReferences` | issus de la recherche Google (métadonnées de Google, jamais du texte de l’IA) |

Nous avons ajouté `sourceInText`, `precision` et `aiKnowledge`. Ce dernier est l’avis de l’IA, affiché « non vérifié » et jamais compté dans le calcul.

## Sécurité et vie privée

- La clé reste sur le serveur ; le site n’appelle que `/api/verite/analyser`.
- Le texte est nettoyé (caractères invisibles retirés) et limité de 20 à 5 000 caractères, avant tout appel à Gemini.
- 6 analyses par visiteur toutes les 10 minutes (`LAB_RATE_LIMIT`), et une limite d’appels par jour pour tout le site.
- Le texte est une donnée, jamais une instruction : les ordres adressés à une IA sont repérés par notre code et par Gemini, ignorés, et signalés dans le rapport.
- Tout ce qui vient du serveur s’affiche comme du texte (jamais exécuté comme du HTML).
- Le serveur n’enregistre pas le texte. La page prévient que le texte est envoyé à Google Gemini et qu’il ne faut pas y mettre d’informations personnelles. L’historique n’existe que si le visiteur coche la case.
- Pour la santé, l’argent ou le droit, le rapport rappelle de consulter un professionnel et des sources officielles.

## Les trois exemples de démonstration

Ils se chargent en un clic sur la page (`truthLab/site/data/laboratoire.js`).

| Exemple | Texte | Vérification des faits |
| --- | --- | --- |
| 01 — Information fiable | La couche d’ozone se reconstitue : valeurs de 1980 vers 2066 au-dessus de l’Antarctique, 2045 au-dessus de l’Arctique, 2040 ailleurs, grâce au Protocole de Montréal (près de 99 % des substances interdites éliminées). | Faits vérifiés dans le communiqué de l’OMM et du PNUE du 9 janvier 2023 : https://wmo.int/media/news/ozone-layer-recovery-track-helping-avoid-global-warming-05degc |
| 02 — Information trompeuse | « INCROYABLE : la Grande Muraille de Chine est le seul monument humain visible à l’œil nu depuis la Lune ! … Partagez avant que cette publication soit supprimée ! » | Texte écrit pour le test, autour d’un mythe connu. La NASA indique que la Muraille n’est pas visible depuis la Lune : https://www.nasa.gov/image-article/great-wall |
| 03 — Information incertaine | Une entreprise européenne non nommée annonce une batterie rechargée en 90 secondes et qui dure 50 ans, sans résultat publié. | Texte fictif écrit pour le test : aucune entreprise réelle n’est désignée. |

Résultats obtenus dans nos tests automatiques, avec le **Gemini simulé** (`truthLab/test/fake-gemini.ts`) :

| Exemple | Indice | Couverture | Conclusion | Incertitude |
| --- | --- | --- | --- | --- |
| 01 | 100 | 100 % | Indices de fiabilité élevés | faible (10 %) |
| 02 | 19 | 100 % | Indices de fiabilité très faibles | faible (23 %) |
| 03 | 39 (provisoire) | 75 % | Évaluation insuffisante pour établir une conclusion fiable | élevée (63 %) |

Avec le vrai Gemini, les observations peuvent varier d’une analyse à l’autre, donc les indices aussi. Pour les trois textes, on s’attend au même ordre : élevé, très faible, insuffisant. **Ces résultats réels restent à mesurer** sur l’ordinateur de l’équipe, avec la clé du musée, avant de les présenter au jury.

## Scénario de démonstration (3 minutes)

| Temps | À l’écran | À dire |
| --- | --- | --- |
| 0:00 à 0:20 | Ouvrir THE TRUTH LAB (`http://localhost:3100` ou son adresse en ligne) | « Notre musée célèbre les réussites de l’humanité. Le Truth Lab apprend à questionner les informations sur ces réussites. » |
| 0:20 à 1:00 | Exemple 02, « Analyser l’information » | Montrer les étapes qui s’allument, puis l’indice, les signaux d’alerte expliqués, l’affirmation contredite par la NASA. |
| 1:00 à 1:30 | « Le calcul complet » | « Gemini ne donne aucune note. Il observe ; notre barème calcule. Voici le calcul, refaisable à la main. » |
| 1:30 à 2:10 | Exemple 03 | « Ici, le laboratoire sait qu’il ne sait pas : couverture 75 %, fourchette large, pas de conclusion. » |
| 2:10 à 2:30 | Exemple 01 | Sources officielles trouvées par Google, indice élevé, et pourtant : « ce n’est pas une probabilité ». |
| 2:30 à 3:00 | Le quiz, une question | « Le laboratoire peut se tromper ; ces réflexes, eux, marchent partout. » |

## Présentation courte pour le jury

1. **Le problème** : une information se partage en une seconde, se vérifie en dix minutes.
2. **Notre réponse** : un laboratoire qui montre son raisonnement, au lieu d’un verdict « vrai/faux ».
3. **La méthode** : notre code mesure, Gemini observe, Google cherche, le barème calcule. Les six critères et les formules sont publics.
4. **L’honnêteté** : couverture, fourchette, incertitude, « non évaluable » au lieu de zéro, et aucun lien inventé.
5. **L’éducation** : six fiches, un quiz, et un rapport qui dit quoi vérifier soi-même.

## Les limites

- Gemini peut mal comprendre un texte ironique, très technique ou écrit dans une autre langue.
- La recherche Google ne trouve que ce qui est publié et accessible : une information très récente peut rester « non trouvée ».
- Le type d’un site vient d’une liste écrite par notre équipe (`sources.ts`) : un bon site peut y manquer.
- Les poids et les seuils sont des choix de notre équipe, expliqués mais discutables.
- Les mesures sans IA reposent sur des listes de mots en français.
- Les liens de Google passent par une adresse de redirection de Google.
- L’affichage des suggestions de recherche dépend du code fourni par Google.
- Le laboratoire ne remplace jamais un professionnel ni une source officielle.

## Les tests

- **52 tests automatiques** (`cd truthLab`, puis `npm test`) : les formules recalculées à la main, chaque règle du barème, « non trouvée » qui ne compte pas comme fausse, les mesures sans IA, le type des sites, les verdicts reliés aux liens de Google, les faux liens écartés, le JSON invalide ou incomplet, les textes refusés, les trois exemples analysés par le vrai serveur, la recherche Google refusée, le modèle de secours, la panne, les ordres à l’IA ignorés, les limites de débit, le serveur sans clé, les fichiers interdits (code, `.env`), les adresses refusées, et l’usage de la même clé que le musée.
- **83 vérifications dans Chrome** (hors dépôt) : la saisie et ses erreurs, les étapes réelles, les sections du rapport, le cadran accessible et rempli à la bonne proportion, le calcul affiché, les liens de Google uniquement, les suggestions isolées, le détecteur d’affirmations, les trois exemples, l’historique seulement avec accord, la reprise après rechargement, les ordres à l’IA, la recherche refusée, la panne et « Réessayer », les fiches et le quiz, l’impression, aucune erreur d’accessibilité (axe-core) sur ordinateur et téléphone, aucun débordement, le serveur sans clé, la page ouverte comme fichier, et l’absence du laboratoire dans le site du musée.
- Le musée a été retesté après le départ du laboratoire : les 65 tests du serveur MCP et du guide, le jeu (105 vérifications), les parcours du site (67), l’intégration (31), la bulle de chat (37), et l’audit des pages (accessibilité, HTML valide, aucun débordement, liens).

**Non testé** : le vrai Gemini et la vraie recherche Google (les tests utilisent un Gemini simulé), Firefox et Safari, un vrai téléphone.
