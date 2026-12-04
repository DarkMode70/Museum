/* =========================================================
   MUSEUM 2046 — visite.js
   The guided tour (visite.html), in three views:
   1. "choice"  -> the visitor chooses a tour (data/tours.js)
   2. "tour"    -> one exhibit at a time, with progress
   3. "end"     -> un message aux générations futures
   The progress is saved in localStorage, so the visitor can
   come back later and continue.
   ========================================================= */

const VISIT_KEY = "museum2046-visite";

/* The current state of the visit */
const visit = {
  tour: null,   // the tour object from TOURS
  stops: [],    // the exhibits of this tour, in order
  index: 0      // which exhibit we are looking at (0 = the first)
};

/* Turns a tour from data/tours.js into a list of exhibits */
function getTourStops(tour) {
  let ids = tour.stops;
  if (ids === "all") {
    ids = [];
    getPermanentRooms().forEach(function (room) {
      getExhibitsOfRoom(room.id).forEach(function (exhibit) {
        ids.push(exhibit.id);
      });
    });
  }
  /* Ignore ids that do not exist (protects against typos) */
  return ids.map(findExhibit).filter(Boolean);
}

function findTour(tourId) {
  return TOURS.find(function (tour) { return tour.id === tourId; }) || null;
}

function saveProgress() {
  writeStorage(VISIT_KEY, { tourId: visit.tour.id, index: visit.index });
}

function clearProgress() {
  try {
    localStorage.removeItem(VISIT_KEY);
  } catch (error) {
    console.warn(error);
  }
}

function getVisitContainer() {
  return document.querySelector("[data-visit]");
}

function showIntroHero(visible) {
  document.querySelector("[data-intro-hero]").hidden = !visible;
}

function focusElement(selector) {
  const element = document.querySelector(selector);
  if (element) element.focus();
  window.scrollTo({ top: 0, behavior: "auto" });
}

/* ---------- View 1: choose a tour ---------- */
function renderChoice() {
  showIntroHero(true);
  visit.tour = null;

  const saved = readStorage(VISIT_KEY, null);
  const savedTour = saved ? findTour(saved.tourId) : null;
  let resume = "";
  if (savedTour) {
    const total = getTourStops(savedTour).length;
    const position = Math.min(saved.index, total - 1) + 1;
    resume = `
      <div class="resume">
        <div>
          <h2 class="resume__title">Votre visite vous attend</h2>
          <p>Vous étiez à l’œuvre ${position} sur ${total} de « ${escapeHTML(savedTour.title)} ».</p>
        </div>
        <div class="resume__actions">
          <button type="button" class="btn btn--primary" data-resume>Reprendre la visite</button>
          <button type="button" class="btn btn--ghost" data-start="${savedTour.id}">Recommencer depuis le début</button>
        </div>
      </div>`;
  }

  const cards = TOURS.map(function (tour) {
    const stops = getTourStops(tour);
    if (!stops.length) return "";
    return `
      <li class="tour-card" style="--room-color: ${findRoom(stops[0].room).color}">
        <div class="tour-card__art artwork">${createArtwork(stops[0])}</div>
        <div class="tour-card__body">
          <h3 class="tour-card__title">${escapeHTML(tour.title)}</h3>
          <p class="tour-card__meta">${stops.length} œuvres, ${escapeHTML(tour.duration.toLowerCase())}</p>
          <p class="tour-card__text">${escapeHTML(tour.description)}</p>
          <button type="button" class="btn btn--primary tour-card__button" data-start="${tour.id}">
            Commencer<span class="visually-hidden"> ${escapeHTML(tour.title.toLowerCase())}</span>
          </button>
        </div>
      </li>`;
  }).join("");

  getVisitContainer().innerHTML = `
    <section class="section" aria-labelledby="tours-title">
      <div class="container">
        ${resume}
        <h2 class="section-title" id="tours-title" tabindex="-1">Choisissez votre visite</h2>
        <ul class="tours" role="list">${cards}</ul>
      </div>
    </section>`;
}

