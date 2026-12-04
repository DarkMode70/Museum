/* =========================================================
   MUSEUM 2046 — home.js
   Code used only by index.html:
   1. The time dial and the 2026 -> 2046 journey (hero)
   2. La découverte du jour
   3. Le plan du musée (the five rooms)
   4. The timeline preview (2006–2046)
   ========================================================= */

const TIMELINE_START = 2006;
const TIMELINE_END = 2046;
const TODAY_YEAR = 2026;

/* Small helper for French plurals: plural(2, "œuvre", "œuvres") */
function plural(count, singular, pluralForm) {
  return count + " " + (count > 1 ? pluralForm : singular);
}

/* ---------- 1. Hero: the time dial ---------- */

/* The dial goes from 2006 (bottom left) to 2046 (bottom right).
   2026, today, sits at the top. */
const DIAL = { cx: 300, cy: 300, radius: 256, sweep: 120 };

function yearToAngle(year) {
  const progress = (year - TIMELINE_START) / (TIMELINE_END - TIMELINE_START);
  return -DIAL.sweep + progress * DIAL.sweep * 2;
}

function pointOnDial(angle, radius) {
  const radians = (angle * Math.PI) / 180;
  return {
    x: DIAL.cx + radius * Math.sin(radians),
    y: DIAL.cy - radius * Math.cos(radians)
  };
}

function arcPath(fromAngle, toAngle, radius) {
  const start = pointOnDial(fromAngle, radius);
  const end = pointOnDial(toAngle, radius);
  const largeArc = toAngle - fromAngle > 180 ? 1 : 0;
  return `M ${round(start.x)} ${round(start.y)} A ${radius} ${radius} 0 ${largeArc} 1 ${round(end.x)} ${round(end.y)}`;
}

function drawTimeDial() {
  const ticksGroup = document.querySelector("[data-portal-ticks]");
  if (!ticksGroup) return;

  let ticks = "";
  for (let year = TIMELINE_START; year <= TIMELINE_END; year++) {
    const angle = yearToAngle(year);
    const isMajor = year % 10 === 6; // 2006, 2016, 2026...
    const isToday = year === TODAY_YEAR;
    const inner = pointOnDial(angle, DIAL.radius - (isMajor ? 22 : 11));
    const outer = pointOnDial(angle, DIAL.radius);
    let tickClass = "portal__tick";
    if (isMajor) tickClass += " portal__tick--major";
    if (isToday) tickClass += " portal__tick--today";
    ticks += `<line class="${tickClass}" x1="${round(inner.x)}" y1="${round(inner.y)}" x2="${round(outer.x)}" y2="${round(outer.y)}"/>`;

    if (isMajor) {
      const label = pointOnDial(angle, DIAL.radius + 24);
      const anchor = angle < -5 ? "end" : angle > 5 ? "start" : "middle";
      ticks += `<text class="portal__label${isToday ? " portal__label--today" : ""}" x="${round(label.x)}" y="${round(label.y)}" text-anchor="${anchor}" dominant-baseline="middle">${year}</text>`;
    }
  }
  ticksGroup.innerHTML = ticks;

  document.querySelector("[data-portal-past]").setAttribute("d", arcPath(yearToAngle(TIMELINE_START), 0, DIAL.radius));
  document.querySelector("[data-portal-future]").setAttribute("d", arcPath(0, yearToAngle(TIMELINE_END), DIAL.radius));
}

/* Moves the white "traveller" dot and the bright journey line to a year */
function showJourneyAt(year) {
  const angle = yearToAngle(year);
  const traveller = document.querySelector("[data-portal-traveller]");
  const journey = document.querySelector("[data-portal-journey]");
  const position = pointOnDial(angle, DIAL.radius);
  if (traveller) {
    traveller.setAttribute("cx", round(position.x));
    traveller.setAttribute("cy", round(position.y));
  }
  if (journey) {
    journey.setAttribute("d", angle > 0.5 ? arcPath(0, angle, DIAL.radius - 14) : "");
  }
}

/* The one big animation of the site: the year counts from 2026 to 2046
   while the letters stretch and the dot travels on the dial. */
