/* =========================================================
   MUSEUM 2046 — Les œuvres exposées
   ---------------------------------------------------------
   Every object below is one exhibit (une "œuvre" of the museum).

   type: "historique"  -> a REAL achievement (2006–2026).
                          It must have a "source" the team has checked.
   type: "projection"  -> a FICTIONAL future scenario (2027–2046).
                          It must have an "inspiration" explaining
                          which real research it is based on.

   image / imageAlt / imageCredit / imageSource (optional):
   - image: the address of a photo. It can be online (as now, from
     Wikimedia Commons) or a file in assets/images/ ("assets/images/x.jpg").
   - imageAlt: describes the photo for screen-reader users (required!).
   - imageCredit: author and licence, shown in the fiche and on credits.html.
   - imageSource: the page where the photo and its licence can be checked.
   If a photo cannot load (no internet), the generated artwork
   of the room appears instead, automatically.

   imageKind / imageNote (optional, to stay honest):
   - "inspiration": a REAL photo of today's research that inspired a
     fictional projection (the invention itself does not exist yet).
   - "illustration": a real photo related to the achievement, but not
     the achievement itself.
   - imageNote: what the photo really shows, in a few words.
   The site shows a small label on the image and explains it in the fiche.

   CONTENT TEAM: please double-check every "source" before the jury.
   ========================================================= */

