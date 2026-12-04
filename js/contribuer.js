/* =========================================================
   MUSEUM 2046 — contribuer.js
   « Ma contribution au futur » (contribuer.html).
   Two modes, chosen automatically:
   - with the museum server (mcp-server/): ideas are sent to the
     server, a curator reads them, then they appear for everyone;
   - without a server: ideas stay in localStorage, on this device.
   ========================================================= */

const IDEAS_KEY = "museum2046-idees";

/* true when the museum server answers (see js/api.js) */
let connected = false;
let serverIdeas = [];

/* Server field names -> form field names */
const SERVER_FIELDS = { titre: "title", salle: "room", annee: "year", probleme: "problem", fonctionnement: "how", auteur: "author" };

function getIdeas() {
  const ideas = readStorage(IDEAS_KEY, []);
  return Array.isArray(ideas) ? ideas : [];
}

function saveIdeas(ideas) {
  return writeStorage(IDEAS_KEY, ideas);
}

/* ---------- Validation ---------- */

/* Each rule returns an error message, or "" when the value is correct */
/* Same rule as the museum server: no links in the texts of an idea */
const LINK_PATTERN = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|fr|net|org|io|ru|xyz|info|biz|ly|gg|co)\b)/i;
const LINK_MESSAGE = "Les liens et adresses web ne sont pas acceptés.";

const RULES = {
  title: function (value) {
    if (!value) return "Donnez un nom à votre invention.";
    if (value.length < 3) return "Le nom doit contenir au moins 3 caractères.";
    if (LINK_PATTERN.test(value)) return LINK_MESSAGE;
    return "";
  },
  room: function (value) {
    return value ? "" : "Choisissez la salle où exposer votre idée.";
  },
  year: function (value) {
    const year = Number(value);
    if (!value) return "Indiquez une année entre 2027 et 2046.";
    if (!Number.isInteger(year) || year < 2027 || year > 2046) return "L’année doit être un nombre entre 2027 et 2046.";
    return "";
  },
  problem: function (value) {
    if (!value) return "Expliquez en une ou deux phrases le problème que votre invention résout.";
    if (value.length < 10) return "Ajoutez un peu plus de détails (au moins 10 caractères).";
    if (LINK_PATTERN.test(value)) return LINK_MESSAGE;
    return "";
  },
  how: function (value) {
    return LINK_PATTERN.test(value) ? LINK_MESSAGE : "";
  }
};

function showFieldError(field, message) {
  const error = document.getElementById(field.id + "-error");
  if (message) {
    field.setAttribute("aria-invalid", "true");
  } else {
    field.removeAttribute("aria-invalid");
  }
  if (error) error.textContent = message ? "Erreur : " + message : "";
}

/* Checks every field; returns the list of problems */
function validateForm(form) {
  const problems = [];
  Object.keys(RULES).forEach(function (name) {
    const field = form.elements[name];
    const message = RULES[name](field.value.trim());
    showFieldError(field, message);
    if (message) problems.push({ field: field, message: message });
  });
  return problems;
}

/* ---------- Messages above the form ---------- */
function showErrorSummary(problems) {
  const box = document.querySelector("[data-form-message]");
  box.innerHTML = `
    <div class="form-summary form-summary--error" tabindex="-1">
      <h3 class="form-summary__title">${problems.length > 1 ? problems.length + " champs sont à corriger" : "Un champ est à corriger"}</h3>
      <ul>
        ${problems.map(function (problem) {
          return `<li><a href="#${problem.field.id}">${escapeHTML(problem.message)}</a></li>`;
        }).join("")}
      </ul>
    </div>`;
  box.firstElementChild.focus();
}

function showSuccess(title) {
  const box = document.querySelector("[data-form-message]");
  box.innerHTML = connected
    ? `
    <div class="form-summary form-summary--success" tabindex="-1" role="status">
      <h3 class="form-summary__title">Merci, votre idée est envoyée au musée</h3>
      <p>« ${escapeHTML(title)} » est enregistrée sur le serveur du musée. Un conservateur va la relire : une fois validée, elle sera exposée à tous dans <a href="#gallery-title">la salle des visiteurs</a>.</p>
    </div>`
    : `
    <div class="form-summary form-summary--success" tabindex="-1" role="status">
      <h3 class="form-summary__title">Merci, votre idée est exposée</h3>
      <p>« ${escapeHTML(title)} » est maintenant dans <a href="#gallery-title">la salle des visiteurs</a>, sur cet appareil.</p>
    </div>`;
  box.firstElementChild.focus();
}