/* ---------- View 2: the tour ---------- */
function startTour(tourId, startIndex) {
  const tour = findTour(tourId);
  if (!tour) {
    renderChoice();
    return;
  }
  visit.tour = tour;
  visit.stops = getTourStops(tour);
  visit.index = Math.max(0, Math.min(startIndex || 0, visit.stops.length - 1));
  showIntroHero(false);
  renderStop();
}

function renderStop() {
  const exhibit = visit.stops[visit.index];
  const room = findRoom(exhibit.room);
  const previous = visit.stops[visit.index - 1];
  const total = visit.stops.length;
  const isFirst = visit.index === 0;
  const isLast = visit.index === total - 1;
  const progress = Math.round(((visit.index + 1) / total) * 100);

  /* When we arrive in a new room, the guide tells us */
  const enteringRoom = !previous || previous.room !== exhibit.room;
  const roomBanner = enteringRoom
    ? `<p class="tour__room" style="--room-color: ${room.color}">Vous entrez dans ${room.kind === "temporaire" ? "l’exposition temporaire" : "la salle " + room.number} : <strong>${escapeHTML(room.title)}</strong></p>`
    : "";

  getVisitContainer().innerHTML = `
    <section class="tour" style="--room-color: ${room.color}" aria-labelledby="tour-title">
      <div class="container">
        <div class="tour__head">
          <h1 class="tour__name" id="tour-title">${escapeHTML(visit.tour.title)}</h1>
          <button type="button" class="btn btn--ghost tour__quit" data-quit>Quitter la visite</button>
        </div>
        <p class="tour__count">Œuvre ${visit.index + 1} sur ${total}</p>
        <div class="tour__bar" aria-hidden="true"><span style="width: ${progress}%"></span></div>

        ${roomBanner}

        <article class="tour__stop">
          <div class="tour__art artwork">${createArtwork(exhibit)}</div>
          <div class="tour__text">
            <div class="tour__labels">
              ${createTypeLabel(exhibit)}
              ${createRoomLabel(room)}
            </div>
            <p class="tour__year">${exhibit.year}</p>
            <h2 class="tour__title" id="stop-title" tabindex="-1">${escapeHTML(exhibit.title)}</h2>
            <p class="tour__summary">${escapeHTML(exhibit.summary)}</p>
            <div class="tour__guide">
              <p class="tour__guide-label">Le mot du guide</p>
              <p>${escapeHTML(exhibit.whyInMuseum)}</p>
            </div>
            <div class="tour__actions">
              <button type="button" class="btn btn--ghost" data-open-fiche="${exhibit.id}">Lire la fiche complète</button>
              ${createFavoriteButton(exhibit, "text")}
            </div>
          </div>
        </article>

        <nav class="tour__nav" aria-label="Navigation dans la visite">
          <button type="button" class="btn btn--ghost" data-step="-1"${isFirst ? " disabled" : ""}>Œuvre précédente</button>
          <button type="button" class="btn btn--primary" data-step="1">${isLast ? "Terminer la visite" : "Œuvre suivante"}</button>
        </nav>
        <p class="tour__hint">Astuce : les flèches gauche et droite du clavier permettent aussi d’avancer.</p>
      </div>
    </section>`;

  refreshFavorites();
  saveProgress();
}

function goToStep(direction) {
  const next = visit.index + direction;
  if (next < 0) return;
  if (next >= visit.stops.length) {
    renderEnd();
    return;
  }
  visit.index = next;
  renderStop();
  focusElement("#stop-title");
}

