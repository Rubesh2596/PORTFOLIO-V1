import "./cat.css";

// The sprite atlas contains full-body photographs. Each frame is cropped at its
// own paw line so changes in pose don't move the kitten's landing point.
const frames = [
  [2, 42, 280, 269],
  [303, 41, 635, 255],
  [644, 42, 924, 271],
  [971, 40, 1243, 268],
  [3, 385, 278, 590],
  [317, 324, 590, 589],
  [635, 317, 947, 540],
  [980, 344, 1232, 591],
  [38, 626, 251, 902],
  [351, 622, 562, 901],
  [663, 621, 897, 903],
  [980, 628, 1183, 903],
  [5, 950, 313, 1207],
  [315, 985, 615, 1198],
  [631, 1029, 947, 1196],
  [973, 929, 1197, 1216],
];
const walking = new Image();
walking.src = "./mochi-walk.png";
const sheet = new Image();
sheet.src = "./mochi.png";
const pet = document.createElement("button");
pet.id = "mochi";
pet.type = "button";
pet.hidden = true;
pet.title = "Pet Mochi or drag to a new spot";
pet.setAttribute("aria-label", "Pet Mochi the kitten");
pet.innerHTML =
  '<canvas width="340" height="300" aria-hidden="true"></canvas><span aria-hidden="true">♥</span>';
const call = document.createElement("button");
call.className = "call-cat";
call.innerHTML =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 4 3l6 4h4l6-4 1 8q2 10-9 10T3 11Z"/><path d="M8 12v1m8-1v1m-5 3h2"/></svg> Call Mochi';
const toggle = document.createElement("button");
toggle.className = "cat-option";
toggle.setAttribute("role", "switch");
const controls = document.createElement("div");
controls.className = "cat-controls";
controls.append(call, toggle);
document.body.append(pet, controls);
const ctx = pet.querySelector("canvas").getContext("2d");
const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
// Keep the pet in viewport coordinates. Scrolling changes the destination,
// never the current position. Only the animation clock advances the cat.
let active = false,
  ready = false,
  width = 120,
  x = 0,
  y = 0,
  face = 1,
  phase = 0;
let travel = null,
  drag = null,
  perch = null,
  catching = false,
  lastScroll = 0;
let started = false,
  deadline = 0,
  step = 0,
  since = 0,
  frame = 0,
  last = 0,
  heartTimer = 0;
let preference;
try {
  preference = localStorage.getItem("mochi.playback.v2");
  if (!preference && localStorage.getItem("mochi.visible") === "no")
    preference = "off";
} catch {}
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
const limit = (v) => clamp(v, width * 0.5 + 3, innerWidth - width * 0.5 - 3);
const safeY = (v) =>
  clamp(v, Math.min(innerHeight - 8, 68 + width * 0.78), innerHeight - 5);
const ledges =
  "main h1,main h2,main h3,.actions a,.scene,.preview-control button,.categories button,.tech,.facts a,.mail button,.mail a,.reach>a,.certs li,.intro .stackline,.bio strong,.reach p";
function anchor(el) {
  if (!el?.isConnected) return null;
  let r = el.getBoundingClientRect();
  if (
    !r.width ||
    r.top < 68 + width * 0.78 ||
    (el !== call && r.top > innerHeight - 55)
  )
    return null;
  if (el.matches("h1,h2,h3,p,.stackline,strong")) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const first = range.getClientRects()[0];
    if (first?.width) r = first;
  }
  const heading = el.matches("h1,h2");
  return {
    x: limit(
      heading
        ? r.right - 2
        : r.left + r.width * (el.matches(".scene") ? 0.75 : 0.5),
    ),
    y: safeY(r.top + (heading ? r.height * 0.15 : 0)),
    el,
  };
}
function ledgeList() {
  return [...document.querySelectorAll(ledges)].map(anchor).filter(Boolean);
}
function lane() {
  const area = [...document.querySelectorAll("main section")].find((s) => {
    const b = s.getBoundingClientRect();
    return b.top < innerHeight * 0.5 && b.bottom >= innerHeight * 0.5;
  });
  const b = area?.querySelector(".intro,h2")?.getBoundingClientRect();
  const floor =
    b && b.top > width * 0.8 + 82 && b.top < innerHeight - 110
      ? b.top - 6
      : innerHeight - 69;
  const left = limit(b?.left || width * 0.6);
  return [
    { x: left, y: safeY(floor) },
    {
      x: limit(left + Math.min(width * 2.7, innerWidth * 0.65)),
      y: safeY(floor),
    },
  ];
}
function destination() {
  const list = ledgeList();
  return (
    list.find((p) => p.el.matches("h1,h2")) ||
    list.find((p) => p.el.matches("button,a")) ||
    list[0] ||
    lane()[0]
  );
}