const EXHIBITIONS = [
  /* ---------- SALLE 01 — SANTÉ ET MÉDECINE ---------- */
  {
    id: "cellules-ips",
    room: "sante",
    year: 2006,
    type: "historique",
    title: "Les cellules souches reprogrammées (iPS)",
    summary:
      "Shinya Yamanaka et Kazutoshi Takahashi montrent qu’une cellule adulte peut redevenir une cellule souche, capable de se transformer en presque n’importe quel tissu.",
    problem:
      "Les cellules souches embryonnaires posaient des questions éthiques et des problèmes de compatibilité avec le patient.",
    howItWorks:
      "Quatre gènes introduits dans une cellule de peau suffisent à la « remettre à zéro ». Elle peut ensuite être guidée pour devenir une cellule du cœur, du cerveau ou de l’œil.",
    impact:
      "Les chercheurs étudient désormais des maladies sur les propres cellules des patients et testent des médicaments sans risque pour eux.",
    whyInMuseum:
      "Elle a prouvé que le destin d’une cellule n’est pas définitif. Une idée qui a changé la biologie.",
    source: "Takahashi et Yamanaka, revue Cell, août 2006. Prix Nobel de physiologie ou médecine 2012.",
    image: "https://upload.wikimedia.org/wikipedia/commons/3/3e/Human_induced_pluripotent_stem_cell_colony_%2851816035910%29.jpg",
    imageAlt: "Colonie de cellules souches pluripotentes induites humaines, vue au microscope et colorée par fluorescence.",
    imageCredit: "NIH, National Eye Institute (domaine public)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Human_induced_pluripotent_stem_cell_colony_(51816035910).jpg"
  },
  {
    id: "vaccins-arn",
    room: "sante",
    year: 2020,
    type: "historique",
    title: "Les vaccins à ARN messager",
    summary:
      "Moins d’un an après l’apparition de la COVID-19, les premiers vaccins à ARN messager sont autorisés et protègent des millions de personnes.",
    problem:
      "Créer un vaccin demandait habituellement des années : beaucoup trop lent face à une pandémie.",
    howItWorks:
      "L’ARN messager apporte aux cellules la « recette » d’une protéine du virus. Le système immunitaire apprend à la reconnaître, puis l’ARN est naturellement éliminé.",
    impact:
      "Des milliards de doses ont été administrées. La même technologie est aujourd’hui étudiée contre d’autres virus et certains cancers.",
    whyInMuseum:
      "Un succès rapide qui repose sur des décennies de recherche patiente, souvent peu reconnue au départ.",
    source: "Premières autorisations en décembre 2020. Prix Nobel de physiologie ou médecine 2023 (Katalin Karikó et Drew Weissman).",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Moderna_COVID-19_vaccine.jpg/960px-Moderna_COVID-19_vaccine.jpg",
    imageAlt: "Flacons de vaccin à ARN messager contre la COVID-19 posés sur une table avant une séance de vaccination, en janvier 2021.",
    imageCredit: "Anna Nolte, U.S. Air Force (domaine public)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Moderna_COVID-19_vaccine.jpg"
  },
  {
    id: "jumeau-numerique",
    room: "sante",
    year: 2034,
    type: "projection",
    title: "Le jumeau numérique du patient",
    summary:
      "Chaque patient possède une copie numérique de son organisme. Le médecin y teste un traitement avant de le prescrire.",
    problem:
      "Un même médicament n’agit pas de la même façon chez tout le monde, et les effets indésirables restent fréquents.",
    howItWorks:
      "Le modèle combine données génétiques, imagerie médicale et capteurs du quotidien. Une IA simule la réaction du corps ; la décision reste celle du médecin et du patient.",
    impact:
      "Moins d’effets secondaires, des doses adaptées à chacun et des essais cliniques plus sûrs.",
    whyInMuseum:
      "Elle incarne une médecine qui soigne une personne, et non une moyenne statistique.",
    inspiration: "Recherches actuelles sur les jumeaux numériques en cardiologie et en cancérologie.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/PET_scan.jpg/960px-PET_scan.jpg",
    imageAlt: "Photo d’inspiration : un scanner médical dans une salle d’hôpital, tel qu’il existe aujourd’hui.",
    imageCredit: "liz west (CC BY 2.0)",
    imageSource: "https://commons.wikimedia.org/wiki/File:PET_scan.jpg",
    imageKind: "inspiration",
    imageNote: "un scanner médical d’aujourd’hui, dont les images nourriraient le jumeau numérique"
  },

  /* ---------- SALLE 02 — TECHNOLOGIE ET IA ---------- */
  {
    id: "alphafold",
    room: "technologie",
    year: 2020,
    type: "historique",
    title: "AlphaFold et le repliement des protéines",
    summary:
      "Une intelligence artificielle prédit la forme en 3D des protéines avec une précision proche de celle des expériences en laboratoire.",
    problem:
      "Connaître la forme d’une protéine pouvait demander des mois, voire des années d’expériences. Or cette forme détermine son rôle dans le corps.",
    howItWorks:
      "Entraînée sur les structures déjà connues, l’IA déduit comment une chaîne d’acides aminés se replie sur elle-même.",
    impact:
      "Plus de 200 millions de structures prédites sont accessibles gratuitement aux chercheurs du monde entier.",
    whyInMuseum:
      "L’IA y devient un outil de découverte scientifique au service de tous. Ses créateurs ont reçu le prix Nobel de chimie 2024.",
    source: "Compétition CASP14, novembre 2020. Prix Nobel de chimie 2024 (Demis Hassabis et John Jumper, avec David Baker).",
    image: "https://upload.wikimedia.org/wikipedia/commons/3/3c/Alphafold_3D_c2orf80_protein.png",
    imageAlt: "Structure 3D d’une protéine humaine prédite par AlphaFold : des rubans colorés selon la confiance de la prédiction.",
    imageCredit: "AlphaFold (CC BY-SA 4.0)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Alphafold_3D_c2orf80_protein.png"
  },
  {
    id: "pont-numerique",
    room: "technologie",
    year: 2023,
    type: "historique",
    title: "Le pont numérique cerveau–moelle épinière",
    summary:
      "Des équipes suisses et françaises permettent à un homme paralysé de remarcher de façon plus naturelle, simplement en pensant à ses mouvements.",
    problem:
      "Après une lésion de la moelle épinière, les ordres du cerveau n’atteignent plus les jambes.",
    howItWorks:
      "Des implants enregistrent l’activité du cerveau. Un algorithme reconnaît l’intention de marcher et déclenche une stimulation électrique de la moelle épinière, sous la lésion.",
    impact:
      "Le patient a retrouvé une marche plus fluide et même une partie du contrôle de ses jambes sans l’appareil.",
    whyInMuseum:
      "La machine ne remplace pas l’humain : elle lui rend une capacité perdue.",
    source: "Lorach et al., revue Nature, mai 2023. EPFL, CHUV et Clinatec (CEA, Grenoble).",
    image: "https://upload.wikimedia.org/wikipedia/commons/1/10/Flexible_Brain-Computer_Interface.jpg",
    imageAlt: "Photo d’illustration : un fin réseau souple d’électrodes dorées, une technologie proche de celle des implants cérébraux.",
    imageCredit: "Jesse Emspak (domaine public)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Flexible_Brain-Computer_Interface.jpg",
    imageKind: "illustration",
    imageNote: "un réseau souple d’électrodes, une technologie proche des implants utilisés"
  },
  {
    id: "quantique-chimie",
    room: "technologie",
    year: 2037,
    type: "projection",
    title: "Le calcul quantique au service de la chimie",
    summary:
      "Un ordinateur quantique fiable simule une molécule complexe et aide à concevoir un catalyseur qui fabrique des engrais avec beaucoup moins d’énergie.",
    problem:
      "La production d’engrais consomme environ 1 à 2 % de l’énergie mondiale, et les ordinateurs classiques ne savent pas simuler finement ces réactions.",
    howItWorks:
      "Les qubits exploitent la superposition et l’intrication pour calculer directement le comportement des électrons. Une correction d’erreurs rend enfin les résultats fiables.",
    impact:
      "Une agriculture moins gourmande en énergie et de nouveaux matériaux conçus par simulation plutôt que par essais successifs.",
    whyInMuseum:
      "Le moment où le calcul quantique passe de la promesse à l’utilité concrète.",
    inspiration: "Progrès actuels en correction d’erreurs quantiques et en simulation moléculaire.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/IBM_Q_system_%28Fraunhofer_2%29.jpg/960px-IBM_Q_system_%28Fraunhofer_2%29.jpg",
    imageAlt: "Photo d’inspiration : un ordinateur quantique d’aujourd’hui, enfermé dans un cube de verre noir et lumineux.",
    imageCredit: "IBM Research (CC BY 2.0)",
    imageSource: "https://commons.wikimedia.org/wiki/File:IBM_Q_system_(Fraunhofer_2).jpg",
    imageKind: "inspiration",
    imageNote: "un ordinateur quantique installé en Allemagne en 2021, encore expérimental"
  },

  /* ---------- SALLE 03 — ENVIRONNEMENT ---------- */
  {
    id: "accord-paris",
    room: "environnement",
    year: 2015,
    type: "historique",
    title: "L’Accord de Paris sur le climat",
    summary:
      "Le 12 décembre 2015, lors de la COP21, presque tous les pays du monde adoptent le premier accord universel sur le climat.",
    problem:
      "Aucun pays ne peut limiter seul le réchauffement climatique : il fallait un engagement commun.",
    howItWorks:
      "Chaque pays fixe ses propres objectifs de réduction des émissions et doit les renforcer tous les cinq ans.",
    impact:
      "Un objectif partagé : contenir le réchauffement nettement en dessous de 2 °C et poursuivre les efforts pour le limiter à 1,5 °C.",
    whyInMuseum:
      "La preuve que la coopération mondiale reste possible face à un défi commun.",
    source: "Convention-cadre des Nations unies sur les changements climatiques (CCNUCC), 2015.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Arbre_%C3%A0_messages_des_espaces_G%C3%A9n%C3%A9rations_climat_%2822962065083%29.jpg/960px-Arbre_%C3%A0_messages_des_espaces_G%C3%A9n%C3%A9rations_climat_%2822962065083%29.jpg",
    imageAlt: "Des dizaines de messages colorés accrochés par les visiteurs à l’arbre à messages de la COP21, au Bourget, en 2015.",
    imageCredit: "COP PARIS (CC0, domaine public)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Arbre_%C3%A0_messages_des_espaces_G%C3%A9n%C3%A9rations_climat_(22962065083).jpg"
  },
  {
    id: "traite-haute-mer",
    room: "environnement",
    year: 2023,
    type: "historique",
    title: "Le traité sur la haute mer",
    summary:
      "Les Nations unies adoptent un traité pour protéger la vie marine en haute mer, au-delà des eaux qui appartiennent aux États.",
    problem:
      "La haute mer couvre près de la moitié de la surface de la planète, mais presque aucune règle ne la protégeait.",
    howItWorks:
      "Le traité permet de créer des aires marines protégées en haute mer et impose des études d’impact avant certaines activités.",
    impact:
      "Un outil essentiel pour atteindre l’objectif mondial de protéger 30 % des océans d’ici 2030.",
    whyInMuseum:
      "L’océan, bien commun de l’humanité, reçoit enfin une protection commune.",
    source: "Nations unies, accord BBNJ, adopté en juin 2023.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/Orcinus_orca_NOAA_Photo_Library.jpg/960px-Orcinus_orca_NOAA_Photo_Library.jpg",
    imageAlt: "Un orque nage à la surface de l’océan Pacifique, en pleine mer.",
    imageCredit: "Shannon Rankin, NOAA (domaine public)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Orcinus_orca_NOAA_Photo_Library.jpg"
  },
  {
    id: "eau-solaire",
    room: "environnement",
    year: 2039,
    type: "projection",
    title: "L’eau douce tirée du soleil",
    summary:
      "Des unités de dessalement alimentées uniquement par le soleil fournissent de l’eau potable aux villes côtières des régions arides.",
    problem:
      "Aujourd’hui, plus de deux milliards de personnes n’ont pas accès à une eau potable gérée en toute sécurité.",
    howItWorks:
      "Des matériaux captent la chaleur du soleil et des membranes séparent le sel de l’eau sans pompes énergivores. Le sel récupéré est réutilisé au lieu d’être rejeté en mer.",
    impact:
      "Une meilleure santé, moins de tensions autour de l’eau et une agriculture possible près des côtes.",
    whyInMuseum:
      "Elle transforme deux ressources abondantes, le soleil et la mer, en un bien vital.",
    inspiration: "Recherches actuelles sur le dessalement solaire passif et les membranes à faible énergie.",
    image: "https://upload.wikimedia.org/wikipedia/commons/6/65/Witsand_Solar_Desalination_Plant.jpg",
    imageAlt: "Photo d’inspiration : des panneaux solaires alimentent une petite usine de dessalement au bord de l’océan, en Afrique du Sud.",
    imageCredit: "edp (CC0, domaine public)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Witsand_Solar_Desalination_Plant.jpg",
    imageKind: "inspiration",
    imageNote: "une usine de dessalement alimentée par le soleil à Witsand, en Afrique du Sud"
  },

  /* ---------- SALLE 04 — TRANSPORT ET MOBILITÉ ---------- */
  {
    id: "solar-impulse",
    room: "transport",
    year: 2016,
    type: "historique",
    title: "Le tour du monde en avion solaire",
    summary:
      "Solar Impulse 2, piloté par Bertrand Piccard et André Borschberg, achève le premier tour du monde en avion solaire, sans une goutte de carburant.",
    problem:
      "L’aviation dépend presque entièrement du kérosène, une énergie fossile.",
    howItWorks:
      "Plus de 17 000 cellules solaires couvrent les ailes. Elles alimentent quatre moteurs électriques et rechargent des batteries pour voler la nuit.",
    impact:
      "Une démonstration mondiale de ce que permettent les énergies propres et l’efficacité énergétique.",
    whyInMuseum:
      "Ce que l’on jugeait impossible est devenu un exploit réalisé.",
    source: "Solar Impulse Foundation, arrivée à Abou Dhabi le 26 juillet 2016.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Solar_Impulse_2_Oahu_Hawaii_April_2016.jpg/960px-Solar_Impulse_2_Oahu_Hawaii_April_2016.jpg",
    imageAlt: "L’avion Solar Impulse 2 dans son hangar à Hawaï, en avril 2016, pendant une escale de son tour du monde.",
    imageCredit: "Anthony Quintano (CC BY 2.0)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Solar_Impulse_2_Oahu_Hawaii_April_2016.jpg"
  },
  {
    id: "train-hydrogene",
    room: "transport",
    year: 2018,
    type: "historique",
    title: "Le premier train à hydrogène en service",
    summary:
      "Deux trains Coradia iLint, conçus par Alstom, transportent leurs premiers passagers en Basse-Saxe, en Allemagne.",
    problem:
      "De nombreuses lignes ferroviaires ne sont pas électrifiées et utilisent encore des trains diesel.",
    howItWorks:
      "Une pile à combustible combine l’hydrogène et l’oxygène de l’air pour produire de l’électricité. Le train ne rejette que de la vapeur d’eau.",
    impact:
      "Une alternative au diesel sans travaux d’électrification. Son bilan climatique dépend de la façon dont l’hydrogène est produit.",
    whyInMuseum:
      "Le train régional devient silencieux et sans émission locale.",
    source: "Alstom, mise en service commerciale en septembre 2018.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Alstom_Coradia_iLint_554_009_Wasserstoffzug_der_EVB.jpg/960px-Alstom_Coradia_iLint_554_009_Wasserstoffzug_der_EVB.jpg",
    imageAlt: "Un train à hydrogène Coradia iLint, bleu et blanc, à quai à Bremerhaven, en Allemagne.",
    imageCredit: "Olga Ernst (CC BY-SA 4.0)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Alstom_Coradia_iLint_554_009_Wasserstoffzug_der_EVB.jpg"
  },
  {
    id: "transport-demande",
    room: "transport",
    year: 2036,
    type: "projection",
    title: "Le transport public autonome à la demande",
    summary:
      "Des navettes électriques autonomes complètent trains et métros : on réserve un trajet, la navette vient vous chercher.",
    problem:
      "Hors des grandes villes, beaucoup de personnes dépendent de la voiture, ce qui coûte cher et isole celles qui ne peuvent pas conduire.",
    howItWorks:
      "Un logiciel regroupe les demandes en temps réel et calcule les itinéraires. Toutes les navettes sont accessibles en fauteuil roulant.",
    impact:
      "Moins de voitures, des rues libérées et une vraie mobilité pour les personnes âgées ou en situation de handicap.",
    whyInMuseum:
      "Se déplacer devient un service accessible à tous, et non un privilège.",
    inspiration: "Essais actuels de navettes autonomes et de transport à la demande en zone rurale.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/CarPostal_SmartShuttle_in_Sion.jpg/960px-CarPostal_SmartShuttle_in_Sion.jpg",
    imageAlt: "Photo d’inspiration : une petite navette électrique autonome circule dans une rue de Sion, en Suisse.",
    imageCredit: "Gymate (CC0, domaine public)",
    imageSource: "https://commons.wikimedia.org/wiki/File:CarPostal_SmartShuttle_in_Sion.jpg",
    imageKind: "inspiration",
    imageNote: "une navette autonome testée dans les rues de Sion, en Suisse"
  },

  /* ---------- SALLE 05 — SOCIÉTÉ ET HUMANITÉ ---------- */
  {
    id: "convention-handicap",
    room: "societe",
    year: 2006,
    type: "historique",
    title: "La Convention relative aux droits des personnes handicapées",
    summary:
      "Le 13 décembre 2006, l’Assemblée générale des Nations unies adopte un traité qui garantit les droits des personnes en situation de handicap.",
    problem:
      "Plus d’un milliard de personnes vivent avec un handicap et rencontrent des obstacles pour étudier, travailler ou se déplacer.",
    howItWorks:
      "Les États qui la ratifient s’engagent à garantir l’accessibilité, l’égalité et la pleine participation de chacun à la société.",
    impact:
      "Elle a inspiré de nombreuses lois sur l’accessibilité des bâtiments, des transports et du numérique.",
    whyInMuseum:
      "Notre musée se veut accessible à toutes et à tous : cette convention en est l’esprit.",
    source: "Nations unies, convention adoptée le 13 décembre 2006.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/United_Nations_General_Assembly_Hall_%283%29.jpg/960px-United_Nations_General_Assembly_Hall_%283%29.jpg",
    imageAlt: "Photo d’illustration : la grande salle de l’Assemblée générale des Nations unies à New York, avec son emblème doré.",
    imageCredit: "Basil D Soufi (CC BY-SA 3.0)",
    imageSource: "https://commons.wikimedia.org/wiki/File:United_Nations_General_Assembly_Hall_(3).jpg",
    imageKind: "illustration",
    imageNote: "la salle de l’Assemblée générale des Nations unies, où la convention a été adoptée"
  },
  {
    id: "boson-higgs",
    room: "societe",
    year: 2012,
    type: "historique",
    title: "La découverte du boson de Higgs",
    summary:
      "Le 4 juillet 2012, le CERN annonce la découverte d’une particule prédite près de cinquante ans plus tôt : le boson de Higgs.",
    problem:
      "La théorie expliquait comment les particules acquièrent une masse, mais la preuve expérimentale manquait.",
    howItWorks:
      "Le Grand collisionneur de hadrons, un anneau de 27 km sous la frontière franco-suisse, provoque des collisions de protons pour observer les particules produites.",
    impact:
      "Une confirmation majeure du modèle standard de la physique et de nombreuses avancées techniques, des aimants au calcul partagé.",
    whyInMuseum:
      "Des milliers de scientifiques de plus de cent pays ont travaillé ensemble : la science comme œuvre collective.",
    source: "CERN, expériences ATLAS et CMS, 4 juillet 2012. Prix Nobel de physique 2013.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/CERN_LHC_CMS_11.jpg/960px-CERN_LHC_CMS_11.jpg",
    imageAlt: "Le détecteur CMS du CERN : une immense machine circulaire faite de câbles, d’aimants et de capteurs, installée sous terre.",
    imageCredit: "SimonWaldherr (CC BY-SA 4.0)",
    imageSource: "https://commons.wikimedia.org/wiki/File:CERN_LHC_CMS_11.jpg"
  },
  {
    id: "interprete-universel",
    room: "societe",
    year: 2040,
    type: "projection",
    title: "L’interprète universel",
    summary:
      "Des lunettes et des écouteurs traduisent instantanément les langues parlées et les langues des signes, avec des sous-titres pour les personnes sourdes.",
    problem:
      "Plus de 7 000 langues sont parlées dans le monde. La barrière de la langue limite l’accès à l’école, aux soins et aux droits.",
    howItWorks:
      "Des modèles d’IA reconnaissent la parole et les gestes, puis restituent le sens dans la langue choisie, en tenant compte du contexte.",
    impact:
      "Une école, un hôpital ou un tribunal deviennent compréhensibles par toutes et tous.",
    whyInMuseum:
      "Elle protège la diversité des langues au lieu de l’effacer : chacun peut parler la sienne.",
    inspiration: "Progrès actuels de la traduction automatique et de la reconnaissance de la langue des signes.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Interpreting_booth_European_Parliament_Brussels_04.jpg/960px-Interpreting_booth_European_Parliament_Brussels_04.jpg",
    imageAlt: "Photo d’inspiration : un panneau lumineux indique les canaux de langues (néerlandais, italien, français, anglais, allemand) d’une cabine d’interprètes.",
    imageCredit: "FrDr (CC BY-SA 4.0)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Interpreting_booth_European_Parliament_Brussels_04.jpg",
    imageKind: "inspiration",
    imageNote: "les canaux de langues d’une cabine d’interprètes du Parlement européen"
  },
  /* ---------- EXPOSITION TEMPORAIRE — LA COLLECTION INSOLITE ---------- */
  {
    id: "philae-comete",
    room: "insolite",
    year: 2014,
    type: "historique",
    title: "Un robot posé sur une comète",
    summary:
      "Après dix ans de voyage à bord de la sonde Rosetta, le petit robot Philae se pose sur le noyau de la comète 67P, à plus de 500 millions de kilomètres de la Terre.",
    problem:
      "Les comètes conservent des matériaux datant de la naissance du Système solaire, mais personne n’avait jamais pu les analyser sur place.",
    howItWorks:
      "Rosetta a rejoint la comète en utilisant l’attraction de la Terre et de Mars pour prendre de la vitesse, puis a largué Philae vers la surface.",
    impact:
      "Philae a rebondi avant de s’immobiliser, mais il a envoyé ses premières mesures. Rosetta a étudié la comète pendant deux ans.",
    whyInMuseum:
      "Viser un objet de quatre kilomètres, en mouvement, si loin de chez nous : une précision presque incroyable.",
    source: "Agence spatiale européenne (ESA), mission Rosetta, atterrissage le 12 novembre 2014.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Comet_67P_on_19_September_2014_NavCam_mosaic.jpg/960px-Comet_67P_on_19_September_2014_NavCam_mosaic.jpg",
    imageAlt: "Le noyau sombre et rocheux de la comète 67P, photographié par la sonde Rosetta en septembre 2014, entouré de jets de poussière.",
    imageCredit: "ESA/Rosetta/NAVCAM (CC BY-SA 3.0 IGO)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Comet_67P_on_19_September_2014_NavCam_mosaic.jpg"
  },
  {
    id: "bacterie-plastique",
    room: "insolite",
    year: 2016,
    type: "historique",
    title: "La bactérie qui mange du plastique",
    summary:
      "Des chercheurs japonais décrivent une bactérie capable de se nourrir du PET, le plastique des bouteilles.",
    problem:
      "Le PET met des siècles à se dégrader dans la nature, et une grande partie n’est jamais recyclée.",
    howItWorks:
      "La bactérie produit des enzymes qui découpent le plastique en petites molécules qu’elle utilise comme nourriture.",
    impact:
      "Elle a inspiré des enzymes améliorées pour recycler le plastique, développées notamment en France.",
    whyInMuseum:
      "Elle a été découverte près d’une usine de recyclage : la nature s’était déjà mise au travail.",
    source: "Yoshida et al., revue Science, mars 2016.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/PETase_5XH3_with_HEMT-cartoon.png/960px-PETase_5XH3_with_HEMT-cartoon.png",
    imageAlt: "Structure 3D de la PETase, l’enzyme de la bactérie Ideonella sakaiensis qui découpe le plastique PET, représentée en rubans colorés.",
    imageCredit: "Keministi (CC0, domaine public)",
    imageSource: "https://commons.wikimedia.org/wiki/File:PETase_5XH3_with_HEMT-cartoon.png"
  },
  {
    id: "image-trou-noir",
    room: "insolite",
    year: 2019,
    type: "historique",
    title: "La première image d’un trou noir",
    summary:
      "Un réseau de radiotélescopes répartis sur plusieurs continents dévoile la silhouette du trou noir géant de la galaxie M87.",
    problem:
      "Un trou noir ne laisse pas échapper la lumière : on pensait impossible de le « voir » directement.",
    howItWorks:
      "Des télescopes du monde entier observent ensemble, au même moment, comme un seul télescope grand comme la Terre. Des algorithmes reconstituent ensuite l’image.",
    impact:
      "Une confirmation spectaculaire de la théorie de la relativité générale d’Einstein.",
    whyInMuseum:
      "Pour photographier l’invisible, il a fallu transformer la planète entière en instrument.",
    source: "Collaboration Event Horizon Telescope, résultats publiés le 10 avril 2019.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Black_hole_-_Messier_87_crop_max_res.jpg/960px-Black_hole_-_Messier_87_crop_max_res.jpg",
    imageAlt: "Un anneau de lumière orange autour d’une ombre noire : la première image d’un trou noir, au cœur de la galaxie M87.",
    imageCredit: "Event Horizon Telescope, ESO (CC BY 4.0)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Black_hole_-_Messier_87_crop_max_res.jpg"
  },
  {
    id: "helicoptere-mars",
    room: "insolite",
    year: 2021,
    type: "historique",
    title: "Le premier vol sur une autre planète",
    summary:
      "Ingenuity, un hélicoptère de moins de deux kilogrammes, réussit le premier vol motorisé et contrôlé sur Mars.",
    problem:
      "L’air de Mars est environ cent fois moins dense que celui de la Terre : voler y semblait presque impossible.",
    howItWorks:
      "Ses pales très légères tournent extrêmement vite pour trouver assez d’appui dans cette atmosphère très fine. Il vole seul, car un signal radio met plusieurs minutes à venir de la Terre.",
    impact:
      "Prévu pour cinq vols, il en a finalement réalisé plus de soixante-dix, ouvrant la voie à l’exploration aérienne d’autres planètes.",
    whyInMuseum:
      "Un siècle après les frères Wright, l’humanité a recommencé à apprendre à voler, ailleurs.",
    source: "NASA / JPL, premier vol le 19 avril 2021.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Mastcam-Z_Gives_Ingenuity_a_Close-up.jpg/960px-Mastcam-Z_Gives_Ingenuity_a_Close-up.jpg",
    imageAlt: "Le petit hélicoptère Ingenuity posé sur le sol rouge de Mars, photographié par le robot Perseverance en avril 2021.",
    imageCredit: "NASA/JPL-Caltech/ASU/MSSS (domaine public)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Mastcam-Z_Gives_Ingenuity_a_Close-up.jpg"
  },
  {
    id: "dart-asteroide",
    room: "insolite",
    year: 2022,
    type: "historique",
    title: "Dévier un astéroïde",
    summary:
      "La sonde DART percute volontairement le petit astéroïde Dimorphos et modifie sa trajectoire : une première pour l’humanité.",
    problem:
      "Un astéroïde sur une trajectoire dangereuse pourrait un jour menacer la Terre.",
    howItWorks:
      "La sonde, guidée de façon autonome dans les dernières minutes, a frappé l’astéroïde à environ 6 km/s pour le pousser légèrement.",
    impact:
      "L’orbite de Dimorphos autour de son grand voisin a été raccourcie d’environ 32 minutes. Dimorphos ne menaçait pas la Terre : c’était un test.",
    whyInMuseum:
      "Pour la première fois, une espèce vivante a montré qu’elle pouvait modifier le mouvement d’un corps céleste pour se protéger.",
    source: "NASA, impact le 26 septembre 2022.",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Last_image_showing_all_of_Dimorphos_by_DART.png/960px-Last_image_showing_all_of_Dimorphos_by_DART.png",
    imageAlt: "L’astéroïde Dimorphos, un amas gris de rochers, photographié par la sonde DART onze secondes avant l’impact.",
    imageCredit: "NASA/Johns Hopkins APL (domaine public)",
    imageSource: "https://commons.wikimedia.org/wiki/File:Last_image_showing_all_of_Dimorphos_by_DART.png"
  }
];