function playTimeJourney() {
  const yearElement = document.querySelector("[data-hero-year]");
  if (!yearElement) return;

  function finish() {
    yearElement.textContent = TIMELINE_END;
    yearElement.style.setProperty("--year-stretch", "125%");
    showJourneyAt(TIMELINE_END);
    document.documentElement.classList.remove("journey-pending");
  }

  if (prefersReducedMotion()) {
    finish();
    return;
  }

  const duration = 2400;
  const delay = 400;
  let startTime = null;

  yearElement.textContent = TODAY_YEAR;
  yearElement.style.setProperty("--year-stretch", "72%");
  showJourneyAt(TODAY_YEAR);
  document.documentElement.classList.remove("journey-pending");

  function step(timestamp) {
    if (startTime === null) startTime = timestamp + delay;
    const elapsed = Math.max(0, timestamp - startTime);
    const progress = Math.min(1, elapsed / duration);
    const eased = 1 - Math.pow(1 - progress, 3); // fast start, soft landing

    const year = Math.round(TODAY_YEAR + eased * (TIMELINE_END - TODAY_YEAR));
    yearElement.textContent = year;
    yearElement.style.setProperty("--year-stretch", round(72 + eased * 53) + "%");
    showJourneyAt(TODAY_YEAR + eased * (TIMELINE_END - TODAY_YEAR));

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      finish();
    }
  }
  requestAnimationFrame(step);
}

/* ---------- 2. La découverte du jour ----------
   A different exhibit every day, chosen from the day of the year. */
function getExhibitOfTheDay(date) {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date - startOfYear) / 86400000);
  return EXHIBITIONS[dayOfYear % EXHIBITIONS.length];
}

function renderDailyDiscovery() {
  const container = document.querySelector("[data-daily]");
  if (!container) return;

  const today = new Date();
  const exhibit = getExhibitOfTheDay(today);
  const room = findRoom(exhibit.room);
  const dateText = today.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  container.style.setProperty("--room-color", room ? room.color : "");
  container.innerHTML = `
    <div class="daily__art artwork">${createArtwork(exhibit)}</div>
    <div class="daily__text">
      <h2 class="section-title" id="decouverte-title">La découverte du jour</h2>
      <p class="daily__date">Choisie pour le ${dateText}. Une autre œuvre vous attend demain.</p>
      <div class="daily__labels">
        ${createTypeLabel(exhibit)}
        ${createRoomLabel(room)}
      </div>
      <p class="daily__year">${exhibit.year}</p>
      <h3 class="daily__title">${escapeHTML(exhibit.title)}</h3>
      <p class="daily__summary">${escapeHTML(exhibit.summary)}</p>
      <div class="daily__actions">
        <button type="button" class="btn btn--primary" data-open-fiche="${exhibit.id}">Lire la fiche complète</button>
        ${room ? `<a class="btn btn--ghost" href="room.html?id=${room.id}">Visiter la salle ${room.number}</a>` : ""}
      </div>
    </div>`;
}

/* ---------- 3. Le plan du musée ---------- */
function renderRooms() {
  const list = document.querySelector("[data-rooms]");
  if (!list) return;

  list.innerHTML = getPermanentRooms().map(function (room) {
    const exhibits = getExhibitsOfRoom(room.id);
    const historical = exhibits.filter(function (e) { return e.type === "historique"; }).length;
    const projections = exhibits.length - historical;

    return `
      <li class="room-row" style="--room-color: ${room.color}">
        <p class="room-row__number" aria-hidden="true">${room.number}</p>
        <div class="room-row__text">
          <h3 class="room-row__title">
            <a class="room-row__link" href="room.html?id=${room.id}">
              <span class="visually-hidden">Salle ${room.number} : </span>${escapeHTML(room.title)}
            </a>
          </h3>
          <p class="room-row__tagline">${escapeHTML(room.tagline)}</p>
          <p class="room-row__meta">${plural(exhibits.length, "œuvre", "œuvres")} : ${plural(historical, "réalisation historique", "réalisations historiques")}, ${plural(projections, "projection fictive", "projections fictives")}</p>
        </div>
        <div class="room-row__art artwork">${createRoomArtwork(room)}</div>
      </li>`;
  }).join("");
}

