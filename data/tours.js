/* =========================================================
   MUSEUM 2046 — Les visites guidées
   ---------------------------------------------------------
   stops: the list of exhibit ids, in the order of the visit.
   Write "all" to visit every exhibit of the five permanent rooms,
   room by room (01 to 05), from the oldest to the most recent.
   ========================================================= */

const TOURS = [
  {
    id: "express",
    title: "La visite express",
    duration: "Environ 5 minutes",
    description:
      "Une œuvre par salle, de la médecine à la société, pour comprendre l’esprit du musée en quelques minutes.",
    stops: ["vaccins-arn", "alphafold", "accord-paris", "solar-impulse", "interprete-universel"]
  },
  {
    id: "complete",
    title: "La grande visite",
    duration: "Environ 15 minutes",
    description:
      "Les cinq salles permanentes, œuvre par œuvre : chaque réalisation historique, puis la projection qui l’accompagne.",
    stops: "all"
  },
  {
    id: "insolite",
    title: "La visite insolite",
    duration: "Environ 5 minutes",
    description:
      "L’exposition temporaire : une comète, une bactérie, un trou noir, un hélicoptère martien et un astéroïde dévié.",
    stops: ["philae-comete", "bacterie-plastique", "image-trou-noir", "helicoptere-mars", "dart-asteroide"]
  }
];