// Cache the cut-outs at display resolution. Blending premultiplied frames
// keeps the background transparent and the fur opaque throughout a step.
const cache = new Map();
function sprite(id) {
  if (cache.has(id)) return cache.get(id);
  const c = document.createElement("canvas");
  c.width = 340;
  c.height = 300;
  const g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  if (id >= 16) {
    const i = id - 16,
      w = walking.naturalWidth / 4,
      h = walking.naturalHeight / 2;
    const paws =
      ([381, 382, 382, 382, 824, 825, 825, 825][i] * walking.naturalHeight) /
      887;
    const top = Math.floor(i / 4) * h,
      dh = ((paws - top) * 332) / w;
    g.drawImage(walking, (i % 4) * w, top, w, paws - top, 4, 300 - dh, 332, dh);
  } else {
    const [l, t, r, b] = frames[id],
      s = id < 8 ? 1.01 : 1.04;
    g.drawImage(
      sheet,
      l,
      t,
      r - l,
      b - t,
      170 - ((r - l) * s) / 2,
      300 - (b - t) * s,
      (r - l) * s,
      (b - t) * s,
    );
  }
  cache.set(id, c);
  return c;
}
const previous = document.createElement("canvas");
previous.width = 340;
previous.height = 300;
let change = -1000,
  clock = 0,
  pose = "",
  drawKey = "";
