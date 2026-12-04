/* =========================================================
   MUSEUM 2046 — frise.js
   La machine à remonter le temps (frise.html).
   The visitor picks a year with the slider; the page shows the
   exhibits of that year, or the closest ones.
   Direct link to a year: frise.html?annee=2020
   ========================================================= */

const MACHINE_START = 2006;
const MACHINE_END = 2046;
const PRESENT_YEAR = 2026;

let statusTimer = null;

/* All the years that have at least one exhibit, in order */
function getExhibitYears() {
  const years = EXHIBITIONS.map(function (exhibit) { return exhibit.year; });
  return Array.from(new Set(years)).sort(function (a, b) { return a - b; });
}

function getExhibitsOfYear(year) {
  return EXHIBITIONS.filter(function (exhibit) { return exhibit.year === year; });
}

function findPreviousYear(year) {
  const years = getExhibitYears().filter(function (y) { return y < year; });
  return years.length ? years[years.length - 1] : null;
}

function findNextYear(year) {
  const years = getExhibitYears().filter(function (y) { return y > year; });
  return years.length ? years[0] : null;
}

function yearToPercent(year) {
  return ((year - MACHINE_START) / (MACHINE_END - MACHINE_START)) * 100;
}

/* "Réalisations historiques", "Aujourd'hui" or "Projections du futur" */
function getPeriod(year) {
  if (year < PRESENT_YEAR) return { type: "historique", text: "Réalisations historiques, de 2006 à 2026" };
  if (year > PRESENT_YEAR) return { type: "projection", text: "Projections du futur, de 2027 à 2046" };
  return { type: "present", text: "Aujourd’hui : le point de départ du voyage" };
}

/* ---------- Dots above the slider ---------- */
function renderMarks() {
  const container = document.querySelector("[data-marks]");
  const countByYear = {};
  container.innerHTML = sortByYear(EXHIBITIONS).map(function (exhibit) {
    countByYear[exhibit.year] = (countByYear[exhibit.year] || 0) + 1;
    const stack = countByYear[exhibit.year] - 1;
    return `<span class="machine__mark machine__mark--${exhibit.type}" style="left: ${yearToPercent(exhibit.year)}%; transform: translateY(${-stack * 0.95}rem)"></span>`;
  }).join("");
}

/* ---------- Results under the machine ---------- */
function createJumpButton(year) {
  return `<button type="button" class="btn btn--ghost" data-go-year="${year}">Aller en ${year}</button>`;
}

function renderResults(year) {
  const container = document.querySelector("[data-results]");
  const exhibits = getExhibitsOfYear(year);
  const previous = findPreviousYear(year);
  const next = findNextYear(year);
  const jumps = [previous, next].filter(Boolean).map(createJumpButton).join("");

  if (year === PRESENT_YEAR) {
    container.innerHTML = `
      <div class="empty-state">
        <h2 class="empty-state__title" id="results-title" tabindex="-1">Nous sommes en 2026, aujourd’hui</h2>
        <p>C’est d’ici que notre voyage a commencé. Remontez vers 2006 pour découvrir les réalisations historiques, ou avancez vers 2046 pour voir ce que nous avons aperçu.</p>
        <div class="empty-state__actions">${jumps}</div>
      </div>`;
    return;
  }

  if (!exhibits.length) {
    const closest = [previous, next].filter(Boolean).join(" et ");
    container.innerHTML = `
      <div class="empty-state">
        <h2 class="empty-state__title" id="results-title" tabindex="-1">Aucune œuvre exposée pour ${year}</h2>
        <p>Les découvertes les plus proches datent de ${closest}.</p>
        <div class="empty-state__actions">${jumps}</div>
      </div>`;
    return;
  }

  const countText = exhibits.length > 1 ? exhibits.length + " œuvres" : "1 œuvre";
  container.innerHTML = `
    <h2 class="results-title" id="results-title" tabindex="-1">${countText} en ${year}</h2>
    <ul class="exhibits" role="list">
      ${exhibits.map(function (exhibit) { return createExhibitCard(exhibit, { showRoom: true }); }).join("")}
    </ul>`;
  refreshFavorites();
}

