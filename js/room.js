/* =========================================================
   MUSEUM 2046 — room.js
   Code used only by room.html.
   The room to show comes from the address:
     room.html?id=sante                   -> shows the Santé room
     room.html?id=sante&expo=vaccins-arn  -> also opens that exhibit
     room.html?id=insolite                -> the temporary exhibition
   ========================================================= */

function getRoomIdFromAddress() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id") || "sante"; // the first room by default
}

/* "3 œuvres exposées : 2 réalisations historiques et 1 projection fictive." */
function describeRoomContent(exhibits) {
  const historical = exhibits.filter(function (e) { return e.type === "historique"; }).length;
  const projections = exhibits.length - historical;
  let text = exhibits.length + " œuvres exposées : " + historical + (historical > 1 ? " réalisations historiques" : " réalisation historique");
  if (projections > 0) {
    text += " et " + projections + (projections > 1 ? " projections fictives" : " projection fictive");
  }
  return text + ".";
}

/* ---------- Room introduction ---------- */
function renderRoomHero(room) {
  const hero = document.querySelector("[data-room-hero]");
  const exhibits = getExhibitsOfRoom(room.id);

  /* Small museum plan: 01 02 03 04 05 + the temporary exhibition */
  const plan = ROOMS.map(function (other) {
    const current = other.id === room.id ? ' aria-current="page"' : "";
    const isTemporary = other.kind === "temporaire";
    const visibleText = isTemporary ? "Insolite" : other.number;
    const hiddenText = isTemporary ? LABELS.temporaryExhibition + " : " : "Salle ";
    return `<a href="room.html?id=${other.id}" style="--plan-color: ${other.color}"${current}>
      <span class="visually-hidden">${hiddenText}</span>${visibleText}<span class="visually-hidden">${isTemporary ? "" : " : " + escapeHTML(other.title)}</span>
    </a>`;
  }).join("");

  document.title = room.title + " — MUSEUM 2046";
  document.body.style.setProperty("--room-color", room.color);

  hero.innerHTML = `
    <div class="container">
      <nav class="breadcrumb" aria-label="Fil d’Ariane">
        <ol role="list">
          <li><a href="index.html">Accueil</a></li>
          <li><a href="index.html#salles">Le plan du musée</a></li>
          <li aria-current="page">${getRoomName(room)}</li>
        </ol>
      </nav>
      <div class="room-hero__layout">
        <div>
          <p class="room-hero__number">${getRoomName(room)}</p>
          <h1 class="room-hero__title" id="room-title">${escapeHTML(room.title)}</h1>
          <p class="room-hero__tagline">${escapeHTML(room.tagline)}</p>
          <p class="room-hero__intro">${escapeHTML(room.intro)}</p>
          <p class="room-hero__count">${describeRoomContent(exhibits)}</p>
          <nav class="museum-plan" aria-label="Plan du musée">
            <span class="museum-plan__label" aria-hidden="true">Plan du musée</span>
            ${plan}
          </nav>
        </div>
        <div class="room-hero__art artwork">${createRoomArtwork(room)}</div>
      </div>
    </div>`;
}

/* ---------- Exhibit cards ---------- */
function renderExhibits(room) {
  const list = document.querySelector("[data-exhibits]");
  const exhibits = getExhibitsOfRoom(room.id);

  if (!exhibits.length) {
    list.innerHTML = `<li><p class="error-message">Cette salle est en cours d’installation : ses œuvres arrivent bientôt.</p></li>`;
    return;
  }

  list.innerHTML = exhibits.map(function (exhibit) {
    return createExhibitCard(exhibit);
  }).join("");
  refreshFavorites();
}

/* ---------- Previous / next room ---------- */
function createRoomNavLink(room, direction) {
  const label = direction === "prev" ? "Salle précédente" : "Salle suivante";
  return `
    <a class="room-nav__link room-nav__link--${direction}" href="room.html?id=${room.id}" style="--link-color: ${room.color}">
      <span class="room-nav__direction">${label}</span>
      <span class="room-nav__name"><span>${room.number}</span> ${escapeHTML(room.title)}</span>
    </a>`;
}

function renderRoomNavigation(room) {
  const nav = document.querySelector("[data-room-nav]");
  const rooms = getPermanentRooms();

  /* The temporary exhibition is outside the circuit of the five rooms */
  if (room.kind === "temporaire") {
    nav.innerHTML = `
      <a class="room-nav__link room-nav__link--prev" href="index.html#salles" style="--link-color: var(--color-gold)">
        <span class="room-nav__direction">Retour</span>
        <span class="room-nav__name">Le plan du musée</span>
      </a>
      <a class="room-nav__link room-nav__link--next" href="visite.html?visite=${room.id}" style="--link-color: ${room.color}">
        <span class="room-nav__direction">Visite guidée</span>
        <span class="room-nav__name">Suivre la visite insolite</span>
      </a>`;
    return;
  }

  const index = rooms.indexOf(room);
  const previous = rooms[(index - 1 + rooms.length) % rooms.length];
  const next = rooms[(index + 1) % rooms.length];
  nav.innerHTML = createRoomNavLink(previous, "prev") + createRoomNavLink(next, "next");
}

/* ---------- When the room does not exist ---------- */
function renderMissingRoom(message) {
  const hero = document.querySelector("[data-room-hero]");
  const section = document.querySelector("[data-exhibits-section]");
  const nav = document.querySelector("[data-room-nav]");
  document.title = "Salle introuvable — MUSEUM 2046";
  if (section) section.hidden = true;
  if (nav) nav.hidden = true;
  hero.innerHTML = `
    <div class="container room-missing">
      <h1 class="room-hero__title" id="room-title">Salle introuvable</h1>
      <p>${escapeHTML(message)}</p>
      <a class="btn btn--primary" href="index.html#salles">Voir le plan du musée</a>
    </div>`;
}

/* ---------- Start ---------- */
document.addEventListener("DOMContentLoaded", function () {
  if (!isDataLoaded()) {
    renderMissingRoom(LABELS.dataMissing);
    return;
  }

  const room = findRoom(getRoomIdFromAddress());
  if (!room) {
    renderMissingRoom("Cette salle n’existe pas, ou son adresse est incorrecte. Toutes les salles du musée sont sur le plan.");
    return;
  }

  renderRoomHero(room);
  renderExhibits(room);
  renderRoomNavigation(room);

  /* Open an exhibit directly if the address asks for it (&expo=...) */
  const exhibitId = new URLSearchParams(window.location.search).get("expo");
  if (exhibitId) {
    if (findExhibit(exhibitId)) {
      const button = document.querySelector(`[data-open-fiche="${CSS.escape(exhibitId)}"]`);
      openFiche(exhibitId, button);
    } else {
      console.warn(LABELS.exhibitNotFound, exhibitId);
    }
  }
});
