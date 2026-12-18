import "./trail.css";
const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const canvas = document.createElement("canvas");
canvas.className = "pointer-trail";
canvas.setAttribute("aria-hidden", "true");
document.body.append(canvas);
const ctx = canvas.getContext("2d");
let points = [],
  sparks = [],
  ripples = [],
  frame = 0,
  scene = null,
  color;
function resetScene() {
  if (scene) {
    scene.removeAttribute("data-moving");
    scene.style.removeProperty("--rx");
    scene.style.removeProperty("--ry");
    scene = null;
  }
}
function clear() {
  cancelAnimationFrame(frame);
  frame = 0;
  points = [];
  sparks = [];
  ripples = [];
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  resetScene();
}
function resize() {
  const scale = Math.min(devicePixelRatio, 1.5);
  canvas.width = Math.round(innerWidth * scale);
  canvas.height = Math.round(innerHeight * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  clear();
}
function sync() {
  clear();
  color =
    getComputedStyle(root).getPropertyValue("--cursor-color").trim() ||
    "#ff632a";
}
new MutationObserver(sync).observe(root, {
  attributes: true,
  attributeFilter: ["class", "data-cursor"],
});
resize();
sync();
function enabled(e) {
  return (
    e.pointerType === "mouse" &&
    !reduced.matches &&
    !root.classList.contains("still") &&
    root.dataset.cursor !== "System"
  );
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(draw);
}
function burst(x, y, t, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      v = (0.3 + Math.random() * 0.7) * speed;
    sparks.push({
      x,
      y,
      t,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      r: 1 + Math.random() * 1.8,
    });
  }
  if (sparks.length > 65) sparks.splice(0, sparks.length - 65);
}
function move(e) {
  if (!enabled(e)) return;
  const x = e.clientX,
    y = e.clientY,
    t = performance.now();
  const target = e.target.closest(".scene");
  if (target !== scene) {
    resetScene();
    scene = target;
  }
  if (scene) {
    const b = scene.getBoundingClientRect();
    scene.dataset.moving = "";
    scene.style.setProperty(
      "--ry",
      ((x - b.left) / b.width - 0.5) * 26 + "deg",
    );
    scene.style.setProperty(
      "--rx",
      (0.5 - (y - b.top) / b.height) * 20 + "deg",
    );
  }
  const last = points.at(-1);
  if (last && t - last.t > 110) points = [];
  const d = points.length ? Math.hypot(x - last.x, y - last.y) : 0;
  if (d < 2 && points.length) return;
  points.push({ x, y, t });
  if (points.length > 70) points.shift();
  if (d > 5) burst(x, y, t, d > 25 ? 3 : 1, 26 + Math.min(d, 50));
  schedule();
}
function click(e) {
  if (!enabled(e)) {
    clear();
    return;
  }
  const x = e.clientX,
    y = e.clientY,
    t = performance.now();
  ripples.push({ x, y, t });
  burst(x, y, t, 12, 115);
  schedule();
}
function draw(now) {
  frame = 0;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  points = points.filter((p) => now - p.t < 360);
  sparks = sparks.filter((p) => now - p.t < 540);
  ripples = ripples.filter((p) => now - p.t < 470);
  ctx.lineCap = "round";
  ctx.strokeStyle = ctx.fillStyle = color;
  for (const [width, opacity] of [
    [14, 0.09],
    [6, 0.32],
    [2.5, 0.96],
  ]) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        life = Math.max(0, 1 - (now - a.t) / 360);
      ctx.globalAlpha = Math.min(1, life * life * opacity);
      ctx.lineWidth = width * life + 0.1;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
  for (const p of sparks) {
    const s = Math.max(0, now - p.t) / 1000,
      life = 1 - s / 0.54;
    ctx.globalAlpha = life * 0.9;
    ctx.beginPath();
    ctx.arc(
      p.x + p.vx * s,
      p.y + p.vy * s + 28 * s * s,
      p.r * life,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  for (const p of ripples) {
    const life = Math.min(1, 1 - (now - p.t) / 470);
    ctx.globalAlpha = life * 0.85;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6 + 42 * (1 - life ** 3), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (points.length || sparks.length || ripples.length) schedule();
}
document.addEventListener("pointermove", move, { passive: true });
document.addEventListener("pointerdown", click, { passive: true });
document.documentElement.addEventListener("pointerleave", clear);
window.addEventListener("resize", resize);
window.addEventListener("scroll", resetScene, { passive: true });
window.addEventListener("blur", clear);
reduced.addEventListener("change", clear);
