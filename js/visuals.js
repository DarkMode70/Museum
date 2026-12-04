/* =========================================================
   MUSEUM 2046 — visuals.js
   Draws the artwork of each room and exhibit as an SVG image.
   No image files are needed: the drawing is generated from the
   exhibit's id, so the same exhibit always gets the same artwork.

   Main function to use:
     createArtwork(exhibit)   -> HTML string for an exhibit
     createRoomArtwork(room)  -> HTML string for a whole room
   ========================================================= */

/* Seeded random numbers.
   You do not need to understand the maths: give it a text,
   it returns a function that produces the same "random" numbers
   every time for that text. */
function createRandom(seedText) {
  let hash = 1779033703 ^ seedText.length;
  for (let i = 0; i < seedText.length; i++) {
    hash = Math.imul(hash ^ seedText.charCodeAt(i), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }
  let state = hash >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Each SVG needs unique ids for its gradients */
let artworkCounter = 0;

/* Short helper: round numbers so the SVG code stays small */
function round(value) {
  return Math.round(value * 10) / 10;
}

/* ---------- The five motifs (one per room) ---------- */

/* Santé: a double helix, like DNA */
function drawHelix(random, color) {
  const centerY = 250 + (random() - 0.5) * 80;
  const amplitude = 70 + random() * 50;
  const frequency = 0.012 + random() * 0.008;
  const phase = random() * Math.PI * 2;
  let shapes = "";

  for (let x = -20; x <= 820; x += 16) {
    const angle = x * frequency + phase;
    const y1 = centerY + Math.sin(angle) * amplitude;
    const y2 = centerY - Math.sin(angle) * amplitude;
    const depth = (Math.cos(angle) + 1) / 2; // 0 = back, 1 = front

    shapes += `<line x1="${x}" y1="${round(y1)}" x2="${x}" y2="${round(y2)}" stroke="${color}" stroke-opacity="${round(0.08 + depth * 0.18)}" stroke-width="1.2"/>`;
    shapes += `<circle cx="${x}" cy="${round(y1)}" r="${round(2 + depth * 4)}" fill="${color}" fill-opacity="${round(0.35 + depth * 0.65)}"/>`;
    shapes += `<circle cx="${x}" cy="${round(y2)}" r="${round(2 + (1 - depth) * 4)}" fill="#F3F5FB" fill-opacity="${round(0.25 + (1 - depth) * 0.6)}"/>`;
  }
  return shapes;
}

/* Technologie: a neural network of connected nodes */
function drawNetwork(random, color) {
  const columns = 4 + Math.floor(random() * 2);
  const layers = [];
  let shapes = "";

  for (let c = 0; c < columns; c++) {
    const count = 3 + Math.floor(random() * 4);
    const x = 110 + (c * 580) / (columns - 1);
    const nodes = [];
    for (let n = 0; n < count; n++) {
      nodes.push({ x: x, y: 250 + (n - (count - 1) / 2) * (70 + random() * 14) });
    }
    layers.push(nodes);
  }

  for (let c = 0; c < layers.length - 1; c++) {
    layers[c].forEach(function (from) {
      layers[c + 1].forEach(function (to) {
        const strength = random();
        if (strength > 0.25) {
          shapes += `<line x1="${round(from.x)}" y1="${round(from.y)}" x2="${round(to.x)}" y2="${round(to.y)}" stroke="${strength > 0.85 ? color : "#8DB5FF"}" stroke-opacity="${round(strength > 0.85 ? 0.8 : strength * 0.3)}" stroke-width="${strength > 0.85 ? 1.6 : 1}"/>`;
        }
      });
    });
  }

  layers.forEach(function (nodes) {
    nodes.forEach(function (node) {
      const lit = random() > 0.6;
      shapes += `<circle cx="${round(node.x)}" cy="${round(node.y)}" r="${lit ? 9 : 6}" fill="${lit ? color : "#0A1126"}" stroke="${color}" stroke-width="1.5"/>`;
    });
  });
  return shapes;
}

/* Environnement: topographic contour lines */
function drawContours(random, color) {
  const centerX = 260 + random() * 280;
  const centerY = 200 + random() * 100;
  const waves = [random() * 6, random() * 6, random() * 6];
  let shapes = "";

  for (let ring = 1; ring <= 13; ring++) {
    const baseRadius = ring * 26;
    let path = "";
    for (let step = 0; step <= 72; step++) {
      const angle = (step / 72) * Math.PI * 2;
      const wobble =
        Math.sin(angle * 3 + waves[0]) * ring * 2.2 +
        Math.sin(angle * 5 + waves[1]) * ring * 1.1 +
        Math.cos(angle * 2 + waves[2]) * ring * 1.6;
      const radius = baseRadius + wobble;
      const x = centerX + Math.cos(angle) * radius * 1.35;
      const y = centerY + Math.sin(angle) * radius;
      path += (step === 0 ? "M" : "L") + round(x) + " " + round(y) + " ";
    }
    const highlighted = ring % 4 === 0;
    shapes += `<path d="${path}Z" fill="none" stroke="${highlighted ? color : "#F3F5FB"}" stroke-opacity="${highlighted ? 0.85 : 0.16}" stroke-width="${highlighted ? 1.8 : 1}"/>`;
  }
  return shapes;
}

/* Transport: flowing trajectories */
function drawTrajectories(random, color) {
  const lines = 16;
  const focusY = 140 + random() * 220;
  const highlight = Math.floor(random() * lines);
  let shapes = "";

  for (let i = 0; i < lines; i++) {
    const startY = 20 + (i * 460) / (lines - 1);
    const endY = focusY + (i - lines / 2) * (6 + random() * 4);
    const control1 = 240 + random() * 80;
    const control2 = 520 + random() * 80;
    const isHighlight = i === highlight;
    shapes += `<path d="M-20 ${round(startY)} C ${round(control1)} ${round(startY)}, ${round(control2)} ${round(endY)}, 820 ${round(endY)}" fill="none" stroke="${isHighlight ? color : "#8DB5FF"}" stroke-opacity="${isHighlight ? 0.95 : 0.22}" stroke-width="${isHighlight ? 2.4 : 1}"/>`;
    if (isHighlight) {
      shapes += `<circle cx="690" cy="${round(endY + (startY - endY) * 0.04)}" r="7" fill="${color}"/>`;
    }
  }
  return shapes;
}

/* Société: a constellation of connected people */
function drawConstellation(random, color) {
  const points = [];
  let shapes = "";

  for (let i = 0; i < 42; i++) {
    points.push({ x: 40 + random() * 720, y: 40 + random() * 420, size: random() });
  }

  points.forEach(function (point) {
    const neighbours = points
      .filter(function (other) {
        return other !== point;
      })
      .sort(function (a, b) {
        return Math.hypot(a.x - point.x, a.y - point.y) - Math.hypot(b.x - point.x, b.y - point.y);
      })
      .slice(0, 2);

    neighbours.forEach(function (other) {
      shapes += `<line x1="${round(point.x)}" y1="${round(point.y)}" x2="${round(other.x)}" y2="${round(other.y)}" stroke="#F3F5FB" stroke-opacity="0.18" stroke-width="1"/>`;
    });
  });

  points.forEach(function (point) {
    const isStar = point.size > 0.8;
    shapes += `<circle cx="${round(point.x)}" cy="${round(point.y)}" r="${isStar ? 6 : round(1.5 + point.size * 2.5)}" fill="${isStar ? color : "#F3F5FB"}" fill-opacity="${isStar ? 1 : 0.7}"/>`;
  });
  return shapes;
}

/* Collection insolite: tilted orbits with small travelling bodies */
function drawOrbits(random, color) {
  const centerX = 300 + random() * 200;
  const centerY = 220 + random() * 60;
  const tilt = -25 + random() * 50;
  let shapes = `<g transform="rotate(${round(tilt)} ${round(centerX)} ${round(centerY)})">`;

  for (let i = 1; i <= 6; i++) {
    const rx = 60 + i * 52;
    const ry = rx * (0.32 + random() * 0.12);
    const highlighted = i === 3 || i === 5;
    shapes += `<ellipse cx="${round(centerX)}" cy="${round(centerY)}" rx="${round(rx)}" ry="${round(ry)}" fill="none" stroke="${highlighted ? color : "#F3F5FB"}" stroke-opacity="${highlighted ? 0.8 : 0.16}" stroke-width="${highlighted ? 1.6 : 1}"${highlighted ? "" : ' stroke-dasharray="2 6"'}/>`;
    const angle = random() * Math.PI * 2;
    const bodyX = centerX + Math.cos(angle) * rx;
    const bodyY = centerY + Math.sin(angle) * ry;
    shapes += `<circle cx="${round(bodyX)}" cy="${round(bodyY)}" r="${highlighted ? 7 : 3.5}" fill="${highlighted ? color : "#F3F5FB"}"/>`;
  }
  shapes += `<circle cx="${round(centerX)}" cy="${round(centerY)}" r="16" fill="${color}" fill-opacity="0.9"/>`;
  shapes += `<circle cx="${round(centerX)}" cy="${round(centerY)}" r="30" fill="none" stroke="${color}" stroke-opacity="0.35"/>`;
  return shapes + "</g>";
}

const MOTIFS = {
  helix: drawHelix,
  network: drawNetwork,
  contours: drawContours,
  trajectories: drawTrajectories,
  constellation: drawConstellation,
  orbits: drawOrbits
};

/* Builds the full SVG: background glow + motif (+ hologram lines
   for fictional projections, as an extra visual hint) */
function buildSvg(seed, motif, color, isProjection) {
  const random = createRandom(seed);
  const id = "art-" + artworkCounter++;
  const glowX = round(20 + random() * 60);
  const glowY = round(20 + random() * 60);
  const drawMotif = MOTIFS[motif] || drawConstellation;

  const hologram = isProjection
    ? `<rect width="800" height="500" fill="url(#${id}-lines)"/>`
    : "";

  return `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="${id}-glow" cx="${glowX}%" cy="${glowY}%" r="70%">
        <stop offset="0" stop-color="${color}" stop-opacity="0.38"/>
        <stop offset="0.55" stop-color="#121C3D" stop-opacity="0.5"/>
        <stop offset="1" stop-color="#050814" stop-opacity="0"/>
      </radialGradient>
      <pattern id="${id}-lines" width="800" height="6" patternUnits="userSpaceOnUse">
        <rect width="800" height="1" fill="#8DB5FF" fill-opacity="0.09"/>
      </pattern>
    </defs>
    <rect width="800" height="500" fill="#070B1C"/>
    <rect width="800" height="500" fill="url(#${id}-glow)"/>
    ${drawMotif(random, color)}
    ${hologram}
  </svg>`;
}

/* The generated artwork of an exhibit (always available, even offline) */
function createGeneratedArtwork(exhibit) {
  const room = findRoom(exhibit.room);
  const color = room ? room.color : "#4C8DFF";
  const motif = room ? room.motif : "constellation";
  return buildSvg(exhibit.id, motif, color, exhibit.type === "projection");
}

/* Small labels shown on photos that are not the achievement itself */
const PHOTO_KINDS = {
  inspiration: "Photo d’inspiration",
  illustration: "Photo d’illustration"
};

/* Artwork for one exhibit.
   If the exhibit has a photo (exhibit.image), the photo is used.
   data-fallback-for tells main.js which artwork to show instead
   if the photo cannot load (for example without internet). */
function createArtwork(exhibit) {
  if (exhibit.image) {
    const chip = PHOTO_KINDS[exhibit.imageKind]
      ? `<span class="photo-chip photo-chip--${exhibit.imageKind}" aria-hidden="true">${PHOTO_KINDS[exhibit.imageKind]}</span>`
      : "";
    return `<img src="${escapeHTML(exhibit.image)}" alt="${escapeHTML(exhibit.imageAlt || "")}" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback-for="${escapeHTML(exhibit.id)}">${chip}`;
  }
  return createGeneratedArtwork(exhibit);
}

/* The generated artwork of a room (always available, even offline) */
function createGeneratedRoomArtwork(room) {
  return buildSvg("salle-" + room.id, room.motif, room.color, false);
}

/* Artwork for a whole room: its cover photo, or the generated artwork */
function createRoomArtwork(room) {
  if (room.cover && room.cover.image) {
    return `<img src="${escapeHTML(room.cover.image)}" alt="${escapeHTML(room.cover.alt || "")}" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback-room="${escapeHTML(room.id)}">`;
  }
  return createGeneratedRoomArtwork(room);
}
