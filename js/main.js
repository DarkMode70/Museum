/* =========================================================
   MUSEUM 2046 — main.js
   Code shared by EVERY page:
   1. Texts written by JavaScript (all in one place, ready for English)
   2. Small helper functions
   3. Favorites (saved in the browser with localStorage)
   4. Exhibit cards (used by rooms, collection and timeline)
   5. Header: scroll effect, mobile menu, current section
   6. The exhibit modal ("la fiche")
   Load order in each page:
   data files -> layout.js -> visuals.js -> main.js -> page script
   ========================================================= */

/* ---------- 1. Texts shown by JavaScript ----------
   To add English later, create a second object with the same keys. */
const LABELS = {
  historique: "Réalisation historique",
  projection: "Projection fictive",
  room: "Salle",
  temporaryExhibition: "Exposition temporaire",
  close: "Fermer",
  readFiche: "Lire la fiche",
  visitRoom: "Visiter la salle",
  visitExhibition: "Visiter l’exposition",
  problem: "Le problème",
  howItWorks: "Comment ça marche",
  impact: "Son impact sur l’humanité",
  whyInMuseum: "Pourquoi elle est au musée",
  source: "Source",
  inspiration: "Inspirée de",
  photo: "Photo",
  generatedImage: "Illustration générée par le musée : cette œuvre n’a pas de photo.",
  newTab: "(s’ouvre dans un nouvel onglet)",
  projectionNotice:
    "Projection fictive : cette réalisation n’existe pas encore. Nous l’avons imaginée à partir de recherches scientifiques réelles.",
  addFavorite: "Ajouter aux favoris",
  removeFavorite: "Retirer des favoris",
  favoriteAdded: "ajoutée à vos favoris.",
  favoriteRemoved: "retirée de vos favoris.",
  exhibitNotFound: "Cette œuvre est introuvable. Elle a peut-être été déplacée.",
  dataMissing:
    "Le contenu du musée n’a pas pu être chargé. Vérifiez que les fichiers du dossier data/ sont bien présents.",
  closeMenu: "Fermer"
};

/* ---------- 2. Helper functions ---------- */

/* Protects the page when we insert text with innerHTML */
function escapeHTML(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* Returns true if both data files were loaded correctly */
function isDataLoaded() {
  return typeof ROOMS !== "undefined" && typeof EXHIBITIONS !== "undefined";
}

function findRoom(roomId) {
  if (typeof ROOMS === "undefined") return null;
  return ROOMS.find(function (room) {
    return room.id === roomId;
  }) || null;
}

/* The five permanent rooms (without the temporary exhibition) */
function getPermanentRooms() {
  return ROOMS.filter(function (room) {
    return room.kind !== "temporaire";
  });
}

function findExhibit(exhibitId) {
  if (typeof EXHIBITIONS === "undefined") return null;
  return EXHIBITIONS.find(function (exhibit) {
    return exhibit.id === exhibitId;
  }) || null;
}

function sortByYear(exhibits) {
  return exhibits.slice().sort(function (a, b) {
    return a.year - b.year;
  });
}

function getExhibitsOfRoom(roomId) {
  return sortByYear(EXHIBITIONS.filter(function (exhibit) {
    return exhibit.room === roomId;
  }));
}

/* "Salle 02" or "Exposition temporaire" */
function getRoomName(room) {
  return room.kind === "temporaire" ? LABELS.temporaryExhibition : LABELS.room + " " + room.number;
}

/* The small label "Réalisation historique" or "Projection fictive" */
function createTypeLabel(exhibit) {
  const type = exhibit.type === "projection" ? "projection" : "historique";
  return `<span class="type-label type-label--${type}">${LABELS[type]}</span>`;
}

/* "Salle 01 : Santé et médecine", with the room colour */
function createRoomLabel(room) {
  if (!room) return "";
  return `<span class="room-label" style="--room-color: ${room.color}">${getRoomName(room)} : ${escapeHTML(room.title)}</span>`;
}

/* Shows a readable error message inside a container */
function showError(container, message) {
  if (!container) return;
  container.innerHTML = `<p class="error-message" role="alert">${escapeHTML(message)}</p>`;
}

/* Is the visitor asking for less motion in their system settings? */
function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* Removes accents and capitals: "Santé" -> "sante" (useful for search) */
function simplifyText(text) {
  return String(text).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/* Reads and writes localStorage safely (it can be blocked in private mode) */
function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.warn("Lecture impossible dans le navigateur :", error);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn("Enregistrement impossible dans le navigateur :", error);
    return false;
  }
}