function transition() {
  const g = previous.getContext("2d");
  g.clearRect(0, 0, 340, 300);
  g.drawImage(pet.firstChild, 0, 0);
  change = clock;
}
function draw(a, b = a, mix = 0) {
  const alpha = clamp((clock - change) / 125, 0, 1);
  const k = [a, b, face, Math.round(mix * 40), Math.round(alpha * 40)].join(
    ":",
  );
  if (drawKey === k) return;
  drawKey = k;
  ctx.clearRect(0, 0, 340, 300);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  if (alpha < 1) {
    ctx.globalAlpha = 1 - alpha;
    ctx.drawImage(previous, 0, 0);
  }
  ctx.translate(170, 300);
  ctx.scale(face, 1);
  ctx.globalAlpha = (1 - mix) * alpha;
  ctx.drawImage(sprite(a), -170, -300);
  if (mix) {
    ctx.globalAlpha = mix * alpha;
    ctx.drawImage(sprite(b), -170, -300);
  }
  ctx.restore();
  pet.dataset.pose = String(mix < 0.5 ? a : b);
}
function place() {
  if (!catching) stepLine.hidden = true;
  pet.style.transform =
    "translate3d(" +
    (x - width / 2).toFixed(2) +
    "px," +
    ((catching ? y : safeY(y)) - (width * 300) / 340).toFixed(2) +
    "px,0)";
}
function state(name) {
  if (pet.dataset.state !== name) {
    transition();
    pet.dataset.state = name;
  }
}
function rest(p, action = "sit", duration = 850) {
  travel = null;
  perch = p.el || null;
  since = clock;
  deadline = clock + duration;
  state(action);
  pet.dataset.perch = perch?.tagName.toLowerCase() || "free";
  draw(action === "play" ? 10 : 8);
}
function walk(p, next = null) {
  const dx = p.x - x,
    dy = p.y - y;
  if (Math.sign(dx) !== face) transition();
  face = dx < 0 ? -1 : 1;
  state("walk");
  travel = {
    x,
    y,
    p,
    next,
    begin: clock,
    walk: true,
    duration: Math.max(350, (1000 * Math.hypot(dx, dy)) / (width * 1.04)),
  };
  pet.dataset.perch = "walking";
}
function leap(p) {
  if (!p) return;
  if (Math.abs(p.y - y) > 210) {
    staircase(p);
    return;
  }
  const dx = p.x - x,
    dist = Math.hypot(dx, p.y - y);
  if (Math.abs(dx) > width * 2.4) {
    walk({ x: p.x - Math.sign(dx) * width * 1.5, y }, p);
    return;
  }
  if (Math.abs(y - p.y) < 28 && Math.abs(dx) > 50) {
    walk(p);
    return;
  }
  state("jump");
  face = dx < 0 ? -1 : 1;
  travel = {
    x,
    y,
    p,
    begin: clock,
    duration: clamp(600 + dist * 1.15, 660, 1360),
    height: Math.max(0, Math.min(90, Math.min(p.y, y) - safeY(0))),
  };
  pet.dataset.perch = "air";
}
function roam() {
  const list = ledgeList().filter(
    (p) => p.el !== perch && Math.hypot(p.x - x, p.y - y) > 62,
  );
  const buttons = list.filter((p) => p.el.matches("a,button"));
  const nearby = list.filter(
    (p) => Math.abs(p.y - y) < 24 && Math.abs(p.x - x) > 75,
  );
  const headings = list.filter((p) => p.el.matches("h1,h2,h3,.scene"));
  const priority = [buttons, nearby, headings, list][step++ % 4];
  const pool = priority.length ? priority : list;
  if (!pool.length || step % 4 === 0) {
    const ends = lane();
    const start = Math.abs(ends[0].x - x) < Math.abs(ends[1].x - x) ? 0 : 1;
    leap({ ...ends[start], continueTo: ends[1 - start] });
  } else leap(pool[Math.floor(Math.random() * pool.length)]);
}
function arrive(f) {
  if (f.next) {
    leap(f.next);
    return;
  }
  if (f.p.continueTo) {
    walk(f.p.continueTo);
    return;
  }
  const updated = f.p.el ? anchor(f.p.el) : f.p;
  if (!updated) {
    beginFollow();
    return;
  }
  if (Math.hypot(updated.x - x, updated.y - y) > 15) {
    leap(updated);
    return;
  }
  delete pet.dataset.scrolling;
  const action = ["look", "groom", "stretch", "sit", "look", "nap"][step % 6];
  rest(updated, action, action === "nap" ? 1850 : 850 + Math.random() * 400);
}
function stride(distance) {
  phase = (phase + (distance / (width * 0.71)) * 8) % 8;
  const i = Math.floor(phase),
    frac = phase - i;
  const blend = frac * frac * (3 - 2 * frac);
  draw(16 + i, 16 + ((i + 1) % 8), blend);
}
function travelFrame() {
  const f = travel,
    u = clamp((clock - f.begin) / f.duration, 0, 1);
  if (f.walk) {
    const oldX = x,
      oldY = y;
    x = f.x + (f.p.x - f.x) * u;
    y = f.y + (f.p.y - f.y) * u;
    stride(Math.hypot(x - oldX, y - oldY));
  } else {
    const a = clamp((u - 0.12) / 0.77, 0, 1);
    x = f.x + (f.p.x - f.x) * a;
    y = f.y + (f.p.y - f.y) * a - 4 * f.height * a * (1 - a);
    const n = clamp((u - 0.09) * 3.75, 0, 3);
    draw(4 + Math.floor(n), 4 + Math.ceil(n), n % 1);
  }
  if (u >= 1) arrive(f);
}
function idle() {
  if (clock >= deadline) {
    roam();
    return;
  }
  if (perch) {
    const p = anchor(perch);
    if (!p || Math.hypot(x - p.x, y - p.y) > 48) {
      beginFollow();
      return;
    }
    x += (p.x - x) * 0.12;
    y += (p.y - y) * 0.12;
  }
  const elapsed = clock - since;
  const poses = {
    nap: [13, 14, 14, 14, 12],
    play: [10, 15, 10, 9],
    look: [15, 15, 8],
    groom: [10, 11, 10],
    stretch: [12, 12, 13],
    sit: [8, 9, 8],
  };
  const seq = poses[pet.dataset.state] || [8];
  const pic = seq[Math.min(seq.length - 1, Math.floor(elapsed / 340))];
  if (pose !== pic) {
    transition();
    pose = pic;
  }
  draw(pic);
}
// While scrolling, preserve the cat's position in the document.
let viewportTop = scrollY,
  route = null;
