import "./motion.css";
const root = document.documentElement;
const preference = matchMedia("(prefers-reduced-motion: reduce)");
const hero = document.querySelector(".hero");
const toggle = document.createElement("button");
toggle.className = "motion-toggle";
hero.querySelector("figure").append(toggle);
hero.querySelector("figure").insertAdjacentHTML(
  "afterbegin",
  `<div class="field" aria-hidden="true">
<div class="ring outer"><i></i></div><div class="ring inner"><i></i></div></div>`,
);
const progress = document.createElement("div");
progress.className = "reading";
document.querySelector("header").append(progress);
function scrollProgress() {
  progress.style.transform =
    "scaleX(" + scrollY / Math.max(1, root.scrollHeight - innerHeight) + ")";
}
addEventListener("scroll", scrollProgress, { passive: true });
addEventListener("resize", scrollProgress);
scrollProgress();

const roles = [
  "Full-stack developer",
  "React developer",
  "MERN stack developer",
];
const role = hero.querySelector(".tag").lastChild;
let timer,
  word = 0,
  letters = roles[0].length,
  erase = true;
function type() {
  letters += erase ? -1 : 1;
  role.textContent = roles[word].slice(0, letters);
  let delay = erase ? 35 : 68;
  if (!letters) {
    word = (word + 1) % roles.length;
    erase = false;
    delay = 180;
  } else if (letters === roles[word].length) {
    erase = true;
    delay = 2600;
  }
  timer = setTimeout(type, delay);
}
const effects = new Map(),
  shown = new Set();
const keyframes = {
  up: [
    { opacity: 0, transform: "translateY(36px)" },
    { opacity: 1, transform: "none" },
  ],
  slide: [
    { opacity: 0, transform: "translateX(-38px)" },
    { opacity: 1, transform: "none" },
  ],
  portrait: [
    { opacity: 0, clipPath: "inset(0 0 100% 0)" },
    { opacity: 1, clipPath: "inset(0)" },
  ],
  card: [
    {
      opacity: 0,
      transform:
        "perspective(900px) translateY(42px) rotateX(12deg) scale(.95)",
    },
    { opacity: 1, transform: "none" },
  ],
};
function add(selector, kind, step = 80) {
  document
    .querySelectorAll(selector)
    .forEach((el, i) => effects.set(el, { kind, delay: i * step }));
}
add(".intro > *", "up", 105);
add(".hero figure", "portrait");
add(".heading", "slide", 0);
add("#projects details", "card", 105);
add(".studio", "up", 0);
add("#experience article", "slide", 130);
add(".categories,.facts a", "up", 60);
add(".bio > div:first-child", "slide");
add(".certs li", "up", 75);
add(".reach > *", "up", 110);
const running = new Set();
function play(el, kind, delay) {
  const animation = el.animate(keyframes[kind], {
    duration: kind === "portrait" ? 1150 : 720,
    delay,
    easing: "cubic-bezier(.2,.78,.2,1)",
    fill: "backwards",
  });
  running.add(animation);
  animation.onfinish = animation.oncancel = () => running.delete(animation);
}
const observer = new IntersectionObserver(
  (entries) => {
    for (const { target: el, isIntersecting } of entries) {
      if (!isIntersecting) {
        shown.delete(el);
        continue;
      }
      if (shown.has(el) || root.classList.contains("still")) continue;
      shown.add(el);
      const { kind, delay } = effects.get(el);
      play(el, kind, delay);
    }
  },
  { rootMargin: "-3% 0px -4% 0px" },
);
document.querySelectorAll("#projects details").forEach((card) => {
  card.addEventListener("toggle", () => {
    if (card.open && !root.classList.contains("still"))
      play(card.querySelector("p"), "up", 0);
  });
});
function configure() {
  const off = preference.matches || localStorage.reduceMotion === "yes";
  root.classList.toggle("still", off);
  toggle.hidden = preference.matches;
  toggle.textContent = off ? "▶ Motion" : "Ⅱ Motion";
  toggle.setAttribute(
    "aria-label",
    off ? "Enable animations" : "Pause animations",
  );
  clearTimeout(timer);
  observer.disconnect();
  shown.clear();
  running.forEach((a) => a.cancel());
  role.textContent = roles[0];
  if (off) {
    hero.querySelector(".art").style.transform = "none";
    return;
  }
  word = 0;
  letters = roles[0].length;
  erase = true;
  timer = setTimeout(type, 2400);
  effects.forEach((_, el) => observer.observe(el));
}
toggle.onclick = () => {
  localStorage.reduceMotion = root.classList.contains("still") ? "no" : "yes";
  configure();
};
preference.addEventListener("change", configure);
configure();