/* ---------- View 3: un message aux générations futures ---------- */
function renderEnd() {
  const historical = visit.stops.filter(function (e) { return e.type === "historique"; }).length;
  const projections = visit.stops.length - historical;
  const favorites = getFavorites().length;
  clearProgress();
  showIntroHero(false);

  let summary = `Vous avez découvert ${visit.stops.length} œuvres : ${historical} ${historical > 1 ? "réalisations historiques" : "réalisation historique"}`;
  summary += projections ? ` et ${projections} ${projections > 1 ? "projections fictives" : "projection fictive"}.` : ".";
  if (favorites) summary += ` ${favorites} ${favorites > 1 ? "œuvres vous attendent" : "œuvre vous attend"} dans vos favoris.`;

  getVisitContainer().innerHTML = `
    <section class="tour-end" aria-labelledby="end-title">
      <div class="container tour-end__inner">
        <p class="tour-end__done">Visite terminée : ${escapeHTML(visit.tour.title)}</p>
        <h1 class="tour-end__title" id="end-title" tabindex="-1">Un message aux générations futures</h1>
        <div class="tour-end__letter">
          <p>À vous qui vivrez en 2046,</p>
          <p>Les réussites de ce musée n’étaient pas écrites d’avance. Elles sont nées de questions, d’erreurs, de patience et de coopération. Derrière chaque découverte, il y avait des personnes qui ont refusé de croire que rien ne pouvait changer.</p>
          <p>L’avenir que nous avons aperçu n’existe pas encore. Il dépend de ce que nous choisirons de construire, ensemble, dès aujourd’hui : en apprenant, en partageant, en prenant soin les uns des autres et de la planète.</p>
          <p>La prochaine salle de ce musée est encore vide. Elle vous attend.</p>
          <p class="tour-end__signature">Les visiteurs de 2026</p>
        </div>
        <p class="tour-end__summary">${summary}</p>
        <div class="tour-end__actions">
          <a class="btn btn--primary" href="contribuer.html">Proposer une invention pour 2046</a>
          ${favorites ? `<a class="btn btn--ghost" href="collection.html?vue=favoris">Voir mes favoris</a>` : ""}
          <button type="button" class="btn btn--ghost" data-choose>Choisir une autre visite</button>
        </div>
      </div>
    </section>`;
  focusElement("#end-title");
}

/* ---------- Start ---------- */
document.addEventListener("DOMContentLoaded", function () {
  if (!isDataLoaded() || typeof TOURS === "undefined") {
    showError(getVisitContainer(), LABELS.dataMissing);
    return;
  }

  /* visite.html?visite=insolite starts that tour directly */
  const requested = new URLSearchParams(window.location.search).get("visite");
  if (requested && findTour(requested)) {
    const saved = readStorage(VISIT_KEY, null);
    const resumeIndex = saved && saved.tourId === requested ? saved.index : 0;
    startTour(requested, resumeIndex);
  } else {
    renderChoice();
  }

  /* All buttons of the page, handled in one place */
  document.addEventListener("click", function (event) {
    const target = event.target.closest("[data-start], [data-resume], [data-step], [data-quit], [data-choose]");
    if (!target) return;

    if (target.hasAttribute("data-start")) {
      startTour(target.dataset.start, 0);
      focusElement("#stop-title");
    } else if (target.hasAttribute("data-resume")) {
      const saved = readStorage(VISIT_KEY, null);
      if (saved) startTour(saved.tourId, saved.index);
      focusElement("#stop-title");
    } else if (target.hasAttribute("data-step")) {
      goToStep(Number(target.dataset.step));
    } else if (target.hasAttribute("data-quit") || target.hasAttribute("data-choose")) {
      renderChoice();
      focusElement("#tours-title");
    }
  });

  /* Left and right arrows move through the tour
     (not while typing, and not when the fiche is open) */
  document.addEventListener("keydown", function (event) {
    if (!visit.tour || !document.querySelector(".tour")) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (document.querySelector("dialog[open]")) return;
    if (event.target.closest("input, textarea, select")) return;
    if (event.key === "ArrowRight") goToStep(1);
    if (event.key === "ArrowLeft") goToStep(-1);
  });
});