function beginFollow() {
  stopGame();
  stepLine.hidden = true;
  catching = true;
  lastScroll = clock;
  travel = perch = route = null;
  pet.dataset.perch = "waiting";
  state("sit");
  draw(8);
}
// Use real ledges where possible and bridge empty gaps with small visible steps.
const stepLine = document.createElement("div");
stepLine.style.cssText =
  "position:fixed;pointer-events:none;z-index:18;height:3px;background:#ff7946;border-radius:4px;box-shadow:0 2px 8px #0004;top:0;left:0";
stepLine.hidden = true;
document.body.append(stepLine);
function staircase(target) {
  y = clamp(y, -8, innerHeight + width);
  const points = [],
    ledges = ledgeList();
  let from = { x, y };
  const count = Math.max(
    1,
    Math.ceil(
      Math.max(Math.abs(target.y - y) / 180, Math.abs(target.x - x) / 220),
    ),
  );
  for (let i = 1; i < count; i++) {
    const left = count - i + 1;
    const idealY = from.y + (target.y - from.y) / left;
    const idealX = from.x + (target.x - from.x) / left;
    const dir = Math.sign(target.y - from.y);
    const options = ledges.filter(
      (p) =>
        Math.abs(p.y - idealY) < 58 &&
        Math.abs(p.x - idealX) < 110 &&
        (p.y - from.y) * dir > 45 &&
        (target.y - p.y) * dir > 45 &&
        Math.abs(p.y - from.y) <= 210 &&
        Math.abs(p.x - from.x) <= 255 &&
        Math.abs(target.y - p.y) <= 210 * (left - 1) &&
        Math.abs(target.x - p.x) <= 255 * (left - 1),
    );
    const score = (p) => Math.hypot(p.x - idealX, p.y - idealY);
    const offset =
      Math.abs(target.x - from.x) / left < 95
        ? (i % 2 ? 1 : -1) * width * 0.68
        : 0;
    from = options.sort((a, b) => score(a) - score(b))[0] || {
      x: limit(idealX + offset),
      y: idealY,
    };
    points.push(from);
  }
  points.push(target);
  catching = true;
  travel = perch = null;
  route = { points, start: clock };
  pet.dataset.perch = "returning";
}
function follow() {
  if (!route) {
    draw(8);
    if (
      clock - lastScroll <
      950 + Math.min(1400, Math.max(-y, y - innerHeight, 0) * 0.45)
    )
      return;
    const down = y < 0,
      up = y > innerHeight;
    const options = ledgeList().filter((p) =>
      down ? p.y > innerHeight * 0.61 : up && p.y < innerHeight * 0.44,
    );
    const target =
      options.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] ||
      destination();
    staircase(target);
  }
  if (clock < route.start) {
    draw(8);
    return;
  }
  const p = route.points[0];
  if (!route.origin) {
    route.origin = { x, y };
    face = p.x < x ? -1 : 1;
    state("jump");
  }
  const a = route.origin;
  const u = clamp((clock - route.start) / 710, 0, 1);
  const f = clamp((u - 0.12) / 0.8, 0, 1);
  x = a.x + (p.x - a.x) * f;
  y = a.y + (p.y - a.y) * f - 4 * 72 * f * (1 - f);
  const n = 3 * u;
  draw(4 + Math.floor(n), 4 + Math.ceil(n), n % 1);
  const platform = f < 0.45 ? a : p;
  stepLine.hidden = !!platform.el || (platform === a && !route.bridge);
  stepLine.style.width = width * 0.72 + "px";
  stepLine.style.transform =
    "translate(" + (platform.x - width * 0.36) + "px," + platform.y + "px)";
  if (u < 1) return;
  route.points.shift();
  if (!route.points.length) {
    catching = false;
    route = null;
    rest(p, "sit", 4500);
    if (pending) interact(pending);
    return;
  }
  route.bridge = !p.el;
  route.origin = null;
  route.start = clock + 330;
  state("landed");
  draw(8);
}
const menuButton = document.createElement("button");
menuButton.textContent = "Mochi ♥";
menuButton.setAttribute("aria-controls", "mochi-menu");
menuButton.setAttribute("aria-expanded", "false");
const menu = document.createElement("div");
menu.id = "mochi-menu";
menu.hidden = true;
menu.innerHTML = `<div class="pet-head"><strong>Mochi</strong><button aria-label="Close Mochi menu">×</button></div>
<div class="pet-actions"><button data-game="feed">Feed</button><button data-game="pet">Pet</button><button data-game="ball">Play</button></div>
<fieldset><legend>Customize</legend>
<label>Coat<select id="coat"><option>Tabby</option><option>Ginger</option><option>Silver</option><option>Midnight</option></select></label>
<label>Size<select id="pet-size"><option>Small</option><option selected>Classic</option><option>Large</option></select></label></fieldset>
<output aria-live="polite">Choose an activity</output>`;
controls.insertBefore(menuButton, toggle);
controls.append(menu);
const message = menu.querySelector("output");
const toy = document.createElement("div");
toy.className = "pet-toy";
toy.hidden = true;
toy.setAttribute("aria-hidden", "true");
document.body.append(toy);
function openMenu(open) {
  menu.hidden = !open;
  menuButton.setAttribute("aria-expanded", String(open));
}
menuButton.onclick = () => openMenu(menu.hidden);
menu.querySelector("button").onclick = () => {
  openMenu(false);
  menuButton.focus();
};
document.addEventListener("pointerdown", (e) => {
  if (!controls.contains(e.target)) openMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !menu.hidden) {
    openMenu(false);
    menuButton.focus();
  }
});
const coat = menu.querySelector("#coat"),
  size = menu.querySelector("#pet-size");
