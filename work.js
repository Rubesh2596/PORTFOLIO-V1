import "./work.css";
const accents = [
  "#ff713f",
  "#76dfbc",
  "#b89aff",
  "#91baff",
  "#70f3bc",
  "#ffc15a",
];
const categories = [
  "Finance / SaaS",
  "People / SaaS",
  "Recruitment / SaaS",
  "Personal / Web",
  "AI / Chrome extension",
  "Game / WebGL",
];
const flows = [
  ["Overview", "Invoice"],
  ["Attendance", "Leave requests"],
  ["Candidates", "Schedule"],
  ["Home", "Projects"],
  ["Watch demo", "Setup guide"],
  ["Gameplay", "Controls"],
];
const demos = [
  [
    [
      "Billing overview",
      "Revenue",
      "₹84,250",
      "Paid invoices",
      "48",
      "Outstanding",
      "₹12,400",
    ],
    [
      "Invoice #1048",
      "Invoice total",
      "₹18,500",
      "Design services",
      "₹12,500",
      "Development",
      "₹6,000",
    ],
  ],
  [
    [
      "Team attendance",
      "Present today",
      "42 / 48",
      "Working remotely",
      "04",
      "On leave",
      "02",
    ],
    [
      "Leave requests",
      "Awaiting review",
      "03",
      "Annual leave",
      "2 requests",
      "Sick leave",
      "1 request",
    ],
  ],
  [
    [
      "Hiring pipeline",
      "Applications",
      "128",
      "Shortlisted",
      "32",
      "Interviews",
      "12",
    ],
    [
      "Interview schedule",
      "Today",
      "04 sessions",
      "Frontend engineer",
      "10:30 AM",
      "Product designer",
      "02:00 PM",
    ],
  ],
];
const bars = [
  [28, 46, 40, 55, 36, 58, 82, 64, 73, 60, 92, 84],
  [80, 83, 96, 72, 88, 80, 82, 98, 88, 86, 95, 90],
  [96, 84, 68, 63, 54, 41, 49, 35, 22, 31, 20, 16],
];
export function gallery(root, projects) {
  let active = 0,
    view = 0;
  root.innerHTML = '<div class="project-list"></div><div class="studio"></div>';
  const list = root.firstElementChild,
    studio = root.lastElementChild;
  list.innerHTML = projects
    .map(
      ([title, stack, body], i) =>
        `<details name="work-project" ${i === 0 ? "open" : ""}><summary><span class="idx">0${i + 1}</span><h3>${title}</h3><b aria-hidden="true">↗</b></summary><div class="spec"><p>${body}</p><div class="chips">${stack
          .split(" · ")
          .map((t) => "<span>" + t + "</span>")
          .join("")}</div></div></details>`,
    )
    .join("");
  const entries = [...list.children];
  function choose(i) {
    active = i;
    view = 0;
    entries.forEach((entry, j) => (entry.open = i === j));
    paint();
  }
  function paint() {
    root.style.setProperty("--tone", accents[active]);
    studio.innerHTML = `<div class="scene"><div class="scene-top"><span>0${active + 1} / 0${projects.length}</span><span>${categories[active]}</span></div><div class="window"><div class="chrome"><i></i><i></i><i></i><span>${["BILLING", "STAFF OS", "INTERVIEWS", "PORTFOLIO", "STUDY FOCUS AI", "BREAKWATER"][active]}</span></div><div class="mock"></div></div><div class="scene-label">Concept preview · Sample data</div></div><div class="preview-control"><button aria-label="Previous project">←</button><div class="switches">${flows[active].map((label, i) => '<button aria-pressed="' + (view === i) + '">' + label + "</button>").join("")}</div><button aria-label="Next project">→</button></div>`;
    const controls = studio.querySelectorAll("button");
    controls[0].onclick = () => {
      choose((active + projects.length - 1) % projects.length);
      studio.querySelector("button").focus({ preventScroll: true });
    };
    controls[3].onclick = () => {
      choose((active + 1) % projects.length);
      studio
        .querySelector(".preview-control>button:last-child")
        .focus({ preventScroll: true });
    };
    for (let i = 0; i < 2; i++)
      controls[i + 1].onclick = () => {
        view = i;
        controls[1].setAttribute("aria-pressed", i === 0);
        controls[2].setAttribute("aria-pressed", i === 1);
        render();
      };
    if (active === 5)
      studio
        .querySelector(".window")
        .insertAdjacentHTML(
          "afterend",
          '<a class="launch-game" href="./breakwater/index.html" target="_blank" rel="noopener">▶ Play Breakwater ↗</a>',
        );
    render();
  }
  function render() {
    let html;
    if (active === 5) {
      const scene = studio.querySelector(".scene");
      scene.classList.add("focus-demo", "game-demo");
      scene.querySelector(".scene-label").textContent =
        "Breakwater · Desktop demo";
      scene.querySelector(".window").innerHTML = view
        ? "<ol><li>Choose <b>Single player</b> or <b>Training ground</b>, then Ready up.</li><li>Move with WASD. Shift to sprint, Space to jump and C to crouch.</li><li>Move the mouse to look. Left-click to fire, right-click to aim. R reloads.</li><li>Press V for first or third person. Esc pauses the match.</li></ol>"
        : '<img src="./breakwater/preview.jpeg" alt="Third-person gameplay on the South Coast map">';
      return;
    }
    if (active === 4) {
      const scene = studio.querySelector(".scene");
      scene.classList.add("focus-demo");
      scene.querySelector(".scene-label").textContent = view
        ? "Chrome 116+ · Desktop"
        : "Illustrated walkthrough · 25s";
      scene.querySelector(".window").innerHTML = view
        ? '<ol><li>Open <a href="https://github.com/Rubesh2596/AI-BASED-EXTENSION">GitHub ↗</a>, choose <b>Code → Download ZIP</b> and extract it.</li><li>Visit <b>chrome://extensions</b>. Turn on Developer mode and click <b>Load unpacked</b>. Select the folder containing manifest.json.</li><li>Pin Study Focus AI and enable <b>Blur non-study videos</b>. Stay online for the first model download.</li><li>On YouTube, click <b>Study</b> to reveal a video or <b>Not study</b> to blur it. Shift-click for the whole channel.</li></ol>'
        : '<video controls playsinline preload="metadata" aria-label="Study Focus AI illustrated walkthrough. Select Setup guide for text instructions." src="./study-focus.webm"></video>';
      return;
    }
    if (active === 3)
      html = view
        ? "<h4>Things I’ve built</h4>" +
          projects
            .slice(0, 3)
            .map(
              ([title], i) =>
                '<div class="mockrow">0' +
                (i + 1) +
                "　" +
                title +
                "<span>↗</span></div>",
            )
            .join("")
        : '<div class="folio"><span>SOFTWARE DEVELOPER</span><h4>Rubesh S<span>.</span></h4><div>React　/　Tailwind CSS　/　Vite</div></div>';
    else {
      const [title, kpi, value, ...rows] = demos[active][view];
      html = `<h4>${title}</h4><div class="metric"><div>${kpi}<strong>${value}</strong></div><div class="bars">${bars[active].map((v, i) => '<i style="height:' + (view ? 100 - v * 0.75 : v) + "%;--i:" + i + '"></i>').join("")}</div></div>${[0, 2].map((i) => '<div class="mockrow">' + rows[i] + "<b>" + rows[i + 1] + "</b></div>").join("")}`;
    }
    studio.querySelector(".mock").innerHTML =
      '<div class="mock-content" aria-live="polite">' + html + "</div>";
  }
  entries.forEach(
    (entry, i) =>
      (entry.querySelector("summary").onclick = (e) => {
        e.preventDefault();
        if (i !== active) choose(i);
      }),
  );
  choose(0);
}