/* When a photo cannot load (no internet, moved file...), replace it
   by the generated artwork of the exhibit. "true" = listen to the
   error events of every image of the page. */
function initPhotoFallback() {
  document.addEventListener("error", function (event) {
    const image = event.target;
    if (!image || image.tagName !== "IMG") return;

    if (image.dataset.fallbackFor) {
      const exhibit = findExhibit(image.dataset.fallbackFor);
      /* The "Photo d'inspiration" label no longer applies: remove it */
      const chip = image.nextElementSibling;
      if (chip && chip.classList.contains("photo-chip")) chip.remove();
      if (exhibit) image.outerHTML = createGeneratedArtwork(exhibit);
    }

    if (image.dataset.fallbackRoom) {
      const room = findRoom(image.dataset.fallbackRoom);
      if (room) image.outerHTML = createGeneratedRoomArtwork(room);
    }
  }, true);
}

/* ---------- 3. Favorites ----------
   The ids of the favorite exhibits are saved in the browser,
   so they are still there after a refresh. */
const FAVORITES_KEY = "museum2046-favoris";

function getFavorites() {
  const saved = readStorage(FAVORITES_KEY, []);
  /* Keep only exhibits that still exist */
  return Array.isArray(saved) ? saved.filter(findExhibit) : [];
}

function isFavorite(exhibitId) {
  return getFavorites().includes(exhibitId);
}

function toggleFavorite(exhibitId) {
  const exhibit = findExhibit(exhibitId);
  if (!exhibit) return;
  const favorites = getFavorites();
  const index = favorites.indexOf(exhibitId);
  const added = index === -1;
  if (added) {
    favorites.push(exhibitId);
  } else {
    favorites.splice(index, 1);
  }
  writeStorage(FAVORITES_KEY, favorites);

  announce("« " + exhibit.title + " » " + (added ? LABELS.favoriteAdded : LABELS.favoriteRemoved));
  refreshFavorites();
  /* Lets page scripts react (for example the favorites list) */
  document.dispatchEvent(new CustomEvent("favorites-changed", { detail: { id: exhibitId, added: added } }));
}

/* A favorite button. variant "icon" = small heart on cards,
   variant "text" = button with a visible label */
function createFavoriteButton(exhibit, variant) {
  const type = variant === "icon" ? "icon" : "text";
  return `<button type="button" class="fav-button fav-button--${type}" data-favorite="${exhibit.id}" data-title="${escapeHTML(exhibit.title)}">${HEART_ICON}<span class="fav-button__text"></span></button>`;
}

/* Updates every favorite button and the counter in the header */
function refreshFavorites() {
  const favorites = getFavorites();

  document.querySelectorAll("[data-fav-count]").forEach(function (counter) {
    counter.textContent = favorites.length;
  });

  document.querySelectorAll("[data-favorite]").forEach(function (button) {
    const saved = favorites.includes(button.dataset.favorite);
    const label = saved ? LABELS.removeFavorite : LABELS.addFavorite;
    button.classList.toggle("is-favorite", saved);
    if (button.classList.contains("fav-button--icon")) {
      /* Icon only: the full sentence is given to screen readers */
      const title = button.dataset.title;
      button.setAttribute("aria-label", saved ? `Retirer « ${title} » des favoris` : `Ajouter « ${title} » aux favoris`);
      button.setAttribute("title", label);
    } else {
      button.querySelector(".fav-button__text").textContent = label;
    }
  });
}

function initFavoriteButtons() {
  document.addEventListener("click", function (event) {
    const button = event.target.closest("[data-favorite]");
    if (!button) return;
    event.preventDefault();
    toggleFavorite(button.dataset.favorite);
  });
  refreshFavorites();
}

/* ---------- 4. Exhibit cards ----------
   options.showRoom: also show the room name (useful when exhibits
   from several rooms are mixed, like in the collection) */