/* ---------- 3b. The temporary exhibition ---------- */
function renderTemporaryExhibition() {
  const container = document.querySelector("[data-temporary]");
  const room = ROOMS.find(function (item) { return item.kind === "temporaire"; });
  if (!container) return;
  if (!room) {
    container.hidden = true;
    return;
  }
  const count = getExhibitsOfRoom(room.id).length;
  container.style.setProperty("--room-color", room.color);
  container.innerHTML = `
    <div class="temporary__art artwork">${createRoomArtwork(room)}</div>
    <div>
      <p class="temporary__kicker">${LABELS.temporaryExhibition}</p>
      <h3 class="temporary__title" id="temporary-title">${escapeHTML(room.title)}</h3>
      <p class="temporary__intro">${escapeHTML(room.intro)}</p>
      <div class="temporary__actions">
        <a class="btn btn--primary" href="room.html?id=${room.id}">Voir les ${count} œuvres</a>
        <a class="btn btn--ghost" href="visite.html?visite=${room.id}">Suivre la visite insolite</a>
      </div>
    </div>`;
}

/* ---------- 4. Timeline preview ---------- */
function yearToPercent(year) {
  return ((year - TIMELINE_START) / (TIMELINE_END - TIMELINE_START)) * 100;
}

function renderRibbon() {
  const ribbon = document.querySelector("[data-ribbon]");
  if (!ribbon) return;

  const sorted = EXHIBITIONS.slice().sort(function (a, b) { return a.year - b.year; });
  const usedYears = {}; // to stack dots of the same year

  const dots = sorted.map(function (exhibit) {
    usedYears[exhibit.year] = (usedYears[exhibit.year] || 0) + 1;
    const stack = usedYears[exhibit.year] - 1;
    return `<span class="ribbon__dot ribbon__dot--${exhibit.type}" style="left: ${yearToPercent(exhibit.year)}%; transform: translateY(${-stack * 1.15}rem)"></span>`;
  }).join("");

  const years = [
    { year: 2006, className: "ribbon__year--start" },
    { year: 2016, className: "ribbon__year--minor" },
    { year: 2026, className: "" },
    { year: 2036, className: "ribbon__year--minor" },
    { year: 2046, className: "ribbon__year--end" }
  ].map(function (item) {
    return `<span class="ribbon__year ${item.className}" style="left: ${yearToPercent(item.year)}%">${item.year}</span>`;
  }).join("");

  ribbon.innerHTML = `
    <span class="ribbon__line ribbon__line--past"></span>
    <span class="ribbon__line ribbon__line--future"></span>
    <span class="ribbon__today">Aujourd’hui</span>
    ${years}
    ${dots}`;
}

function renderMilestones() {
  document.querySelectorAll("[data-milestones]").forEach(function (list) {
    const type = list.dataset.milestones;
    const exhibits = EXHIBITIONS
      .filter(function (exhibit) { return exhibit.type === type; })
      .sort(function (a, b) { return a.year - b.year; });

    list.innerHTML = exhibits.map(function (exhibit) {
      const room = findRoom(exhibit.room);
      return `
        <li>
          <button type="button" class="milestone" data-open-fiche="${exhibit.id}">
            <span class="milestone__year">${exhibit.year}</span>
            <span>
              <span class="milestone__title">${escapeHTML(exhibit.title)}</span>
              ${createRoomLabel(room)}
            </span>
          </button>
        </li>`;
    }).join("");
  });
}

/* ---------- Start ---------- */
document.addEventListener("DOMContentLoaded", function () {
  drawTimeDial();
  playTimeJourney();

  if (!isDataLoaded()) {
    showError(document.querySelector("[data-daily]"), LABELS.dataMissing);
    return;
  }

  renderDailyDiscovery();
  renderRooms();
  renderTemporaryExhibition();
  renderRibbon();
  renderMilestones();
});