/* A problem that is not about one field (server unreachable, too many ideas...) */
function showSendError(message) {
  const box = document.querySelector("[data-form-message]");
  box.innerHTML = `
    <div class="form-summary form-summary--error" tabindex="-1" role="alert">
      <h3 class="form-summary__title">L’idée n’a pas pu être envoyée</h3>
      <p>${escapeHTML(message)}</p>
    </div>`;
  box.firstElementChild.focus();
}

/* The texts of the page say where the ideas go (honest notice) */
function updateModeTexts() {
  const notice = document.querySelector("[data-notice]");
  const intro = document.querySelector("[data-gallery-intro]");
  const button = document.querySelector("[data-idea-form] button[type=submit]");
  if (connected) {
    notice.textContent = "Votre idée sera envoyée au serveur du musée. Un conservateur la relira avant de l’exposer à tous les visiteurs. N’écrivez aucune information personnelle : un prénom ou un pseudo suffit.";
    intro.textContent = "Les idées des visiteurs validées par un conservateur, visibles par tous. Elles sont imaginées par le public : ce ne sont ni des faits, ni des projections du musée.";
    button.textContent = "Envoyer mon idée au musée";
  }
}

/* ---------- The visitors' gallery ---------- */
/* An idea published on the server, shown like the ideas of this device */
function fromServer(idea) {
  return {
    serverId: idea.id,
    title: String(idea.titre || ""),
    room: String(idea.salle || ""),
    year: Number(idea.annee) || "",
    problem: String(idea.probleme || ""),
    how: String(idea.fonctionnement || ""),
    author: String(idea.auteur || "")
  };
}

function renderIdeas() {
  const list = document.querySelector("[data-ideas]");
  const empty = document.querySelector("[data-ideas-empty]");
  /* Ideas published by the museum first, then the ones kept on this device (newest first) */
  const ideas = serverIdeas.map(fromServer).concat(getIdeas().slice().reverse());

  if (!ideas.length) {
    list.innerHTML = "";
    empty.innerHTML = `
      <div class="empty-state">
        <h3 class="empty-state__title">La salle des visiteurs est encore vide</h3>
        <p>${connected
          ? "Votre idée peut être la première. Envoyez-la avec le formulaire ci-dessus : elle apparaîtra ici après la relecture d’un conservateur."
          : "Votre idée peut être la première. Remplissez le formulaire ci-dessus pour l’exposer ici."}</p>
      </div>`;
    return;
  }

  empty.innerHTML = "";
  list.innerHTML = ideas.map(function (idea) {
    const room = findRoom(idea.room);
    const isLocal = !idea.serverId;
    /* A pseudo-exhibit, only to draw the artwork of the room */
    const artwork = createArtwork({ id: "idee-" + (idea.serverId || idea.id), room: room ? idea.room : "sante", type: "projection", image: "" });
    return `
      <li class="exhibit idea" style="--room-color: ${room ? room.color : "#4C8DFF"}">
        <div class="exhibit__art artwork">${artwork}</div>
        <div class="exhibit__body">
          <div class="exhibit__top">
            <p class="exhibit__year">${escapeHTML(idea.year)}</p>
            <span class="type-label type-label--visiteur">${isLocal ? "Idée de visiteur" : "Idée de visiteur, validée par le musée"}</span>
          </div>
          <h3 class="exhibit__title">${escapeHTML(idea.title)}</h3>
          ${room ? `<p class="exhibit__room">${createRoomLabel(room)}</p>` : ""}
          <p class="exhibit__summary"><strong>Le problème :</strong> ${escapeHTML(idea.problem)}</p>
          ${idea.how ? `<p class="exhibit__summary"><strong>Comment ça marche :</strong> ${escapeHTML(idea.how)}</p>` : ""}
          <p class="idea__author">Proposée par ${escapeHTML(idea.author || "un visiteur de 2026")}${isLocal && connected ? " (enregistrée sur cet appareil seulement)" : ""}</p>
          ${isLocal ? `<button type="button" class="btn btn--ghost idea__delete" data-delete-idea="${idea.id}">
            Supprimer<span class="visually-hidden"> l’idée « ${escapeHTML(idea.title)} »</span>
          </button>` : ""}
        </div>
      </li>`;
  }).join("");
}

