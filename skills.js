import skills from "./icons.json";
import "./icons.css";
const panel = document.querySelector("#skills"),
  grid = panel.querySelector(".icon-grid"),
  filters = panel.querySelector(".categories"),
  info = panel.querySelector(".skill-info");
const categories = ["All", ...new Set(skills.map((s) => s.category))];
let current = null;
function select(category) {
  filters
    .querySelectorAll("button")
    .forEach((b) => b.setAttribute("aria-pressed", b.textContent === category));
  grid.replaceChildren();
  const list = skills.filter(
    (s) => category === "All" || s.category === category,
  );
  const reset = () => {
    info.innerHTML =
      "<span>" + list.length + " skills</span> Select an icon to see details.";
    current = null;
  };
  reset();
  list.forEach(({ id, name, note, svg }, i) => {
    let b = document.createElement("button");
    b.className = "tech";
    b.dataset.icon = id;
    b.setAttribute("aria-pressed", "false");
    b.style.setProperty("--delay", Math.min(i * 36, 1100) + "ms");
    b.style.setProperty("--phase", -i * 0.43 + "s");
    b.innerHTML = "<span>" + svg + "</span>" + name;
    b.onclick = () => {
      current?.setAttribute("aria-pressed", "false");
      if (current === b) return reset();
      current = b;
      b.setAttribute("aria-pressed", "true");
      info.innerHTML = "<span>" + name + "</span> " + note;
    };
    grid.append(b);
  });
}
for (let category of categories) {
  let b = document.createElement("button");
  b.textContent = category;
  b.onclick = () => select(category);
  filters.append(b);
}
select("All");
const observer = new IntersectionObserver(
  (entries) => {
    for (let e of entries) panel.classList.toggle("revealed", e.isIntersecting);
  },
  { rootMargin: "-8% 0px" },
);
observer.observe(panel);

// Keep hit targets and labels fixed. Move only the artwork inside nearby tiles.
const motionAllowed = matchMedia("(prefers-reduced-motion: no-preference)");
let frame = 0,
  pointer = null;
const lit = new Set();
function clearTile(tile) {
  for (const key of ["--dx", "--dy", "--light-x", "--light-y", "--strength"])
    tile.style.removeProperty(key);
  lit.delete(tile);
}
function resetPointer() {
  pointer = null;
  cancelAnimationFrame(frame);
  frame = 0;
  lit.forEach(clearTile);
}
function follow() {
  frame = 0;
  if (!pointer) return;
  const positions = Array.from(grid.children, (tile) => [
    tile,
    tile.getBoundingClientRect(),
  ]);
  for (const [tile, rect] of positions) {
    const x = pointer.clientX - rect.left,
      y = pointer.clientY - rect.top;
    const dx = x - rect.width / 2,
      dy = y - rect.height / 2;
    const distance = Math.hypot(dx, dy);
    if (distance >= 175) {
      if (lit.has(tile)) clearTile(tile);
      continue;
    }
    const weight = (1 - distance / 175) ** 2;
    lit.add(tile);
    const style = tile.style;
    style.setProperty("--dx", dx * weight * 0.24 + "px");
    style.setProperty("--dy", dy * weight * 0.18 + "px");
    style.setProperty("--light-x", x + "px");
    style.setProperty("--light-y", y + "px");
    style.setProperty("--strength", Math.sqrt(weight));
  }
}
grid.addEventListener("pointermove", (e) => {
  if (
    e.pointerType === "touch" ||
    !motionAllowed.matches ||
    document.documentElement.classList.contains("still")
  )
    return;
  pointer = e;
  if (!frame) frame = requestAnimationFrame(follow);
});
for (const type of ["pointerleave", "pointercancel"])
  grid.addEventListener(type, resetPointer);
window.addEventListener("blur", resetPointer);
window.addEventListener("scroll", resetPointer, { passive: true });
motionAllowed.addEventListener("change", resetPointer);
filters.addEventListener("click", resetPointer);
