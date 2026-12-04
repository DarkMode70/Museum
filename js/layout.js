/* =========================================================
   MUSEUM 2046 — layout.js
   Writes the header (navigation) and the footer of EVERY page.
   They are written once here, so a change appears everywhere.

   In each HTML page you only need:
     <body data-page="frise">          (the name of the page)
     <header class="site-header" data-site-header></header>
     <footer class="site-footer" data-site-footer></footer>
   ========================================================= */

/* The links of the main navigation */
const NAV_ITEMS = [
  { page: "aventure", label: "L’aventure de Pingu", href: "index.html#aventure", highlight: true },
  { page: "salles", label: "Les salles", href: "index.html#salles" },
  { page: "frise", label: "La frise", href: "frise.html" },
  { page: "visite", label: "Visite guidée", href: "visite.html" },
  { page: "collection", label: "Collection", href: "collection.html" },
  { page: "mission", label: "Notre mission", href: "index.html#mission" }
];

/* The links of the footer, column "Le musée" */
const FOOTER_MUSEUM_LINKS = [
  { label: "Découverte du jour", href: "index.html#decouverte" },
  { label: "La machine à remonter le temps", href: "frise.html" },
  { label: "Visite guidée", href: "visite.html" },
  { label: "Rechercher une œuvre", href: "collection.html" },
  { label: "Mes favoris", href: "collection.html?vue=favoris" },
  { label: "Ma contribution au futur", href: "contribuer.html" },
  { label: "L’aventure de Pingu (jeu)", href: "index.html#aventure" },
  { label: "Notre mission", href: "index.html#mission" },
  { label: "Crédits des images", href: "credits.html" }
];

const BRAND_MARK = `
  <svg class="brand__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <circle cx="16" cy="16" r="14.5" fill="none" stroke="#D9B26F" stroke-width="1.5"/>
    <circle cx="16" cy="13.5" r="9" fill="none" stroke="#4C8DFF" stroke-width="1.2"/>
    <circle cx="16" cy="11.5" r="4" fill="none" stroke="#8DB5FF" stroke-width="1"/>
    <circle cx="16" cy="10.5" r="1.6" fill="#F3F5FB"/>
  </svg>`;

const HEART_ICON = `
  <svg class="heart-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/>
  </svg>`;

function renderSiteHeader() {
  const header = document.querySelector("[data-site-header]");
  if (!header) return;
  const currentPage = document.body.dataset.page;

  const links = NAV_ITEMS.map(function (item) {
    let href = item.href;
    /* On the homepage, "index.html#salles" becomes "#salles" */
    if (currentPage === "home") href = href.replace("index.html", "");

    let current = "";
    if (item.page === currentPage) current = ' aria-current="page"';
    if (item.page === "salles" && currentPage === "room") current = ' aria-current="true"';

    const extraClass = item.highlight ? " site-nav__link--highlight" : "";
    return `<li><a class="site-nav__link${extraClass}" href="${href}"${current}>${item.label}</a></li>`;
  }).join("");

  header.innerHTML = `
    <div class="container site-header__inner">
      <a class="brand" href="index.html">
        ${BRAND_MARK}
        <span class="brand__name"><span lang="en">MUSEUM</span> <span class="brand__year">2046</span></span>
        <span class="visually-hidden">, retour à l’accueil</span>
      </a>

      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
        <svg class="menu-toggle__icon" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path d="M2 5h14M2 9h14M2 13h14" stroke="currentColor" stroke-width="1.6"/></svg>
        <span class="menu-toggle__text">Menu</span>
      </button>

      <nav class="site-nav" id="site-nav" aria-label="Navigation principale">
        <ul class="site-nav__list" role="list">
          ${links}
          <li>
            <a class="site-nav__link site-nav__fav" href="collection.html?vue=favoris">
              ${HEART_ICON}
              Favoris
              <span class="fav-count"><span data-fav-count>0</span><span class="visually-hidden"> œuvres</span></span>
            </a>
          </li>
        </ul>
      </nav>
    </div>`;
}

function renderSiteFooter() {
  const footer = document.querySelector("[data-site-footer]");
  if (!footer) return;

  const roomLinks = typeof ROOMS === "undefined" ? "" : ROOMS.map(function (room) {
    return `<li><a href="room.html?id=${room.id}">${room.title}</a></li>`;
  }).join("");

  const museumLinks = FOOTER_MUSEUM_LINKS.map(function (link) {
    return `<li><a href="${link.href}">${link.label}</a></li>`;
  }).join("");

  footer.innerHTML = `
    <div class="container">
      <div class="site-footer__top">
        <div class="site-footer__brand">
          <p class="brand__name"><span lang="en">MUSEUM</span> <span class="brand__year">2046</span></p>
          <p class="site-footer__slogan" lang="en">Discover Yesterday. Explore Tomorrow. Inspire Humanity.</p>
        </div>
        <nav aria-labelledby="footer-rooms-title">
          <h2 class="site-footer__heading" id="footer-rooms-title">Les salles</h2>
          <ul class="site-footer__links" role="list">${roomLinks}</ul>
        </nav>
        <nav aria-labelledby="footer-museum-title">
          <h2 class="site-footer__heading" id="footer-museum-title">Le musée</h2>
          <ul class="site-footer__links" role="list">${museumLinks}</ul>
        </nav>
      </div>
      <div class="site-footer__bottom">
        <p>Créé pour La Nuit de l’Info 2026, défi « Créer votre musée des réussites de l’Humanité ».</p>
        <p>Les projections 2027–2046 sont des fictions inspirées de la recherche actuelle.</p>
      </div>
    </div>`;
}

/* A hidden zone read aloud by screen readers when something changes
   (for example "Ajouté à vos favoris"). Use: announce("text") */
function renderAnnouncer() {
  const zone = document.createElement("div");
  zone.className = "visually-hidden";
  zone.setAttribute("aria-live", "polite");
  zone.setAttribute("data-announcer", "");
  document.body.appendChild(zone);
}

function announce(message) {
  const zone = document.querySelector("[data-announcer]");
  if (!zone) return;
  zone.textContent = "";
  /* Small delay so screen readers notice the new text */
  setTimeout(function () {
    zone.textContent = message;
  }, 60);
}

/* This file is loaded with "defer": the page is already read,
   so we can write the header and footer right away. */
renderSiteHeader();
renderSiteFooter();
renderAnnouncer();