function stylePet() {
  pet.querySelector("canvas").style.filter = [
    "none",
    "sepia(.95) saturate(2.6) hue-rotate(-17deg)",
    "grayscale(1) brightness(1.45)",
    "grayscale(.85) brightness(.53) contrast(1.25)",
  ][coat.selectedIndex];
  pet.style.width = ["76px", "", "clamp(120px, 13vw, 183px)"][
    size.selectedIndex
  ];
  if (started) {
    width = pet.offsetWidth;
    x = limit(x);
    place();
  }
}
try {
  const settings = JSON.parse(localStorage.getItem("mochi.style"));
  if (settings)
    for (const field of [coat, size])
      if ([...field.options].some((o) => o.value === settings[field.id]))
        field.value = settings[field.id];
} catch {}
stylePet();
menu.onchange = () => {
  stylePet();
  try {
    localStorage.setItem(
      "mochi.style",
      JSON.stringify({ coat: coat.value, "pet-size": size.value }),
    );
  } catch {}
  message.textContent = "Mochi · " + coat.value + " / " + size.value;
};
let game = null,
  pending = null;
function stopGame() {
  game = pending = null;
  toy.hidden = true;
}
function interact(kind) {
  stopGame();
  if (!started) return;
  if (y < safeY(0) || y > innerHeight - 5) {
    pending = kind;
    message.textContent = "Mochi is on the way…";
    staircase({ x: limit(innerWidth * 0.35), y: safeY(innerHeight * 0.48) });
    return;
  }
  catching = false;
  travel = route = perch = null;
  if (kind === "pet") {
    message.textContent = "Prrrr… ♥";
    petCat();
    return;
  }
  const feed = kind === "feed";
  face = x < innerWidth / 2 ? 1 : -1;
  game = {
    kind,
    start: clock,
    origin: x,
    target: limit(x + face * Math.min(innerWidth * 0.4, width * 2.4)),
  };
  toy.hidden = false;
  toy.dataset.kind = kind;
  toy.textContent = feed ? "🐟" : "";
  message.textContent = feed ? "Snack time!" : "Catch the ball!";
  state(feed ? "feed" : "chase");
}
function gameFrame() {
  const { kind, start, origin, target } = game;
  const elapsed = clock - start;
  let tx = x + face * width * 0.27,
    ty = y - 10;
  if (kind === "feed") {
    const seq = [15, 10, 11, 10, 11, 10, 8],
      i = Math.min(6, Math.floor(elapsed / 330));
    draw(seq[i], seq[Math.min(6, i + 1)], (elapsed % 330) / 330);
    toy.style.transform =
      "translate(-50%,-50%) scale(" + Math.max(0, 1 - elapsed / 2100) + ")";
  } else {
    const u = Math.min(1, elapsed / 1950),
      v = Math.min(1, elapsed / 2350);
    const old = x;
    x = origin + (target - origin) * v;
    stride(Math.abs(x - old));
    tx = origin + (target - origin) * u + face * width * 0.28;
    ty -= Math.abs(Math.sin(u * Math.PI * 4)) * 62 * (1 - u);
    toy.style.transform =
      "translate(-50%,-50%) rotate(" + elapsed * face * 0.4 + "deg)";
  }
  toy.style.left = tx + "px";
  toy.style.top = ty + "px";
  if (elapsed >= (kind === "feed" ? 2150 : 2350)) {
    stopGame();
    message.textContent = kind === "feed" ? "Full and happy ♥" : "Caught it!";
    petCat();
  }
}
menu.querySelectorAll("[data-game]").forEach(
  (b) =>
    (b.onclick = () => {
      openMenu(false);
      menuButton.focus({ preventScroll: true });
      interact(b.dataset.game);
    }),
);

