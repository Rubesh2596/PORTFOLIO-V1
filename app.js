import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource-variable/manrope/index.css";

const $ = (s) => document.querySelector(s);
const projects = [
  [
    "Billing Management System",
    "React · Express · MongoDB",
    "I’m building the invoicing and payment workflows for a SaaS billing platform. Reusable React components power the dashboards, while the API checks each user’s role before granting access.",
  ],
  [
    "Staff OS",
    "Redux Toolkit · Node.js · JWT",
    "I connected employee records, attendance and leave management to a shared set of REST APIs. I implemented role-based access and worked on the performance of the React interface.",
  ],
  [
    "Interview Management System",
    "React · Node.js · MinIO",
    "I built the candidate tracking and scheduling features, then connected résumé uploads in MinIO to an applicant tracking workflow for résumé analysis. I also worked on authentication and the admin dashboard.",
  ],
  [
    "Developer Portfolio",
    "React · Tailwind CSS · Vite",
    'I designed and deployed my earlier portfolio on Netlify to bring projects, source code and contact details together on one responsive site.<br><a href="https://rubeshdev.netlify.app/">Live site ↗</a><a href="https://github.com/Rubesh2596/DEVELOPER_PORTFOLIO">Source code ↗</a>',
  ],
  [
    "Study Focus AI",
    "JavaScript · Manifest V3 · Transformers.js",
    'I built a Chrome extension that keeps YouTube lessons visible while blurring distracting thumbnails. A MiniLM model checks titles and channel names on your device. You can adjust strictness or switch to a multilingual model for Tamil and Hindi.<br><a href="https://github.com/Rubesh2596/AI-BASED-EXTENSION">Source &amp; download ↗</a>',
  ],
];
import { gallery } from "./work.js";
gallery($("#projects"), projects);
function toggle(v) {
  $("header").classList.toggle("open", v);
  $(".menu").setAttribute("aria-expanded", v);
  $(".menu").textContent = v ? "×" : "☰";
}
$(".menu").onclick = () => toggle(!$("header").classList.contains("open"));
$("nav").onclick = () => toggle(false);
document.onkeydown = (e) => {
  if (e.key === "Escape") toggle(false);
};
if ($(".hero")) {
  let reduced = matchMedia("(prefers-reduced-motion:reduce)").matches,
    draw;
  $(".hero").onpointermove = (e) => {
    if (reduced || document.documentElement.classList.contains("still")) return;
    let rect = $("figure").getBoundingClientRect(),
      x = Math.max(
        -1,
        Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1),
      ),
      y = ((e.clientY - rect.top) / rect.height) * 2 - 1;

    $(".art").style.transform = "translate(" + x * 6 + "px," + y * 4 + "px)";
    if ($(".art").classList.contains("points")) draw?.(x, y);
  };
  $("#mode").onclick = async () => {
    const button = $("#mode");
    button.disabled = true;
    try {
      if (!draw) {
        await $(".art img").decode();
        const mod = await import("./cloud.js");
        draw = mod.cloud($(".art img"), $("canvas"));
      }
      let enabled = $(".art").classList.toggle("points");
      button.setAttribute("aria-pressed", enabled);
      $("#mode span").textContent = enabled ? "Portrait" : "Point cloud";
      if (enabled) draw(0, 0);
    } finally {
      button.disabled = false;
    }
  };
}
if ($("#copy"))
  $("#copy").onclick = async (e) => {
    try {
      await navigator.clipboard.writeText("rubeshsankar2006@gmail.com");
      e.target.textContent = "Copied ✓";
    } catch {
      e.target.textContent = "Select the address to copy";
    }
  };
const links = [...document.querySelectorAll("nav a")];
const panels = links.map((a) => document.querySelector(a.hash));
let active = -1;
function markSection() {
  const line =
    document.querySelector("header").offsetHeight + innerHeight * 0.32;
  let index = panels.findLastIndex(
    (panel) => panel.getBoundingClientRect().top <= line,
  );
  if (index === active) return;
  active = index;
  links.forEach((link, i) => {
    if (i === index) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
addEventListener("scroll", markSection, { passive: true });
addEventListener("resize", markSection);
document.querySelector(".logo").onclick = () => toggle(false);
markSection();
import "./skills.js";

import "./motion.js";
import "./cursor.js";
import "./trail.js";
import "./cat.js";

