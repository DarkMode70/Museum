/* =========================================================
   MUSEUM 2046 — game.js
   « Pingu : la dernière mémoire de 2046 »
   A platform game where the web page IS the game world.

   How it works (simple version):
   1. Each level is written in HTML, in a <template> of index.html.
   2. To start a level, the template is copied into the game world.
   3. We read the box of every element (position and size in the page)
      and give it a role: <div> = platform or obstacle, <span> = object,
      <button> = switch, <li> = stepping stone, <form> = terminal...
   4. 60 times per second (requestAnimationFrame) we move Pingu,
      check what he touches, and update the page.
   ========================================================= */

(function () {
  "use strict";

  /* ---------- 1. Settings (change them to tune the game) ---------- */
  const CONFIG = {
    viewWidth: 960,          // size of one screen of the world, in pixels
    viewHeight: 540,
    gravity: 2000,           // pixels per second², pulls Pingu down
    runSpeed: 250,           // maximum walking speed
    acceleration: 2200,
    friction: 2800,
    jumpVelocity: 720,       // jump strength (about 130 px high)
    maxFallSpeed: 900,
    coyoteTime: 0.09,        // you can still jump just after leaving a ledge
    jumpBuffer: 0.12,        // a jump pressed just before landing still counts
    stepUp: 20,              // Pingu climbs small steps (switches) by walking
    fallLimit: 640,          // below this, Pingu fell into a hole
    energy: 3,
    player: { width: 34, height: 44 },

    /* OFFICIAL MASCOT: put the official Pingu image in assets/images/
       and write its path here, for example "assets/images/pingu-officiel.png".
       Empty = temporary Pingu drawn with HTML <span> elements. */
    pinguImage: ""
  };

  const LEVEL_IDS = ["niveau-1", "niveau-2", "niveau-3"];
  const GARDEN_ORDER = ["soleil", "vent", "eau"];
  const SOUND_KEY = "museum2046-son";
  const RECORD_KEY = "museum2046-pingu-record";

  /* ---------- 2. Elements of the page ---------- */
  const root = document.querySelector("[data-game]");
  if (!root) return;

  const ui = {
    viewport: root.querySelector("[data-game-viewport]"),
    stage: root.querySelector("[data-game-stage]"),
    world: root.querySelector("[data-game-world]"),
    overlay: root.querySelector("[data-game-overlay]"),
    panel: root.querySelector("[data-game-panel]"),
    banner: root.querySelector("[data-game-banner]"),
    message: root.querySelector("[data-game-message]"),
    level: root.querySelector("[data-hud-level]"),
    score: root.querySelector("[data-hud-score]"),
    items: root.querySelector("[data-hud-items]"),
    itemsLabel: root.querySelector("[data-hud-items-label]"),
    energy: root.querySelector("[data-hud-energy]"),
    cores: root.querySelector("[data-hud-cores]"),
    progress: root.querySelector("[data-hud-progress]"),
    pause: root.querySelector("[data-game-pause]"),
    restart: root.querySelector("[data-game-restart]"),
    sound: root.querySelector("[data-game-sound]"),
    inventory: document.querySelector("[data-game-inventory]"),
    tags: document.querySelector("[data-game-tags]")
  };

  /* ---------- 3. Game state ---------- */
  const state = {
    status: "intro",   // intro, playing, paused, terminal, transition, gameover, done
    levelIndex: 0,
    score: 0,
    levelStartScore: 0,
    energy: CONFIG.energy,
    cores: 0,
    muted: false,
    time: 0
  };

  const input = { left: false, right: false, jumpHeld: false };

  const player = {
    x: 0, y: 0, vx: 0, vy: 0,
    w: CONFIG.player.width, h: CONFIG.player.height,
    onGround: false, ground: null, lastGround: null,
    coyote: 0, jumpBuffer: 0, jumpCut: false,
    dir: 1, invulnerable: 0, hurtTimer: 0,
    respawn: { x: 60, y: 436 },
    el: null, view: ""
  };

  let level = null;           // everything about the current level
  let frameId = null;         // requestAnimationFrame id
  let lastTime = null;
  let cameraX = 0;
  let scale = 1;
  let levelEvents = null;     // AbortController: removes the listeners of a level
  let bannerTimer = null;
  let messageLock = 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const introHTML = ui.panel.innerHTML; // the start panel, kept to show it again later

  /* ---------- 4. Small helpers ---------- */
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function playerBox(margin) {
    const m = margin || 0;
    return { x: player.x + m, y: player.y + m, w: player.w - m * 2, h: player.h - m * 2 };
  }

  /* The box of an element inside the game world, read from the page layout
     (offsetLeft/offsetTop are not affected by the zoom of the stage) */
  function measure(el) {
    let x = 0;
    let y = 0;
    let node = el;
    while (node && node !== ui.world) {
      x += node.offsetLeft;
      y += node.offsetTop;
      node = node.offsetParent;
    }
    return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight };
  }

  function setMessage(text, lockSeconds) {
    if (state.time < messageLock && !lockSeconds) return;
    ui.message.textContent = text;
    messageLock = lockSeconds ? state.time + lockSeconds : 0;
  }

  function readRecord() {
    try {
      return Number(localStorage.getItem(RECORD_KEY)) || 0;
    } catch (error) {
      return 0;
    }
  }

  /* ---------- 5. Sound (made by the browser, no audio file) ---------- */
  let audio = null;

  function beep(frequency, duration, type, slideTo, delay) {
    if (state.muted || !audio) return;
    const start = audio.currentTime + (delay || 0);
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type || "square";
    osc.frequency.setValueAtTime(frequency, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.045, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  const sounds = {
    jump: function () { beep(420, 0.12, "square", 760); },
    collect: function () { beep(880, 0.07, "square"); beep(1320, 0.1, "square", null, 0.07); },
    hurt: function () { beep(220, 0.28, "sawtooth", 80); },
    press: function () { beep(330, 0.06, "triangle"); beep(660, 0.08, "triangle", null, 0.06); },
    door: function () { beep(180, 0.35, "triangle", 520); },
    error: function () { beep(150, 0.22, "square"); },
    core: function () { [523, 659, 784, 1046].forEach(function (f, i) { beep(f, 0.16, "triangle", null, i * 0.11); }); }
  };

  function unlockAudio() {
    if (audio || !window.AudioContext) return;
    try {
      audio = new window.AudioContext();
    } catch (error) {
      audio = null;
    }
  }

  function setMuted(muted) {
    state.muted = muted;
    ui.sound.setAttribute("aria-pressed", String(muted));
    ui.sound.textContent = muted ? "Son : coupé" : "Son : activé";
    try {
      localStorage.setItem(SOUND_KEY, muted ? "off" : "on");
    } catch (error) {
      /* the choice is simply not remembered */
    }
  }

  /* ---------- 6. Pingu ---------- */
  function createPingu() {
    const el = document.createElement("div");
    el.className = "g-pingu is-idle";
    el.setAttribute("data-tag", "div");
    el.setAttribute("aria-hidden", "true");
    const parts = `<div class="g-pingu__inner">
        <span class="p-wing p-wing--back"></span>
        <span class="p-body"></span>
        <span class="p-belly"></span>
        <span class="p-eye p-eye--left"></span>
        <span class="p-eye p-eye--right"></span>
        <span class="p-beak"></span>
        <span class="p-scarf"></span>
        <span class="p-wing p-wing--front"></span>
        <span class="p-foot p-foot--back"></span>
        <span class="p-foot p-foot--front"></span>
      </div>`;
    el.innerHTML = parts;

    /* Official mascot image, if the team added one (see CONFIG.pinguImage) */
    if (CONFIG.pinguImage) {
      const image = document.createElement("img");
      image.className = "g-pingu__img";
      image.alt = "";
      image.src = CONFIG.pinguImage;
      image.addEventListener("load", function () {
        el.querySelector(".g-pingu__inner").replaceChildren(image);
      });
      image.addEventListener("error", function () {
        console.warn("Image de Pingu introuvable :", CONFIG.pinguImage);
      });
    }
    return el;
  }

  function setPinguView(view) {
    if (player.view === view) return;
    player.el.classList.remove("is-" + player.view);
    player.el.classList.add("is-" + view);
    player.view = view;
  }

  /* ---------- 7. Building a level from its <template> ---------- */
  function buildLevel(index) {
    const template = document.getElementById(LEVEL_IDS[index]);
    if (!template) {
      console.error("Niveau introuvable :", LEVEL_IDS[index]);
      return;
    }
    if (levelEvents) levelEvents.abort();
    levelEvents = new AbortController();
    const signal = levelEvents.signal;
    const data = template.dataset;

    /* Copy the HTML of the level into the world */
    ui.world.replaceChildren(template.content.cloneNode(true));
    ui.world.style.width = data.width + "px";
    ui.stage.dataset.theme = data.theme;

    /* Show the real tag name of every element (for the "show tags" mode) */
    ui.world.querySelectorAll("*").forEach(function (el) {
      const insideForm = el.closest("form") && el.tagName !== "FORM";
      if (insideForm || el.matches("summary, details > p")) return;
      el.setAttribute("data-tag", el.tagName.toLowerCase());
    });
    /* A closed <details> hides its own label: its <summary> shows it instead */
    ui.world.querySelectorAll("details").forEach(function (details) {
      details.removeAttribute("data-tag");
      details.querySelector("summary").setAttribute("data-tag", "details");
    });

    level = {
      index: index,
      data: data,
      width: Number(data.width),
      solids: [],
      hazards: [],
      items: [],
      clues: [],
      checkpoints: [],
      movers: [],
      blinkers: [],
      collected: 0,
      total: 0,
      core: null,
      archive: null,
      terminal: null,
      garden: { list: ui.world.querySelector("[data-garden]"), progress: 0, stones: [], rewarded: {} }
    };

    /* <div class="g-solid">, <li> stones: things Pingu can stand on */
    ui.world.querySelectorAll(".g-solid, .g-stones > li").forEach(function (el) {
      const solid = Object.assign({ el: el, active: true, dx: 0, dy: 0 }, measure(el));
      if (el.matches(".g-stones > li.is-fragile")) solid.fragile = { timer: 0, down: 0 };
      level.solids.push(solid);
    });

    /* <button class="g-switch">: switches are also small platforms */
    ui.world.querySelectorAll(".g-switch").forEach(function (button) {
      level.solids.push(Object.assign({ el: button, active: true, dx: 0, dy: 0, isSwitch: true }, measure(button)));
      button.addEventListener("click", function () {
        onSwitch(button);
      }, { signal: signal });
    });

    /* <div class="g-door">: walls until their switch opens them */
    ui.world.querySelectorAll(".g-door").forEach(function (door) {
      level.solids.push(Object.assign({ el: door, active: true, dx: 0, dy: 0, isDoor: true }, measure(door)));
    });

    /* <div class="g-hazard">: corrupted barriers, water, lasers */
    ui.world.querySelectorAll(".g-hazard").forEach(function (el) {
      const hazard = Object.assign({ el: el, active: true, dx: 0, dy: 0 }, measure(el));
      if (el.dataset.blink) {
        const times = el.dataset.blink.split(",").map(Number);
        hazard.blink = { on: times[0], off: times[1] };
        level.blinkers.push(hazard);
      }
      level.hazards.push(hazard);
    });

    /* Moving platforms and moving hazards (data-move="x" or "y") */
    level.solids.concat(level.hazards).forEach(function (entity) {
      const el = entity.el;
      if (!el.dataset.move) return;
      entity.move = {
        axis: el.dataset.move,
        range: Number(el.dataset.range) || 100,
        period: Number(el.dataset.period) || 3,
        baseX: entity.x,
        baseY: entity.y
      };
      level.movers.push(entity);
    });

    /* <span class="g-item">: objects to collect */
    ui.world.querySelectorAll(".g-item").forEach(function (el, i, all) {
      const name = el.dataset.name || data.itemName + " " + (i + 1) + "/" + all.length;
      level.items.push(Object.assign({ el: el, name: name, taken: false }, measure(el)));
    });
    level.total = level.items.length;

    /* <p class="g-clue">: clues on the walls */
    ui.world.querySelectorAll(".g-clue").forEach(function (el) {
      level.clues.push(Object.assign({ el: el, inside: false }, measure(el)));
    });

    ui.world.querySelectorAll(".g-checkpoint").forEach(function (el) {
      level.checkpoints.push(Object.assign({ el: el }, measure(el)));
    });

    const core = ui.world.querySelector(".g-core");
    if (core) level.core = Object.assign({ el: core, warned: 0 }, measure(core));

    /* <details>: the secret archive opens when Pingu touches it */
    const archive = ui.world.querySelector(".g-archive");
    if (archive) level.archive = Object.assign({ el: archive }, measure(archive));

    /* <form>: the terminal of the central archive */
    const terminal = ui.world.querySelector(".g-terminal");
    if (terminal) setupTerminal(terminal, signal);

    /* Pingu enters the world */
    player.el = createPingu();
    player.view = "idle";
    ui.world.appendChild(player.el);
    const startX = Number(data.start) || 60;
    player.respawn = { x: startX, y: 480 - player.h };
    player.invulnerable = 0;
    player.hurtTimer = 0;
    resetPlayer();

    state.energy = CONFIG.energy;
    state.levelStartScore = state.score;
    ui.itemsLabel.textContent = data.itemLabel;
    ui.level.textContent = "Niveau " + (index + 1) + " sur 3 : " + data.title;
    resetInventory();
    updateHud();
    cameraX = 0;
    render();
    showBanner("Niveau " + (index + 1) + " — " + data.title);
    setMessage("Objectif : " + data.objective, 4);
  }

  function resetPlayer() {
    player.x = player.respawn.x;
    player.y = player.respawn.y;
    player.vx = 0;
    player.vy = 0;
    player.onGround = false;
    player.ground = null;
    player.lastGround = null;
    player.coyote = 0;
    player.jumpBuffer = 0;
    player.onGround = true; // the respawn point is always on the floor
  }

  /* ---------- 8. Switches (<button>), garden and doors ---------- */
  function openDoor(id) {
    const door = level.solids.find(function (solid) { return solid.isDoor && solid.el.id === id; });
    if (!door || !door.active) return;
    door.active = false;
    door.el.classList.add("is-open");
    sounds.door();
  }

  /* Called by the real "click" event of the <button> when Pingu lands on it */
  function onSwitch(button) {
    if (button.getAttribute("aria-pressed") === "true") return;

    if (button.dataset.action === "open") {
      button.setAttribute("aria-pressed", "true");
      sounds.press();
      openDoor(button.dataset.target);
      state.score += 50;
      setMessage("Le bouton est activé : la porte de sécurité s’ouvre !", 3);
    }

    if (button.dataset.action === "garden") {
      const expected = GARDEN_ORDER[level.garden.progress];
      if (button.dataset.step === expected) {
        button.setAttribute("aria-pressed", "true");
        sounds.press();
        growGardenBridge();
        level.garden.progress += 1;
        /* Points only the first time each step is found (no points farming) */
        if (!level.garden.rewarded[button.dataset.step]) {
          level.garden.rewarded[button.dataset.step] = true;
          state.score += 50;
        }
        if (level.garden.progress === GARDEN_ORDER.length) {
          setMessage("Le soleil, le vent et l’eau travaillent ensemble : le pont végétal a poussé !", 4);
          sounds.door();
        } else {
          setMessage("Bonne énergie : une nouvelle pierre a poussé. Quelle est la suivante ?", 3);
        }
      } else {
        sounds.error();
        resetGarden();
        setMessage("Mauvais ordre : le jardin se fane. Relis l’énigme et recommence.", 3);
      }
    }
    updateHud();
  }

  /* Each correct switch adds a real <li> to the <ul> of the bridge */
  function growGardenBridge() {
    const list = level.garden.list;
    if (!list) return;
    const stone = document.createElement("li");
    stone.setAttribute("data-tag", "li");
    list.appendChild(stone);
    const solid = Object.assign({ el: stone, active: true, dx: 0, dy: 0 }, measure(stone));
    level.garden.stones.push(solid);
    level.solids.push(solid);
  }

  function resetGarden() {
    level.garden.progress = 0;
    level.garden.stones.forEach(function (solid) {
      solid.el.remove();
      level.solids.splice(level.solids.indexOf(solid), 1);
    });
    level.garden.stones = [];
    ui.world.querySelectorAll('.g-switch[data-action="garden"]').forEach(function (button) {
      button.setAttribute("aria-pressed", "false");
    });
  }

  /* ---------- 9. The <form> terminal ---------- */
  function setupTerminal(el, signal) {
    const form = el.querySelector("form");
    const field = form.querySelector("input");
    const feedback = form.querySelector(".g-terminal__feedback");
    level.terminal = Object.assign({ el: el, form: form, field: field, feedback: feedback, solved: false, dismissed: false }, measure(el));

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const value = field.value.trim();
      if (!/^\d{4}$/.test(value)) {
        field.setAttribute("aria-invalid", "true");
        feedback.textContent = "Le code doit contenir exactement 4 chiffres.";
        sounds.error();
        return;
      }
      if (value !== el.dataset.code) {
        field.setAttribute("aria-invalid", "true");
        feedback.textContent = "Code incorrect. Relisez les souvenirs de l’inventaire et l’archive cachée.";
        sounds.error();
        return;
      }
      field.removeAttribute("aria-invalid");
      feedback.textContent = "Accès autorisé : la porte de l’archive s’ouvre.";
      level.terminal.solved = true;
      state.score += 300;
      openDoor("porte-3");
      setTerminalEnabled(false);
      setMessage("Code accepté ! Le dernier noyau de mémoire t’attend derrière la porte.", 4);
      window.setTimeout(function () { exitTerminal(false); }, 900);
      updateHud();
    }, { signal: signal });

    /* The field accepts digits only. We read the physical key (event.code):
       on a French AZERTY keyboard, the top row gives é, è, à... without Shift,
       and the numeric keypad can be locked. Both still type the right digit. */
    field.addEventListener("keydown", function (event) {
      const match = /^(?:Digit|Numpad)(\d)$/.exec(event.code);
      if (!match || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      const start = field.selectionStart;
      const end = field.selectionEnd;
      if (field.value.length - (end - start) >= 4) return;
      field.setRangeText(match[1], start, end, "end");
      field.dispatchEvent(new Event("input", { bubbles: true }));
    }, { signal: signal });

    /* Anything else (a held jump key, letters, paste...) is removed at once */
    field.addEventListener("input", function () {
      const digits = field.value.replace(/\D/g, "").slice(0, 4);
      if (digits !== field.value) field.value = digits;
      field.removeAttribute("aria-invalid");
    }, { signal: signal });

    form.querySelector("[data-terminal-quit]").addEventListener("click", function () {
      exitTerminal(true);
    }, { signal: signal });
  }

  function setTerminalEnabled(enabled) {
    const terminal = level.terminal;
    terminal.form.querySelectorAll("input, button").forEach(function (control) {
      control.disabled = !enabled;
    });
    terminal.el.classList.toggle("is-active", enabled);
  }

  function enterTerminal() {
    state.status = "terminal";
    input.left = input.right = input.jumpHeld = false;
    player.vx = 0;
    setTerminalEnabled(true);
    level.terminal.field.value = ""; // starts empty, even if a key was still held
    level.terminal.field.removeAttribute("aria-invalid");
    level.terminal.feedback.textContent = "";
    level.terminal.field.focus({ preventScroll: true });
    setMessage("Terminal actif : tape le code puis Valider. Échap pour quitter le terminal.", 4);
  }

  function exitTerminal(dismissed) {
    if (!level || !level.terminal) return;
    if (!level.terminal.solved) setTerminalEnabled(false);
    level.terminal.dismissed = dismissed;
    if (state.status === "terminal") {
      state.status = "playing";
      ui.viewport.focus({ preventScroll: true });
      lastTime = null;
      startLoop();
    }
  }

  /* ---------- 10. Physics: moving and colliding with the DOM boxes ---------- */
  function updateMovers(dt) {
    level.movers.forEach(function (entity) {
      const move = entity.move;
      const offset = (1 - Math.cos((state.time / move.period) * Math.PI * 2)) / 2 * move.range;
      const oldX = entity.x;
      const oldY = entity.y;
      if (move.axis === "x") entity.x = move.baseX + offset;
      else entity.y = move.baseY + offset;
      entity.dx = entity.x - oldX;
      entity.dy = entity.y - oldY;
      entity.el.style.transform = move.axis === "x"
        ? "translateX(" + offset.toFixed(1) + "px)"
        : "translateY(" + offset.toFixed(1) + "px)";
    });

    level.blinkers.forEach(function (hazard) {
      const cycle = hazard.blink.on + hazard.blink.off;
      const on = (state.time % cycle) < hazard.blink.on;
      if (on !== hazard.active) {
        hazard.active = on;
        hazard.el.classList.toggle("is-off", !on);
      }
    });

    /* Fragile stones fall after Pingu stands on them, then come back */
    level.solids.forEach(function (solid) {
      if (!solid.fragile) return;
      const f = solid.fragile;
      if (solid.active && player.onGround && player.ground === solid) {
        f.timer += dt;
        solid.el.classList.add("is-shaking");
        if (f.timer > 0.55) {
          solid.active = false;
          f.down = 0;
          solid.el.classList.remove("is-shaking");
          solid.el.classList.add("is-fallen");
        }
      } else if (solid.active) {
        f.timer = Math.max(0, f.timer - dt);
        if (f.timer === 0) solid.el.classList.remove("is-shaking");
      } else {
        f.down += dt;
        if (f.down > 2.6) {
          solid.active = true;
          f.timer = 0;
          solid.el.classList.remove("is-fallen");
        }
      }
    });
  }

  function activeSolids() {
    return level.solids.filter(function (solid) { return solid.active; });
  }

  function movePlayer(dt) {
    /* Standing on a moving platform: it carries Pingu */
    if (player.onGround && player.ground && player.ground.active) {
      player.x += player.ground.dx;
      player.y += player.ground.dy;
    }

    /* Horizontal speed from the controls */
    const controllable = state.status === "playing";
    const direction = controllable ? (input.right ? 1 : 0) - (input.left ? 1 : 0) : 0;
    if (direction !== 0) {
      player.vx += direction * CONFIG.acceleration * dt;
      player.vx = clamp(player.vx, -CONFIG.runSpeed, CONFIG.runSpeed);
      player.dir = direction;
    } else {
      const slow = CONFIG.friction * dt;
      player.vx = Math.abs(player.vx) <= slow ? 0 : player.vx - Math.sign(player.vx) * slow;
    }

    /* Jump (with a little tolerance before landing and after leaving a ledge) */
    player.jumpBuffer -= dt;
    if (controllable && player.jumpBuffer > 0 && player.coyote > 0) {
      player.vy = -CONFIG.jumpVelocity;
      player.jumpBuffer = 0;
      player.coyote = 0;
      player.onGround = false;
      player.jumpCut = false;
      sounds.jump();
    }
    /* Releasing the jump key early makes a smaller jump */
    if (!input.jumpHeld && player.vy < -200 && !player.jumpCut) {
      player.vy *= 0.55;
      player.jumpCut = true;
    }

    player.vy = Math.min(player.vy + CONFIG.gravity * dt, CONFIG.maxFallSpeed);
    const solids = activeSolids();
    const wasOnGround = player.onGround;

    /* Move on X, then push Pingu out of any element he entered */
    player.x = clamp(player.x + player.vx * dt, 0, level.width - player.w);
    solids.forEach(function (solid) {
      if (!overlaps(playerBox(), solid)) return;
      const feet = player.y + player.h;
      if (wasOnGround && feet - solid.y <= CONFIG.stepUp && feet - solid.y > 0) {
        player.y = solid.y - player.h; // small step: climb it
        return;
      }
      if (player.x + player.w / 2 < solid.x + solid.w / 2) player.x = solid.x - player.w;
      else player.x = solid.x + solid.w;
      player.vx = 0;
    });

    /* Move on Y, then land on top of elements or bump the head */
    player.lastGround = player.onGround ? player.ground : null;
    player.onGround = false;
    player.ground = null;
    player.y += player.vy * dt;
    solids.forEach(function (solid) {
      if (!overlaps(playerBox(), solid)) return;
      if (player.vy >= 0 || solid.dy < 0) {
        player.y = solid.y - player.h;
        player.vy = 0;
        player.onGround = true;
        player.ground = solid;
      } else {
        player.y = solid.y + solid.h;
        player.vy = 0;
      }
    });

    player.coyote = player.onGround ? CONFIG.coyoteTime : player.coyote - dt;
  }

  /* ---------- 11. What Pingu touches ---------- */
  function checkInteractions() {
    const box = playerBox();

    /* Landing on a <button>: we send it a real click */
    if (player.onGround && player.ground && player.ground.isSwitch && player.lastGround !== player.ground) {
      player.ground.el.click();
    }

    level.items.forEach(function (item) {
      if (item.taken || !overlaps(box, item)) return;
      item.taken = true;
      item.el.classList.add("is-collected");
      level.collected += 1;
      state.score += 100;
      sounds.collect();
      addToInventory(item.name);
      if (level.collected === level.total) {
        level.core.el.classList.add("is-ready");
        setMessage("Tous les objets sont réunis : le noyau de mémoire s’allume !", 3);
      } else {
        setMessage(item.name + " récupéré.", 2);
      }
      updateHud();
    });

    level.clues.forEach(function (clue) {
      const near = overlaps(box, { x: clue.x - 40, y: clue.y - 120, w: clue.w + 80, h: clue.h + 400 });
      if (near && !clue.inside) {
        clue.el.classList.add("is-read");
        setMessage("Indice : " + clue.el.textContent.trim(), 3);
      }
      clue.inside = near;
    });

    level.checkpoints.forEach(function (checkpoint) {
      if (checkpoint.el.classList.contains("is-active")) return;
      if (!overlaps(box, { x: checkpoint.x - 10, y: checkpoint.y, w: checkpoint.w + 20, h: checkpoint.h })) return;
      checkpoint.el.classList.add("is-active");
      player.respawn = { x: checkpoint.x, y: checkpoint.y + checkpoint.h - player.h };
      sounds.press();
      setMessage("Point de sauvegarde activé : Pingu repartira d’ici.", 2);
    });

    if (level.archive && !level.archive.el.open && overlaps(box, level.archive)) {
      level.archive.el.open = true;
      state.score += 50;
      sounds.door();
      setMessage("Archive cachée ouverte : " + level.archive.el.querySelector("p").textContent, 5);
      updateHud();
    }

    const terminal = level.terminal;
    if (terminal && !terminal.solved) {
      const atTerminal = overlaps(box, terminal) && player.onGround;
      if (!atTerminal) {
        terminal.dismissed = false;
      } else if (!terminal.dismissed && state.status === "playing") {
        if (level.collected < level.total) {
          setMessage("Le terminal attend les trois souvenirs dorés.", 2);
          terminal.dismissed = true;
        } else {
          enterTerminal();
        }
      }
    }

    /* Hazards (a small margin keeps the game fair) */
    if (player.invulnerable <= 0) {
      const hit = level.hazards.some(function (hazard) {
        return hazard.active && overlaps(playerBox(5), hazard);
      });
      if (hit) hurt("Aïe ! Pingu a touché un obstacle corrompu.");
    }

    if (player.y > CONFIG.fallLimit) {
      if (player.invulnerable > 0) resetPlayer();
      else hurt("Pingu est tombé ! Il revient au dernier point de sauvegarde.");
    }

    if (level.core && overlaps(box, level.core) && state.status === "playing") {
      if (level.collected >= level.total) {
        completeLevel();
      } else if (state.time > level.core.warned) {
        level.core.warned = state.time + 3;
        const missing = level.total - level.collected;
        setMessage("Le noyau est éteint : il manque encore " + missing + " " + (missing > 1 ? "objets" : "objet") + ".", 3);
      }
    }
  }

  function hurt(text) {
    state.energy -= 1;
    sounds.hurt();
    player.invulnerable = 1.3;
    player.hurtTimer = 0.7;
    updateHud();
    if (state.energy <= 0) {
      gameOver();
      return;
    }
    resetPlayer();
    setMessage(text, 3);
  }

  /* ---------- 12. Main loop (requestAnimationFrame) ---------- */
  function startLoop() {
    if (frameId === null) frameId = window.requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (frameId !== null) window.cancelAnimationFrame(frameId);
    frameId = null;
    lastTime = null;
  }

  function loop(now) {
    frameId = null;
    if (!level || ["playing", "terminal", "transition"].indexOf(state.status) === -1) return;
    const dt = lastTime === null ? 1 / 60 : Math.min((now - lastTime) / 1000, 1 / 30);
    lastTime = now;
    step(dt);
    render();
    frameId = window.requestAnimationFrame(loop);
  }

  /* One step of the game: also used by the automatic tests */
  function step(dt) {
    state.time += dt;
    player.invulnerable -= dt;
    player.hurtTimer -= dt;
    updateMovers(dt);
    movePlayer(dt);
    if (state.status === "playing") checkInteractions();
  }

  function render() {
    /* Camera follows Pingu */
    const target = clamp(player.x - CONFIG.viewWidth * 0.4, 0, Math.max(0, level.width - CONFIG.viewWidth));
    cameraX = reducedMotion.matches ? target : cameraX + (target - cameraX) * 0.18;
    if (Math.abs(target - cameraX) < 0.5) cameraX = target;
    ui.world.style.transform = "translate3d(" + (-cameraX).toFixed(1) + "px, 0, 0)";

    player.el.style.transform = "translate3d(" + player.x.toFixed(1) + "px, " + player.y.toFixed(1) + "px, 0)";
    player.el.style.setProperty("--dir", player.dir);

    let view = "idle";
    if (state.status === "transition") view = "victory";
    else if (player.hurtTimer > 0) view = "hurt";
    else if (!player.onGround) view = player.vy < 0 ? "jumping" : "falling";
    else if (Math.abs(player.vx) > 20) view = "running";
    setPinguView(view);

    const start = Number(level.data.start) || 60;
    const end = level.core ? level.core.x : level.width;
    ui.progress.style.width = clamp((player.x - start) / (end - start), 0, 1) * 100 + "%";
  }

  /* ---------- 13. HUD, inventory, banner, overlays ---------- */
  function updateHud() {
    ui.score.textContent = state.score;
    if (level) ui.items.textContent = level.collected + "/" + level.total;
    ui.energy.querySelectorAll("span").forEach(function (bar, i) {
      bar.classList.toggle("is-empty", i >= state.energy);
    });
    ui.energy.setAttribute("aria-label", "Énergie : " + Math.max(0, state.energy) + " sur " + CONFIG.energy);
    ui.cores.querySelectorAll("span").forEach(function (core, i) {
      core.classList.toggle("is-restored", i < state.cores);
    });
    ui.cores.setAttribute("aria-label", "Noyaux de mémoire restaurés : " + state.cores + " sur 3");
  }

  function resetInventory() {
    ui.inventory.innerHTML = '<li class="is-empty">Aucun objet pour l’instant.</li>';
  }

  function addToInventory(name) {
    const empty = ui.inventory.querySelector(".is-empty");
    if (empty) empty.remove();
    const item = document.createElement("li");
    item.textContent = name;
    ui.inventory.appendChild(item);
  }

  function showBanner(text) {
    window.clearTimeout(bannerTimer);
    ui.banner.textContent = text;
    ui.banner.classList.remove("is-hidden");
    bannerTimer = window.setTimeout(function () { ui.banner.classList.add("is-hidden"); }, 3200);
  }

  function showOverlay(html, focusSelector) {
    ui.panel.innerHTML = html;
    ui.overlay.hidden = false;
    root.classList.add("has-overlay");
    const target = ui.panel.querySelector(focusSelector || "button");
    if (target) target.focus({ preventScroll: true });
  }

  function hideOverlay() {
    ui.overlay.hidden = true;
    root.classList.remove("has-overlay");
  }

  /* Back to the start panel (after the victory, when the player goes back to the museum) */
  function showIntro() {
    stopLoop();
    state.status = "intro";
    state.score = 0;
    state.cores = 0;
    state.levelIndex = 0;
    buildLevel(0);
    window.clearTimeout(bannerTimer);
    ui.banner.classList.add("is-hidden");
    ui.pause.disabled = true;
    ui.restart.disabled = true;
    ui.pause.textContent = "Pause";
    ui.panel.innerHTML = introHTML;
    ui.overlay.hidden = false;
    root.classList.add("has-overlay");
  }

  function setPlaying() {
    hideOverlay();
    state.status = "playing";
    ui.pause.disabled = false;
    ui.restart.disabled = false;
    ui.pause.textContent = "Pause";
    ui.viewport.focus({ preventScroll: true });
    lastTime = null;
    startLoop();
  }

  /* ---------- 14. Game flow ---------- */
  function startAdventure() {
    unlockAudio();
    state.score = 0;
    state.cores = 0;
    state.levelIndex = 0;
    buildLevel(0);
    setPlaying();
    ui.viewport.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" });
  }

  function restartLevel() {
    state.score = state.levelStartScore;
    buildLevel(state.levelIndex);
    setPlaying();
  }

  function pauseGame() {
    if (state.status !== "playing") return;
    state.status = "paused";
    stopLoop();
    ui.pause.textContent = "Reprendre";
    showOverlay(`
      <p class="game-panel__kicker">Jeu en pause</p>
      <h3 class="game-panel__title">Pingu attend</h3>
      <p class="game-panel__text">Prends ton temps : le musée ne bouge plus.</p>
      <div class="game-panel__actions">
        <button type="button" class="btn btn--primary" data-game-resume>Reprendre</button>
        <button type="button" class="btn btn--ghost" data-game-restart-panel>Recommencer le niveau</button>
        <a class="btn btn--ghost" href="#salles" data-game-museum>Retourner au musée</a>
      </div>`);
  }

  function resumeGame() {
    if (state.status !== "paused") return;
    setPlaying();
  }

  function gameOver() {
    state.status = "gameover";
    stopLoop();
    ui.pause.disabled = true;
    showOverlay(`
      <p class="game-panel__kicker">Mémoire instable</p>
      <h3 class="game-panel__title">Pingu n’a plus d’énergie</h3>
      <p class="game-panel__text">Recommence cette salle : l’énergie est rechargée et les points de sauvegarde sont remis à zéro.</p>
      <div class="game-panel__actions">
        <button type="button" class="btn btn--primary" data-game-restart-panel>Recommencer le niveau</button>
      </div>`);
  }

  function completeLevel() {
    state.status = "transition";
    level.core.el.classList.add("is-restored");
    state.cores += 1;
    const bonus = 500 + state.energy * 100;
    state.score += bonus;
    sounds.core();
    updateHud();
    setMessage("Noyau de mémoire restauré ! " + level.data.memory, 4);
    ui.pause.disabled = true;

    const finishedLevel = state.levelIndex;
    window.setTimeout(function () {
      /* The player may have restarted the level in the meantime */
      if (state.status !== "transition" || state.levelIndex !== finishedLevel) return;
      stopLoop();
      if (state.levelIndex < LEVEL_IDS.length - 1) {
        state.status = "done";
        const next = document.getElementById(LEVEL_IDS[state.levelIndex + 1]).dataset;
        showOverlay(`
          <p class="game-panel__kicker">Noyau de mémoire ${state.cores} sur 3 restauré</p>
          <h3 class="game-panel__title">${level.data.title} : mémoire retrouvée</h3>
          <p class="game-panel__text">${level.data.memory} Bonus : ${bonus} points.</p>
          <p class="game-panel__text"><strong>Prochaine salle : ${next.title}.</strong> ${next.objective}</p>
          <div class="game-panel__actions">
            <button type="button" class="btn btn--primary" data-game-next>Salle suivante</button>
            <a class="btn btn--ghost" href="room.html?id=${level.data.room}">Visiter la vraie salle du musée</a>
          </div>`);
      } else {
        showVictory();
      }
    }, 1400);
  }

  function nextLevel() {
    state.levelIndex += 1;
    buildLevel(state.levelIndex);
    setPlaying();
  }

  function showVictory() {
    state.status = "done";
    let record = readRecord();
    const newRecord = state.score > record;
    if (newRecord) {
      record = state.score;
      try {
        localStorage.setItem(RECORD_KEY, String(record));
      } catch (error) {
        /* record not saved */
      }
    }
    setMessage("Mémoire de l’Humanité restaurée. Merci, Pingu !", 6);
    showOverlay(`
      <p class="game-panel__kicker">Les trois noyaux de mémoire sont restaurés</p>
      <h3 class="game-panel__title">Mémoire de l’Humanité restaurée !</h3>
      <p class="game-panel__subtitle">Chaque découverte raconte une histoire. Chaque génération écrit la suite.</p>
      <p class="game-panel__quote">« L’avenir se construit sur tout ce dont l’humanité choisit de se souvenir. »</p>
      <p class="game-panel__text">Score final : <strong>${state.score}</strong> points${newRecord ? " (nouveau record !)" : ". Record : " + record + " points"}.</p>
      ${apiConnected ? scoreFormHTML() : ""}
      <div class="game-panel__actions">
        <button type="button" class="btn btn--primary" data-game-replay>Rejouer</button>
        <a class="btn btn--ghost" href="#salles" data-game-museum>Retourner au musée</a>
      </div>
      <p class="game-panel__credits">Jeu créé par l’équipe MUSEUM 2046 pour le défi « Le pingouin prend la page ! » de Kernel Panic Systems (La Nuit de l’Info 2026). Pingu est la mascotte de ce défi ; ce jeu n’est pas une production officielle de Kernel Panic Systems.</p>`);
  }

  /* ---------- 14b. Leaderboard (only with the museum server) ---------- */
  let apiConnected = false;
  const board = document.querySelector("[data-leaderboard]");

  function renderLeaderboard() {
    if (!board || typeof MuseumApi === "undefined") return;
    MuseumApi.getLeaderboard().then(function (response) {
      const list = board.querySelector("[data-leaderboard-list]");
      const scores = response.status === 200 && Array.isArray(response.data.classement) ? response.data.classement : [];
      list.replaceChildren();
      if (!scores.length) {
        const empty = document.createElement("li");
        empty.className = "is-empty";
        empty.textContent = "Aucun score pour l’instant : finissez l’aventure pour être le premier !";
        list.appendChild(empty);
      }
      scores.forEach(function (entry) {
        const item = document.createElement("li");
        const name = document.createElement("span");
        name.textContent = String(entry.pseudo);
        const points = document.createElement("strong");
        points.textContent = Number(entry.score) + " pts";
        item.append(name, points);
        list.appendChild(item);
      });
      board.hidden = false;
    });
  }

  if (typeof MuseumApi !== "undefined") {
    MuseumApi.isAvailable().then(function (available) {
      apiConnected = available;
      if (available) renderLeaderboard();
    });
  }

  function scoreFormHTML() {
    return `
      <form class="game-score-form" data-score-form novalidate>
        <label for="score-pseudo">Inscrire mon score au classement du musée</label>
        <div class="game-score-form__row">
          <input class="input" id="score-pseudo" name="pseudo" maxlength="20" autocomplete="nickname" required aria-describedby="score-message" placeholder="Votre pseudo">
          <button type="submit" class="btn btn--ghost">Inscrire</button>
        </div>
        <p class="game-score-form__message" id="score-message" data-score-message aria-live="polite">Un pseudo de 2 à 20 caractères, sans information personnelle.</p>
      </form>`;
  }

  root.addEventListener("submit", function (event) {
    const form = event.target.closest("[data-score-form]");
    if (!form) return;
    event.preventDefault();
    const field = form.elements.pseudo;
    const message = form.querySelector("[data-score-message]");
    const pseudo = field.value.trim();
    if (!/^[\p{L}\p{N}][\p{L}\p{N} '’._-]{1,19}$/u.test(pseudo)) {
      field.setAttribute("aria-invalid", "true");
      message.textContent = "Le pseudo doit faire 2 à 20 caractères : lettres, chiffres, espaces et - _ . '";
      field.focus();
      return;
    }
    field.removeAttribute("aria-invalid");
    form.querySelector("button").disabled = true;
    MuseumApi.sendScore(pseudo, state.score).then(function (response) {
      if (response.status === 201) {
        field.disabled = true;
        message.textContent = response.data.rang
          ? "Score inscrit ! Vous êtes " + (response.data.rang === 1 ? "1er" : response.data.rang + "e") + " du classement."
          : "Score inscrit au classement du musée.";
        renderLeaderboard();
        return;
      }
      form.querySelector("button").disabled = false;
      const detail = response.data.champs ? Object.values(response.data.champs).join(" ") : response.data.erreur;
      message.textContent = detail || "Le serveur du musée ne répond pas. Réessayez plus tard.";
    });
  });

  /* ---------- 15. Controls: keyboard, touch, buttons ---------- */
  const KEYS = {
    ArrowLeft: "left", KeyA: "left",          // KeyA = the Q key on a French keyboard
    ArrowRight: "right", KeyD: "right",
    ArrowUp: "jump", Space: "jump", KeyW: "jump", // KeyW = the Z key on a French keyboard
    ArrowDown: "none", KeyS: "none"              // no action, but the page must not scroll
  };

  function pressJump() {
    if (!input.jumpHeld) player.jumpBuffer = CONFIG.jumpBuffer;
    input.jumpHeld = true;
  }

  function setControl(control, down) {
    if (control === "none") return;
    if (control === "jump") {
      if (down) pressJump();
      else input.jumpHeld = false;
    } else {
      input[control] = down;
    }
  }

  const gameZone = document.getElementById("aventure") || root;

  document.addEventListener("keydown", function (event) {
    const target = event.target;
    if (event.key === "Escape" && state.status === "terminal") {
      exitTerminal(true);
      return;
    }
    if (target.closest && target.closest("input, textarea, select")) return;
    /* Keys outside the game section are never used by the game */
    if (target !== document.body && !gameZone.contains(target)) return;
    /* Space keeps its normal job on a focused button or link (accessibility) */
    if (event.code === "Space" && target !== ui.viewport && target.closest("button, a, summary")) return;
    if (event.key === "Escape") {
      if (state.status === "playing") { pauseGame(); event.preventDefault(); }
      else if (state.status === "paused") { resumeGame(); event.preventDefault(); }
      return;
    }
    /* The keyboard moves Pingu only while a level is being played */
    if (state.status !== "playing") return;
    const control = KEYS[event.code];
    if (!control) return;
    event.preventDefault(); // no page scrolling, no button activation
    setControl(control, true);
  });

  document.addEventListener("keyup", function (event) {
    const control = KEYS[event.code];
    if (control) setControl(control, false);
  });

  window.addEventListener("blur", function () {
    input.left = input.right = input.jumpHeld = false;
  });

  root.querySelectorAll("[data-touch]").forEach(function (button) {
    const control = button.dataset.touch;
    function release() {
      button.classList.remove("is-held");
      setControl(control, false);
    }
    button.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      unlockAudio();
      button.classList.add("is-held");
      try {
        button.setPointerCapture(event.pointerId); // keeps the finger "held" even if it slides
      } catch (error) {
        /* not supported: the button still works */
      }
      setControl(control, true);
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
    button.addEventListener("contextmenu", function (event) { event.preventDefault(); });
  });

  /* Buttons of the panels (start, resume, next...) */
  root.addEventListener("click", function (event) {
    const target = event.target.closest("button, a");
    if (!target) return;
    if (target.matches("[data-game-start], [data-game-replay]")) startAdventure();
    else if (target.matches("[data-game-resume]")) resumeGame();
    else if (target.matches("[data-game-restart-panel]")) restartLevel();
    else if (target.matches("[data-game-next]")) nextLevel();
    else if (target.matches("[data-game-museum]") && state.status === "done") showIntro();
  });

  /* Clicking the game gives it the keyboard back */
  ui.viewport.addEventListener("pointerdown", function (event) {
    if (state.status === "playing" && !event.target.closest("button, a, input, summary")) {
      ui.viewport.focus({ preventScroll: true });
    }
  });

  ui.pause.addEventListener("click", function () {
    if (state.status === "playing") pauseGame();
    else if (state.status === "paused") resumeGame();
  });

  ui.restart.addEventListener("click", function () {
    if (level) restartLevel();
  });

  ui.sound.addEventListener("click", function () {
    unlockAudio();
    setMuted(!state.muted);
  });

  if (ui.tags) {
    ui.tags.addEventListener("click", function () {
      const on = ui.tags.getAttribute("aria-pressed") !== "true";
      ui.tags.setAttribute("aria-pressed", String(on));
      ui.tags.textContent = on ? "Cacher les balises HTML" : "Voir les balises HTML";
      root.classList.toggle("show-tags", on);
      setMessage(on
        ? "Balises visibles : chaque étiquette dorée donne la vraie balise HTML de l’objet."
        : "Balises cachées.", 4);
    });
  }

  /* « Jouer à l'aventure » on the homepage: go to the game */
  document.querySelectorAll("[data-game-focus]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      root.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
      const startButton = root.querySelector("[data-game-start]");
      if (startButton) startButton.focus({ preventScroll: true });
    });
  });

  /* ---------- 16. Pause automatically when the game is not visible ---------- */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pauseGame();
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.intersectionRatio < 0.3) pauseGame();
      });
    }, { threshold: [0, 0.3] }).observe(ui.viewport);
  }

  /* ---------- 17. Scale the 960 x 540 world to the size of the screen ---------- */
  function resize() {
    scale = ui.viewport.clientWidth / CONFIG.viewWidth;
    ui.stage.style.transform = "scale(" + scale + ")";
    /* height of the game screen: panels can be taller on small screens */
    root.style.setProperty("--stage-h", Math.round(CONFIG.viewHeight * scale) + "px");
  }

  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(ui.viewport);
  window.addEventListener("resize", resize);
  resize();

  ui.viewport.tabIndex = -1;
  root.classList.toggle("has-overlay", !ui.overlay.hidden);

  try {
    setMuted(localStorage.getItem(SOUND_KEY) === "off");
  } catch (error) {
    setMuted(false);
  }

  /* Show level 1 behind the start panel, so Pingu is visible at once */
  buildLevel(0);
  window.clearTimeout(bannerTimer);
  ui.banner.classList.add("is-hidden");

  /* ---------- 18. Test tools (used by our automatic tests, harmless) ---------- */
  window.PinguGame = {
    config: CONFIG,
    getState: function () {
      return {
        status: state.status, level: state.levelIndex + 1, score: state.score, energy: state.energy,
        cores: state.cores, collected: level ? level.collected : 0, total: level ? level.total : 0,
        x: Math.round(player.x), y: Math.round(player.y), onGround: player.onGround,
        view: player.view, gardenProgress: level ? level.garden.progress : 0,
        terminalSolved: level && level.terminal ? level.terminal.solved : false
      };
    },
    teleport: function (x, y) {
      player.x = x;
      player.y = y;
      player.vx = 0;
      player.vy = 0;
    },
    step: function (seconds) {
      const frames = Math.round(seconds * 60);
      for (let i = 0; i < frames; i++) step(1 / 60);
      render();
    },
    start: startAdventure,
    freeze: stopLoop,      // stops the automatic loop (tests move time with step)
    unfreeze: startLoop,
    debug: {
      solids: function () {
        return level.solids.map(function (s) {
          return { x: s.x, y: s.y, w: s.w, h: s.h, tag: s.el.tagName.toLowerCase(), active: s.active, cls: s.el.className };
        });
      },
      hazards: function () {
        return level.hazards.map(function (h) {
          return { x: h.x, y: h.y, w: h.w, h: h.h, active: h.active, cls: h.el.className };
        });
      },
      setInput: function (left, right, jump) {
        input.left = left;
        input.right = right;
        if (jump) pressJump();
        else input.jumpHeld = false;
      },
      time: function () { return state.time; }
    },
    goToLevel: function (index) {
      state.levelIndex = index;
      buildLevel(index);
      setPlaying();
    }
  };
})();