function animate(t) {
  const dt = clamp(t - last, 0, 48);
  last = t;
  clock += dt;
  if (!drag) {
    if (game) gameFrame();
    else if (catching) follow();
    else if (travel) travelFrame();
    else idle();
    place();
  }
  frame = requestAnimationFrame(animate);
}
function petCat() {
  rest({ x, y, el: null }, "play", 1500);
  pet.classList.add("happy");
  clearTimeout(heartTimer);
  heartTimer = setTimeout(() => {
    pet.classList.remove("happy");
    if (!active) draw(8);
  }, 1150);
}
pet.onpointerdown = (e) => {
  if (e.button !== 0) return;
  stopGame();
  pet.setPointerCapture(e.pointerId);
  travel = null;
  catching = false;
  drag = { id: e.pointerId, x, y, px: e.clientX, py: e.clientY, moved: false };
};
pet.onpointermove = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.px,
    dy = e.clientY - drag.py;
  if (Math.hypot(dx, dy) < 6 && !drag.moved) return;
  drag.moved = true;
  x = limit(drag.x + dx);
  y = clamp(drag.y + dy, width + 50, innerHeight - 8);
  pet.dataset.state = "held";
  draw(15);
  place();
};
pet.onlostpointercapture = (e) => {
  if (e.pointerId !== drag?.id) return;
  const moved = drag.moved;
  drag = null;
  if (!moved) return petCat();
  const dist = (p) => Math.hypot(p.x - x, p.y - y);
  leap(ledgeList().sort((a, b) => dist(a) - dist(b))[0] || destination());
};
pet.onclick = (e) => {
  if (!e.detail) interact("pet");
};

function sync() {
  cancelAnimationFrame(frame);
  active = preference === "on" || (!preference && !reduced.matches);
  toggle.textContent = active
    ? "Cat on"
    : preference === "off"
      ? "Cat off"
      : "Play cat";
  toggle.setAttribute("aria-checked", String(active));
  toggle.setAttribute("aria-label", active ? "Turn cat off" : "Play cat");
  menuButton.hidden = !active;
  call.hidden = !active;
  pet.hidden = !ready || !active;
  if (pet.hidden) {
    stopGame();
    openMenu(false);
    stepLine.hidden = true;
    started = false;
    drag = null;
    catching = false;
    return;
  }
  if (document.hidden) return;
  width = pet.offsetWidth;
  if (!started) {
    started = true;
    viewportTop = scrollY;
    const [start, end] = lane();
    x = start.x;
    y = start.y;
    perch = null;
    walk(end);
    change = -1000;
    stride(0);
    place();
  }
  last = performance.now();
  frame = requestAnimationFrame(animate);
}
toggle.onclick = () => {
  preference = active ? "off" : "on";
  try {
    localStorage.setItem("mochi.playback.v2", preference);
  } catch {}
  sync();
};
call.onclick = () => {
  stopGame();
  openMenu(false);
  if (catching) {
    staircase(anchor(call) || destination());
    return;
  }
  leap(anchor(call) || destination());
};
addEventListener(
  "scroll",
  () => {
    const delta = scrollY - viewportTop;
    viewportTop = scrollY;
    if (!started || drag || !delta) return;
    y -= delta;
    beginFollow();
    place();
  },
  { passive: true },
);
addEventListener("resize", () => {
  if (!started) return;
  width = pet.offsetWidth;
  x = limit(x);
  if (!drag && !catching) beginFollow();
});
document.addEventListener("visibilitychange", sync);
reduced.addEventListener("change", sync);
sync();
Promise.all([walking.decode(), sheet.decode()]).then(() => {
  ready = true;
  sync();
});