function createExhibitCard(exhibit, options) {
  const settings = options || {};
  const room = findRoom(exhibit.room);
  return `
    <li class="exhibit exhibit--${exhibit.type}" style="--room-color: ${room ? room.color : "#4C8DFF"}">
      <div class="exhibit__art artwork">${createArtwork(exhibit)}</div>
      ${createFavoriteButton(exhibit, "icon")}
      <div class="exhibit__body">
        <div class="exhibit__top">
          <p class="exhibit__year">${exhibit.year}</p>
          ${createTypeLabel(exhibit)}
        </div>
        <h3 class="exhibit__title">
          <button type="button" class="exhibit__button" data-open-fiche="${exhibit.id}">${escapeHTML(exhibit.title)}</button>
        </h3>
        ${settings.showRoom ? `<p class="exhibit__room">${createRoomLabel(room)}</p>` : ""}
        <p class="exhibit__summary">${escapeHTML(exhibit.summary)}</p>
        <p class="exhibit__cta" aria-hidden="true">${LABELS.readFiche}</p>
      </div>
    </li>`;
}

/* ---------- 5. Header and navigation ---------- */
function initHeader() {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");
  if (!header) return;

  /* Darker header once the visitor scrolls */
  function updateHeader() {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  if (!toggle || !nav) return;

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    header.classList.toggle("is-menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".menu-toggle__text").textContent = open ? LABELS.closeMenu : "Menu";
    document.body.style.overflow = open ? "hidden" : "";
  }

  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  /* Close the menu after choosing a link */
  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) setMenu(false);
  });

  /* Escape key closes the menu and gives focus back to the button */
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* If the window becomes large again, reset the mobile menu
     (75rem = the breakpoint used in base.css) */
  window.matchMedia("(min-width: 75.0625rem)").addEventListener("change", function (query) {
    if (query.matches) setMenu(false);
  });
}

/* Highlights the nav link of the section currently on screen
   (only for links pointing to "#something" on the same page) */
function initSectionHighlight() {
  const links = Array.from(document.querySelectorAll('.site-nav__link[href^="#"]'));
  if (!links.length || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          if (link.getAttribute("href") === "#" + entry.target.id) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );

  links.forEach(function (link) {
    const section = document.querySelector(link.getAttribute("href"));
    if (section) observer.observe(section);
  });
}

/* ---------- 6. The exhibit modal ("la fiche") ----------
   Uses the native <dialog> element: it keeps the keyboard focus
   inside the modal and closes with the Escape key automatically. */
let ficheDialog = null;
let ficheTrigger = null;

function createFicheDialog() {
  const dialog = document.createElement("dialog");
  dialog.className = "fiche";
  dialog.setAttribute("aria-labelledby", "fiche-title");
  document.body.appendChild(dialog);

  /* Click on the dark background closes the modal */
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  /* Give focus back to the button that opened the modal */
  dialog.addEventListener("close", function () {
    if (ficheTrigger && document.body.contains(ficheTrigger)) {
      ficheTrigger.focus();
    } else {
      /* The button disappeared (for example a removed favorite):
         put the focus on the main content instead */
      const main = document.querySelector("main");
      main.setAttribute("tabindex", "-1");
      main.focus();
    }
    ficheTrigger = null;
  });

  return dialog;
}

