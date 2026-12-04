/* =========================================================
   MUSEUM 2046 — collection.js
   Search, filters and favorites (collection.html).
   Results update as soon as the visitor types or changes a filter.
   The filters are kept in the address, so a search can be shared:
     collection.html?q=mars&type=historique
     collection.html?vue=favoris
   ========================================================= */

let currentView = "toutes"; // "toutes" or "favoris"

/* ---------- Reading the filters ---------- */
function getFilters() {
  const form = document.querySelector("[data-filters]");
  const checkedType = form.querySelector('input[name="type"]:checked');
  return {
    query: form.elements.q.value.trim(),
    room: form.elements.salle.value,
    years: form.elements.annees.value,
    type: checkedType ? checkedType.value : ""
  };
}

/* Puts the values of the address into the form (when the page opens) */
function applyFiltersFromAddress() {
  const params = new URLSearchParams(window.location.search);
  const form = document.querySelector("[data-filters]");
  form.elements.q.value = params.get("q") || "";
  if (findRoom(params.get("salle"))) form.elements.salle.value = params.get("salle");
  const years = params.get("annees") || "";
  if (form.querySelector(`#filter-years option[value="${CSS.escape(years)}"]`)) form.elements.annees.value = years;
  const typeInput = form.querySelector(`input[name="type"][value="${CSS.escape(params.get("type") || "")}"]`);
  if (typeInput) typeInput.checked = true;
  currentView = params.get("vue") === "favoris" ? "favoris" : "toutes";
}

/* Writes the filters into the address, without reloading the page */
function saveFiltersInAddress(filters) {
  const url = new URL(window.location.href);
  url.search = "";
  if (currentView === "favoris") {
    url.searchParams.set("vue", "favoris");
  } else {
    if (filters.query) url.searchParams.set("q", filters.query);
    if (filters.room) url.searchParams.set("salle", filters.room);
    if (filters.years) url.searchParams.set("annees", filters.years);
    if (filters.type) url.searchParams.set("type", filters.type);
  }
  history.replaceState(null, "", url);
}

/* ---------- Matching ---------- */
function matchesFilters(exhibit, filters) {
  const room = findRoom(exhibit.room);

  if (filters.room && exhibit.room !== filters.room) return false;
  if (filters.type && exhibit.type !== filters.type) return false;

  if (filters.years) {
    const parts = filters.years.split("-").map(Number);
    if (exhibit.year < parts[0] || exhibit.year > parts[1]) return false;
  }

  if (filters.query) {
    /* Every word typed must appear somewhere in the exhibit */
    const searchable = simplifyText([
      exhibit.title, exhibit.summary, exhibit.year, room ? room.title : "", LABELS[exhibit.type]
    ].join(" "));
    const words = simplifyText(filters.query).split(/\s+/).filter(Boolean);
    return words.every(function (word) {
      return searchable.includes(word);
    });
  }
  return true;
}

/* ---------- Display ---------- */
function setView(view) {
  currentView = view;
  document.querySelectorAll("[data-view]").forEach(function (button) {
    button.setAttribute("aria-pressed", String(button.dataset.view === view));
  });
  document.querySelector("[data-filters]").hidden = view === "favoris";
  document.querySelector("#results-title").textContent = view === "favoris" ? "Mes favoris" : "Résultats de la recherche";
  render();
}

function renderEmpty(html) {
  document.querySelector("[data-empty]").innerHTML = html;
}

function render() {
  const filters = getFilters();
  const list = document.querySelector("[data-results]");
  const count = document.querySelector("[data-count]");
  saveFiltersInAddress(filters);

  let exhibits;
  if (currentView === "favoris") {
    /* Favorites, in the order they were added */
    exhibits = getFavorites().map(findExhibit).filter(Boolean);
  } else {
    exhibits = sortByYear(EXHIBITIONS.filter(function (exhibit) {
      return matchesFilters(exhibit, filters);
    }));
  }

  list.innerHTML = exhibits.map(function (exhibit) {
    return createExhibitCard(exhibit, { showRoom: true });
  }).join("");
  refreshFavorites();

  if (currentView === "favoris") {
    count.textContent = exhibits.length
      ? exhibits.length + (exhibits.length > 1 ? " œuvres enregistrées sur cet appareil." : " œuvre enregistrée sur cet appareil.")
      : "";
    renderEmpty(exhibits.length ? "" : `
      <div class="empty-state">
        <h3 class="empty-state__title">Vous n’avez encore aucun favori</h3>
        <p>Touchez le cœur d’une œuvre pour la garder ici. Vos favoris restent enregistrés sur cet appareil, même après avoir fermé la page.</p>
        <div class="empty-state__actions">
          <button type="button" class="btn btn--primary" data-show-all>Voir toutes les œuvres</button>
          <a class="btn btn--ghost" href="visite.html">Commencer la visite guidée</a>
        </div>
      </div>`);
    return;
  }

  count.textContent = exhibits.length
    ? exhibits.length + (exhibits.length > 1 ? " œuvres trouvées sur " : " œuvre trouvée sur ") + EXHIBITIONS.length + "."
    : "Aucune œuvre trouvée.";

  renderEmpty(exhibits.length ? "" : `
    <div class="empty-state">
      <h3 class="empty-state__title">Aucune œuvre ne correspond à votre recherche</h3>
      <p>${filters.query ? "Nous n’avons rien trouvé pour « " + escapeHTML(filters.query) + " ». " : ""}Essayez un autre mot, ou élargissez les filtres. Vous pouvez aussi parcourir la frise année par année.</p>
      <div class="empty-state__actions">
        <button type="button" class="btn btn--primary" data-clear>Effacer les filtres</button>
        <a class="btn btn--ghost" href="frise.html">Ouvrir la frise</a>
      </div>
    </div>`);
}

function clearFilters() {
  const form = document.querySelector("[data-filters]");
  form.reset();
  render();
  form.elements.q.focus();
}

/* ---------- Start ---------- */
document.addEventListener("DOMContentLoaded", function () {
  if (!isDataLoaded()) {
    showError(document.querySelector("[data-empty]"), LABELS.dataMissing);
    return;
  }

  const form = document.querySelector("[data-filters]");
  const roomSelect = form.elements.salle;
  roomSelect.insertAdjacentHTML("beforeend", ROOMS.map(function (room) {
    const prefix = room.kind === "temporaire" ? "" : room.number + " ";
    return `<option value="${room.id}">${prefix}${escapeHTML(room.title)}</option>`;
  }).join(""));

  applyFiltersFromAddress();
  setView(currentView);

  /* Results update while typing and when a filter changes */
  form.addEventListener("input", render);
  form.addEventListener("change", render);
  form.addEventListener("submit", function (event) {
    event.preventDefault(); // pressing Enter does not reload the page
    render();
    document.querySelector("#results-title").focus();
  });
  form.addEventListener("reset", function () {
    /* The form is emptied after this event: wait a moment */
    setTimeout(render, 0);
  });

  document.addEventListener("click", function (event) {
    if (event.target.closest("[data-view]")) setView(event.target.closest("[data-view]").dataset.view);
    if (event.target.closest("[data-show-all]")) setView("toutes");
    if (event.target.closest("[data-clear]")) clearFilters();
  });

  /* In the favorites view, removing a favorite updates the list */
  document.addEventListener("favorites-changed", function () {
    if (currentView !== "favoris") return;
    render();
    if (!document.querySelector("dialog[open]")) document.querySelector("#results-title").focus();
  });
});