/* ---------- The full timeline (two columns) ---------- */
function renderFullTimeline() {
  document.querySelectorAll("[data-all]").forEach(function (list) {
    const type = list.dataset.all;
    const exhibits = sortByYear(EXHIBITIONS.filter(function (exhibit) { return exhibit.type === type; }));
    list.innerHTML = exhibits.map(function (exhibit) {
      return `
        <li>
          <button type="button" class="milestone" data-go-year="${exhibit.year}" data-scroll>
            <span class="milestone__year">${exhibit.year}</span>
            <span>
              <span class="milestone__title"><span class="visually-hidden">Régler la machine sur </span>${escapeHTML(exhibit.title)}</span>
              ${createRoomLabel(findRoom(exhibit.room))}
            </span>
          </button>
        </li>`;
    }).join("");
  });
}

/* ---------- Changing the year ---------- */
function setYear(year) {
  const slider = document.querySelector("#year-slider");
  const output = document.querySelector("[data-year-output]");
  const display = document.querySelector("[data-machine]");
  const periodElement = document.querySelector("[data-period]");
  const safeYear = Math.min(MACHINE_END, Math.max(MACHINE_START, Number(year) || PRESENT_YEAR));
  const period = getPeriod(safeYear);

  slider.value = safeYear;
  output.textContent = safeYear;

  /* The letters stretch as we travel into the future */
  const stretch = 72 + ((safeYear - MACHINE_START) / (MACHINE_END - MACHINE_START)) * 53;
  display.style.setProperty("--year-stretch", Math.round(stretch) + "%");
  const colors = { historique: "var(--color-gold-soft)", projection: "var(--color-electric-soft)", present: "var(--color-white)" };
  display.style.setProperty("--year-color", colors[period.type]);

  if (period.type === "present") {
    periodElement.textContent = period.text;
  } else {
    const label = period.type === "historique" ? "Réalisations historiques" : "Projections du futur";
    const years = period.type === "historique" ? "de 2006 à 2026" : "de 2027 à 2046";
    periodElement.innerHTML = `<span class="type-label type-label--${period.type}">${label}</span> ${years}`;
  }

  /* Screen readers hear the year and its period */
  slider.setAttribute("aria-valuetext", safeYear + ", " + period.text);

  renderResults(safeYear);

  /* Highlight the matching lines of the full timeline */
  document.querySelectorAll("[data-all] .milestone").forEach(function (button) {
    if (Number(button.dataset.goYear) === safeYear) {
      button.setAttribute("aria-current", "true");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  /* Keep the year in the address, so the page can be shared */
  const url = new URL(window.location.href);
  url.searchParams.set("annee", safeYear);
  history.replaceState(null, "", url);

  /* Short announcement, after the visitor stops moving the slider */
  clearTimeout(statusTimer);
  statusTimer = setTimeout(function () {
    const count = getExhibitsOfYear(safeYear).length;
    document.querySelector("[data-status]").textContent =
      safeYear + " : " + (count ? count + (count > 1 ? " œuvres" : " œuvre") : "aucune œuvre");
  }, 500);
}

function moveFocusToResults() {
  const title = document.querySelector("#results-title");
  if (title) title.focus({ preventScroll: true });
  document.querySelector("[data-machine]").scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start"
  });
}

/* ---------- Start ---------- */
document.addEventListener("DOMContentLoaded", function () {
  if (!isDataLoaded()) {
    showError(document.querySelector("[data-results]"), LABELS.dataMissing);
    return;
  }

  const slider = document.querySelector("#year-slider");
  renderMarks();
  renderFullTimeline();

  const startYear = new URLSearchParams(window.location.search).get("annee") || PRESENT_YEAR;
  setYear(startYear);

  slider.addEventListener("input", function () {
    setYear(slider.value);
  });

  document.addEventListener("click", function (event) {
    const jump = event.target.closest("[data-jump]");
    const goTo = event.target.closest("[data-go-year]");
    const current = Number(slider.value);

    if (jump) {
      let target = PRESENT_YEAR;
      if (jump.dataset.jump === "prev") target = findPreviousYear(current) || MACHINE_START;
      if (jump.dataset.jump === "next") target = findNextYear(current) || MACHINE_END;
      setYear(target);
    }

    if (goTo) {
      setYear(goTo.dataset.goYear);
      /* From the full timeline: go back up to the machine */
      if (goTo.hasAttribute("data-scroll")) {
        moveFocusToResults();
      } else {
        const title = document.querySelector("#results-title");
        if (title) title.focus();
      }
    }
  });
});
