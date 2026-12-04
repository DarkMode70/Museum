/* =========================================================
   MUSEUM 2046 — Les salles du musée
   ---------------------------------------------------------
   Each object below is one exhibition room.
   - id      : short name used in the URL (room.html?id=sante)
   - number  : room number shown on the museum plan
   - color   : the room's accent colour (used in visuals and markers)
   - motif   : which generated artwork the room uses (see js/visuals.js)
   - kind    : "permanente" (the five rooms) or "temporaire"
               (a temporary exhibition, shown separately on the homepage)
   - cover   : the photo of the room (image, alt, credit, source).
               Without it, the generated artwork is shown.
   To add a room: copy one object, change the values, keep the commas.
   ========================================================= */

const ROOMS = [
  {
    id: "sante",
    kind: "permanente",
    number: "01",
    title: "Santé et médecine",
    tagline: "Soigner mieux, plus tôt, et chacun selon son corps.",
    intro:
      "Des cellules reprogrammées aux vaccins conçus en quelques mois, cette salle raconte comment la médecine apprend à comprendre chaque patient. Elle se termine par une projection : soigner une personne avant même d’essayer un traitement sur elle.",
    color: "#5CD6C9",
    motif: "helix",
    cover: {
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Moderna_COVID-19_vaccine.jpg/960px-Moderna_COVID-19_vaccine.jpg",
      alt: "Flacons de vaccin à ARN messager contre la COVID-19.",
      credit: "Anna Nolte, U.S. Air Force (domaine public)",
      source: "https://commons.wikimedia.org/wiki/File:Moderna_COVID-19_vaccine.jpg"
    }
  },
  {
    id: "technologie",
    kind: "permanente",
    number: "02",
    title: "Technologie et intelligence artificielle",
    tagline: "Des machines qui aident l’humain à comprendre et à agir.",
    intro:
      "Ici, l’intelligence artificielle n’est pas une menace de science-fiction : elle décode des protéines et redonne la marche à un homme paralysé. La salle imagine aussi le jour où le calcul quantique devient vraiment utile.",
    color: "#A796FF",
    motif: "network",
    cover: {
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/IBM_Q_system_%28Fraunhofer_2%29.jpg/960px-IBM_Q_system_%28Fraunhofer_2%29.jpg",
      alt: "Un ordinateur quantique dans un cube de verre noir et lumineux.",
      credit: "IBM Research (CC BY 2.0)",
      source: "https://commons.wikimedia.org/wiki/File:IBM_Q_system_(Fraunhofer_2).jpg"
    }
  },
  {
    id: "environnement",
    kind: "permanente",
    number: "03",
    title: "Environnement et développement durable",
    tagline: "Protéger la planète, ensemble et à grande échelle.",
    intro:
      "Le climat et l’océan ne connaissent pas de frontières. Cette salle présente les accords qui ont uni les pays, puis une projection où le soleil transforme l’eau de mer en eau potable.",
    color: "#7FD69B",
    motif: "contours",
    cover: {
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Middelgrunden_offshore_wind_farm_03.jpg/960px-Middelgrunden_offshore_wind_farm_03.jpg",
      alt: "Des éoliennes plantées en mer, au large de Copenhague, sous un ciel bleu.",
      credit: "Kritzolina (CC BY-SA 4.0)",
      source: "https://commons.wikimedia.org/wiki/File:Middelgrunden_offshore_wind_farm_03.jpg"
    }
  },
  {
    id: "transport",
    kind: "permanente",
    number: "04",
    title: "Transport et mobilité",
    tagline: "Se déplacer sans abîmer le monde que l’on traverse.",
    intro:
      "Un avion qui fait le tour du monde sans carburant, un train qui ne rejette que de la vapeur d’eau : la mobilité propre est déjà en marche. La projection imagine des transports publics qui viennent à vous.",
    color: "#F0A45D",
    motif: "trajectories",
    cover: {
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Alstom_Coradia_iLint_554_009_Wasserstoffzug_der_EVB.jpg/960px-Alstom_Coradia_iLint_554_009_Wasserstoffzug_der_EVB.jpg",
      alt: "Un train à hydrogène bleu et blanc à quai.",
      credit: "Olga Ernst (CC BY-SA 4.0)",
      source: "https://commons.wikimedia.org/wiki/File:Alstom_Coradia_iLint_554_009_Wasserstoffzug_der_EVB.jpg"
    }
  },
  {
    id: "societe",
    kind: "permanente",
    number: "05",
    title: "Société et humanité",
    tagline: "Ce que nous accomplissons lorsque nous coopérons.",
    intro:
      "Des droits garantis pour les personnes en situation de handicap, des milliers de scientifiques unis autour d’une seule découverte : cette salle célèbre la coopération. Elle imagine enfin un monde où la langue n’est plus une barrière.",
    color: "#EF8FAE",
    motif: "constellation",
    cover: {
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/United_Nations_General_Assembly_Hall_%283%29.jpg/960px-United_Nations_General_Assembly_Hall_%283%29.jpg",
      alt: "La grande salle de l’Assemblée générale des Nations unies, remplie de délégués.",
      credit: "Basil D Soufi (CC BY-SA 3.0)",
      source: "https://commons.wikimedia.org/wiki/File:United_Nations_General_Assembly_Hall_(3).jpg"
    }
  },
  {
    id: "insolite",
    kind: "temporaire",
    number: "T",
    title: "La Collection insolite",
    tagline: "Des réussites surprenantes, parfois méconnues, et toutes réelles.",
    intro:
      "Un robot posé sur une comète, une bactérie qui mange du plastique, un hélicoptère sur Mars : ces exploits ont l’air de science-fiction, et pourtant ils sont tous réels. Cette exposition temporaire rassemble les réussites qui nous ont le plus étonnés.",
    color: "#7CC8F2",
    motif: "orbits",
    cover: {
      image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4f/Black_hole_-_Messier_87_crop_max_res.jpg/960px-Black_hole_-_Messier_87_crop_max_res.jpg",
      alt: "Un anneau de lumière orange autour d’une ombre noire : le trou noir de la galaxie M87.",
      credit: "Event Horizon Telescope, ESO (CC BY 4.0)",
      source: "https://commons.wikimedia.org/wiki/File:Black_hole_-_Messier_87_crop_max_res.jpg"
    }
  }
];
