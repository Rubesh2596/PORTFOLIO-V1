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

// Layered curves move independently behind the portrait and introduction.
const ribbons = document.createElement("div");
ribbons.className = "ribbons";
ribbons.setAttribute("aria-hidden", "true");
for (let layer = 0; layer < 2; layer++) {
  const paths = Array.from({ length: 9 }, (_, i) => {
    const start = 185 + i * 5;
    return (
      '<path d="M-20 ' +
      start +
      " C340 " +
      (start - 250 + i * 11) +
      " 510 " +
      (360 - i * 6) +
      " 805 " +
      (170 + i * 4) +
      " S1240 " +
      (35 + i * 14) +
      " 1540 " +
      (180 - i * 5) +
      '"/>'
    );
  });
  ribbons.insertAdjacentHTML(
    "beforeend",
    '<svg viewBox="0 0 1500 300" preserveAspectRatio="none">' +
      paths.join("") +
      "</svg>",
  );
}
hero.before(ribbons);
const ribbonObserver = new IntersectionObserver(([entry]) =>
  ribbons.classList.toggle("in-frame", entry.isIntersecting),
);
ribbonObserver.observe(ribbons);
for (const title of document.querySelectorAll(".intro h1")) {
  const text = title.firstChild;
  if (text.nodeType !== Node.TEXT_NODE) continue;
  const words = document.createElement("span");
  words.className = "title-ink";
  words.setAttribute("aria-hidden", "true");
  title.setAttribute("aria-label", title.textContent);
  for (const char of text.textContent) {
    if (char === " ") {
      words.append(" ");
      continue;
    }
    const glyph = document.createElement("i");
    glyph.textContent = char;
    words.append(glyph);
  }
  text.replaceWith(words);
}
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
  letter: [
    { opacity: 0, transform: "translateY(.4em) rotate(5deg)" },
    { opacity: 1, transform: "none" },
  ],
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
add(".git-chart,.git-count,.git-list","up",90);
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
      el.querySelectorAll("h1 .title-ink i").forEach((letter, i) =>
        play(letter, "letter", delay + i * 36),
      );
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
  const choice = localStorage.reduceMotion;
  const off = choice === "yes" || (preference.matches && choice !== "no");
  root.classList.toggle("still", off);
  toggle.hidden = false;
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