function openFiche(exhibitId, trigger) {
  const exhibit = findExhibit(exhibitId);
  if (!exhibit) {
    console.error(LABELS.exhibitNotFound, exhibitId);
    return;
  }
  const room = findRoom(exhibit.room);
  if (!ficheDialog) ficheDialog = createFicheDialog();
  ficheTrigger = trigger || document.activeElement;

  const isProjection = exhibit.type === "projection";
  const sourceBlock = isProjection
    ? `<p class="fiche__notice">${LABELS.projectionNotice}</p>
       <p class="fiche__source"><strong>${LABELS.inspiration} :</strong> ${escapeHTML(exhibit.inspiration || "")}</p>`
    : `<p class="fiche__source"><strong>${LABELS.source} :</strong> ${escapeHTML(exhibit.source || "")}</p>`;

  /* Who took the photo, with a link to its licence */
  const photoKind = PHOTO_KINDS[exhibit.imageKind] && exhibit.imageNote
    ? `<strong>${PHOTO_KINDS[exhibit.imageKind]} :</strong> ${escapeHTML(exhibit.imageNote)}. `
    : "";
  const photoCredit = exhibit.image
    ? `<p class="fiche__credit">${photoKind}${LABELS.photo} : ${escapeHTML(exhibit.imageCredit || "")}${exhibit.imageSource
        ? `, <a href="${escapeHTML(exhibit.imageSource)}" target="_blank" rel="noopener">via Wikimedia Commons<span class="visually-hidden"> ${LABELS.newTab}</span></a>`
        : ""}.</p>`
    : `<p class="fiche__credit">${LABELS.generatedImage}</p>`;

  /* Only show "Visiter la salle" when we are not already in that room */
  const params = new URLSearchParams(window.location.search);
  const isInThisRoom = document.body.dataset.page === "room" && params.get("id") === exhibit.room;
  let roomLink = "";
  if (room && !isInThisRoom) {
    const linkText = room.kind === "temporaire" ? LABELS.visitExhibition : LABELS.visitRoom + " " + room.number;
    roomLink = `<a class="btn btn--ghost" href="room.html?id=${room.id}">${linkText}</a>`;
  }

  /* A photo is shown whole, on a blurred copy of itself */
  const visualClass = exhibit.image ? "fiche__visual artwork artwork--framed" : "fiche__visual artwork";
  const visualStyle = exhibit.image ? ` style="--photo: url('${escapeHTML(exhibit.image)}')"` : "";

  ficheDialog.style.setProperty("--room-color", room ? room.color : "");
  ficheDialog.innerHTML = `
    <div class="fiche__layout">
      <div class="${visualClass}"${visualStyle}>${createArtwork(exhibit)}</div>
      <div class="fiche__content">
        <button type="button" class="fiche__close" data-close-fiche>
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="1.8"/></svg>
          ${LABELS.close}
        </button>
        <div class="fiche__meta">
          ${createTypeLabel(exhibit)}
          ${createRoomLabel(room)}
        </div>
        <p class="fiche__year">${exhibit.year}</p>
        <h2 class="fiche__title" id="fiche-title">${escapeHTML(exhibit.title)}</h2>
        <p class="fiche__summary">${escapeHTML(exhibit.summary)}</p>
        <dl class="fiche__sections">
          <div><dt>${LABELS.problem}</dt><dd>${escapeHTML(exhibit.problem)}</dd></div>
          <div><dt>${LABELS.howItWorks}</dt><dd>${escapeHTML(exhibit.howItWorks)}</dd></div>
          <div><dt>${LABELS.impact}</dt><dd>${escapeHTML(exhibit.impact)}</dd></div>
          <div><dt>${LABELS.whyInMuseum}</dt><dd>${escapeHTML(exhibit.whyInMuseum)}</dd></div>
        </dl>
        ${sourceBlock}
        ${photoCredit}
        <div class="fiche__actions">
          ${createFavoriteButton(exhibit, "text")}
          ${roomLink}
        </div>
      </div>
    </div>`;

  ficheDialog.querySelector("[data-close-fiche]").addEventListener("click", function () {
    ficheDialog.close();
  });

  refreshFavorites();
  ficheDialog.showModal();
  ficheDialog.querySelector(".fiche__content").scrollTop = 0;
}

/* Any element with data-open-fiche="exhibit-id" opens the modal.
   Example in HTML: <button data-open-fiche="alphafold">Lire la fiche</button> */
function initFicheButtons() {
  document.addEventListener("click", function (event) {
    const button = event.target.closest("[data-open-fiche]");
    if (!button) return;
    event.preventDefault();
    openFiche(button.dataset.openFiche, button);
  });
}

/* ---------- Start ---------- */
initPhotoFallback(); // registered right away, before any photo is shown

document.addEventListener("DOMContentLoaded", function () {
  initHeader();
  initSectionHighlight();
  initFicheButtons();
  initFavoriteButtons();

  if (!isDataLoaded()) {
    console.error(LABELS.dataMissing);
  }
});
