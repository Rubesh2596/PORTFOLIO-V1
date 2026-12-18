import "./cursor.css";
const styles = [
  [
    "Ember",
    3,
    3,
    "#ff6633",
    '<path d="M3 3 26 14 16 17 12 27Z" fill="#ff6029" stroke="white" stroke-width="1.6" stroke-linejoin="round"/>',
  ],
  [
    "Pixel",
    3,
    3,
    "#b19cff",
    '<path d="M3 3h4v4h4v4h4v4h4v4h4v4H13v4H8v3H3Z" fill="#ac91ff" stroke="#fff" stroke-width="1.5"/>',
  ],
  [
    "Orbit",
    16,
    16,
    "#54e9da",
    '<circle cx="16" cy="16" r="10" fill="#0a2427" stroke="#62f9e6" stroke-width="2"/><circle cx="16" cy="16" r="3" fill="white"/><path d="M16 1v8m0 14v8M1 16h8m14 0h8" stroke="#62f9e6" stroke-width="2"/>',
  ],
  [
    "Spark",
    16,
    16,
    "#ffcf51",
    '<path d="M16 1Q18 14 31 16Q18 18 16 31Q14 18 1 16Q14 14 16 1Z" fill="#ffcf51" stroke="white" stroke-width="1.5"/>',
  ],
  [
    "Rocket",
    27,
    4,
    "#8abfff",
    '<g stroke="#fff" stroke-linejoin="round" stroke-width="1.4"><path d="M12 12 4 13l-2 6 9-1 3 3-1 9 6-2 1-8" fill="#499dff"/><path d="M9 16Q16 4 28 3Q28 15 15 23Z" fill="#99d2ff"/><circle cx="20" cy="11" r="3" fill="#112c4d"/><path d="m9 21-5 7 7-5" fill="#ff6b21" stroke="#ff9a54"/></g>',
  ],
  [
    "System",
    0,
    0,
    "#ccc",
    '<path d="M5 3v23l6-6 5 10 5-3-5-10h9Z" stroke="white" stroke-width="1.8" fill="#191919"/>',
  ],
];
const root = document.documentElement,
  box = document.createElement("div");
box.className = "cursor-box";
document.querySelector(".resume").before(box);
function svg(shape) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">' +
    shape +
    "</svg>"
  );
}
box.innerHTML =
  '<button class="cursor-launch" aria-label="Choose cursor" title="Choose cursor" aria-expanded="false" aria-controls="cursor-options"></button><div id="cursor-options" hidden><div class="cursor-heading">Choose cursor</div><div class="choices" role="group" aria-label="Cursor styles">' +
  styles
    .map(([name, , , , shape]) => "<button>" + svg(shape) + name + "</button>")
    .join("") +
  "</div><p>Saved in this browser · Mouse or trackpad</p></div>";
const launch = box.firstElementChild,
  menu = box.lastElementChild,
  choices = [...box.querySelectorAll(".choices button")];
const halo = document.createElement("div");
halo.className = "cursor-halo";
halo.setAttribute("aria-hidden", "true");
document.body.append(halo);
let current = 0;
function choose(index) {
  current = index;
  const [name, x, y, color, shape] = styles[index];
  launch.innerHTML = svg(shape);
  root.dataset.cursor = name;
  root.style.setProperty("--cursor-color", color);
  root.style.setProperty(
    "--pointer-image",
    'url("data:image/svg+xml,' +
      encodeURIComponent(svg(shape)) +
      '") ' +
      x +
      " " +
      y,
  );
  choices.forEach((b, i) =>
    b.setAttribute("aria-pressed", String(i === index)),
  );
  halo.hidden = true;
}
function show(open) {
  menu.hidden = !open;
  launch.setAttribute("aria-expanded", String(open));
  if (open) choices[current].focus({ preventScroll: true });
}
launch.onclick = () => show(menu.hidden);
choices.forEach(
  (b, i) =>
    (b.onclick = () => {
      choose(i);
      show(false);
      launch.focus({ preventScroll: true });
      try {
        localStorage.setItem("rubesh.cursor", styles[i][0]);
      } catch {}
    }),
);
let saved;
try {
  saved = localStorage.getItem("rubesh.cursor");
} catch {}
choose(
  Math.max(
    0,
    styles.findIndex((s) => s[0] === saved),
  ),
);
document.addEventListener("pointerdown", (e) => {
  if (!box.contains(e.target)) show(false);
});
document.addEventListener("focusin", (e) => {
  if (!box.contains(e.target)) show(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !menu.hidden) {
    show(false);
    launch.focus();
  }
});
const motion = matchMedia("(prefers-reduced-motion: reduce)");
document.addEventListener(
  "pointermove",
  (e) => {
    if (
      e.pointerType !== "mouse" ||
      motion.matches ||
      root.classList.contains("still") ||
      root.dataset.cursor === "System"
    ) {
      halo.hidden = true;
      return;
    }
    halo.hidden = false;
    halo.style.transform =
      "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
    halo.classList.toggle("link", !!e.target.closest("a,button,summary"));
  },
  { passive: true },
);
function hide() {
  halo.hidden = true;
}
window.addEventListener("blur", hide);
document.documentElement.addEventListener("pointerleave", hide);
document.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "touch") hide();
});
document.addEventListener("pointerout", (e) => {
  if (!e.relatedTarget) hide();
});
