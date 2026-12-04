/* =========================================================
   MUSEUM 2046 — credits.js
   Lists every photo of the museum with its author and licence
   (credits.html). The list is built from data/exhibitions.js,
   so a new photo appears here automatically.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  const list = document.querySelector("[data-credits]");
  if (!isDataLoaded()) {
    showError(list, LABELS.dataMissing);
    return;
  }

  /* Every photo once: exhibit photos, then room covers not used elsewhere */
  const items = sortByYear(EXHIBITIONS.filter(function (exhibit) {
    return exhibit.image;
  })).map(function (exhibit) {
    const kind = PHOTO_KINDS[exhibit.imageKind];
    return {
      art: createArtwork(exhibit),
      title: exhibit.title,
      note: kind && exhibit.imageNote ? kind + " : " + exhibit.imageNote + "." : "",
      image: exhibit.image,
      credit: exhibit.imageCredit,
      source: exhibit.imageSource
    };
  });
  ROOMS.forEach(function (room) {
    const alreadyListed = items.some(function (item) { return room.cover && item.image === room.cover.image; });
    if (room.cover && !alreadyListed) {
      items.push({
        art: createRoomArtwork(room),
        title: getRoomName(room) + " : " + room.title,
        note: "Photo de couverture de la salle.",
        image: room.cover.image,
        credit: room.cover.credit,
        source: room.cover.source
      });
    }
  });

  list.innerHTML = items.map(function (item) {
    const source = item.source
      ? `<a class="text-link" href="${escapeHTML(item.source)}" target="_blank" rel="noopener">Voir la photo et sa licence<span class="visually-hidden"> ${LABELS.newTab}</span></a>`
      : "";
    return `
      <li class="credit">
        <div class="credit__art artwork">${item.art}</div>
        <div>
          <h3 class="credit__title">${escapeHTML(item.title)}</h3>
          ${item.note ? `<p class="credit__note">${escapeHTML(item.note)}</p>` : ""}
          <p class="credit__author">${escapeHTML(item.credit || "")}</p>
          ${source}
        </div>
      </li>`;
  }).join("");
});