/* ---------- Character counters ---------- */
function updateCounter(textarea) {
  const counter = document.querySelector(`[data-counter-for="${textarea.id}"]`);
  if (counter) counter.textContent = textarea.value.length + " sur " + textarea.maxLength + " caractères";
}

/* ---------- Sending an idea to the museum server ---------- */
function sendToServer(form, idea) {
  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  MuseumApi.sendIdea({
    titre: idea.title,
    salle: idea.room,
    annee: idea.year,
    probleme: idea.problem,
    fonctionnement: idea.how,
    auteur: idea.author
  }).then(function (response) {
    button.disabled = false;
    if (response.status === 201) {
      form.reset();
      form.querySelectorAll("textarea").forEach(updateCounter);
      showSuccess(idea.title);
      return;
    }
    /* The server checks the same rules: show its messages under the fields */
    if (response.status === 400 && response.data.champs) {
      const problems = [];
      Object.keys(response.data.champs).forEach(function (name) {
        const field = form.elements[SERVER_FIELDS[name]];
        if (!field) return;
        showFieldError(field, response.data.champs[name]);
        problems.push({ field: field, message: response.data.champs[name] });
      });
      if (problems.length) {
        showErrorSummary(problems);
        return;
      }
    }
    showSendError(response.status === 0
      ? "Le serveur du musée ne répond pas. Vérifiez votre connexion et réessayez."
      : response.data.erreur || "Le serveur a refusé l’idée. Réessayez plus tard.");
  });
}

/* ---------- Start ---------- */
document.addEventListener("DOMContentLoaded", function () {
  const form = document.querySelector("[data-idea-form]");
  if (!isDataLoaded()) {
    showError(document.querySelector("[data-form-message]"), LABELS.dataMissing);
    return;
  }

  form.elements.room.insertAdjacentHTML("beforeend", getPermanentRooms().map(function (room) {
    return `<option value="${room.id}">${room.number} ${escapeHTML(room.title)}</option>`;
  }).join(""));

  renderIdeas();

  /* Is the museum server there? Then ideas go to the server */
  MuseumApi.isAvailable().then(function (available) {
    connected = available;
    if (!connected) return;
    updateModeTexts();
    return MuseumApi.getIdeas().then(function (response) {
      serverIdeas = response.status === 200 && Array.isArray(response.data.idees) ? response.data.idees : [];
      renderIdeas();
    });
  });

  form.querySelectorAll("textarea").forEach(function (textarea) {
    textarea.addEventListener("input", function () { updateCounter(textarea); });
  });

  /* Once a field has an error, check it again as the visitor corrects it */
  form.addEventListener("input", function (event) {
    const name = event.target.name;
    if (RULES[name] && event.target.getAttribute("aria-invalid") === "true") {
      showFieldError(event.target, RULES[name](event.target.value.trim()));
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const problems = validateForm(form);
    if (problems.length) {
      showErrorSummary(problems);
      return;
    }

    const idea = {
      id: Date.now(),
      title: form.elements.title.value.trim(),
      room: form.elements.room.value,
      year: Number(form.elements.year.value),
      problem: form.elements.problem.value.trim(),
      how: form.elements.how.value.trim(),
      author: form.elements.author.value.trim()
    };

    if (connected) {
      sendToServer(form, idea);
      return;
    }

    const ideas = getIdeas();
    ideas.push(idea);
    if (!saveIdeas(ideas)) {
      showError(document.querySelector("[data-form-message]"),
        "Votre navigateur refuse l’enregistrement (navigation privée ?). L’idée n’a pas pu être exposée.");
      return;
    }

    form.reset();
    form.querySelectorAll("textarea").forEach(updateCounter);
    renderIdeas();
    showSuccess(idea.title);
  });

  /* Delete an idea (only on this device) */
  document.addEventListener("click", function (event) {
    const button = event.target.closest("[data-delete-idea]");
    if (!button) return;
    const id = Number(button.dataset.deleteIdea);
    const idea = getIdeas().find(function (item) { return item.id === id; });
    saveIdeas(getIdeas().filter(function (item) { return item.id !== id; }));
    renderIdeas();
    announce("L’idée « " + (idea ? idea.title : "") + " » a été supprimée.");
    document.querySelector("#gallery-title").setAttribute("tabindex", "-1");
    document.querySelector("#gallery-title").focus();
  });
});
