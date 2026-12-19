import snapshot from "./github-snapshot.json";
import "./dashboard.css";
const board = document.querySelector("#github"),
  status = board.querySelector("output"),
  refresh = board.querySelector("button"),
  key = "rubesh.github.v1";
const colors = [
  "#ff6936",
  "#ffbf69",
  "#7fdbbb",
  "#b298ff",
  "#7baeff",
  "#85858d",
];
const date = (t) =>
  new Date(t).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
function show({ repos, time }, label) {
  const totals = [
    repos.length,
    ...["stargazers_count", "forks_count"].map((k) =>
      repos.reduce((n, r) => n + r[k], 0),
    ),
  ];
  board
    .querySelectorAll(".git-count b")
    .forEach((n, i) => (n.textContent = totals[i]));
  const counts = new Map();
  for (const r of repos) {
    const name = r.language || "Unclassified";
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  const sorted = [...counts].sort((a, b) => b[1] - a[1]);
  if (sorted.length > 6)
    sorted.push(["Other", sorted.splice(5).reduce((n, r) => n + r[1], 0)]);
  let offset = 0;
  const legend = board.querySelector(".git-key");
  legend.replaceChildren();
  const slices = sorted.map(([name, n], i) => {
    const start = offset;
    offset += (100 * n) / repos.length;
    const item = document.createElement("li"),
      total = document.createElement("b");
    item.style.setProperty("--chip", colors[i]);
    item.textContent = name;
    total.textContent = n;
    item.append(total);
    legend.append(item);
    return (
      colors[i] +
      " " +
      start +
      "% " +
      (offset - 0.4) +
      "%,#151515 " +
      (offset - 0.4) +
      "% " +
      offset +
      "%"
    );
  });
  board.querySelector(".git-wheel").style.background =
    "conic-gradient(" + slices.join(",") + ")";
  const list = board.querySelector(".git-list");
  list.replaceChildren();
  for (const repo of repos.slice(0, 5)) {
    const a = document.createElement("a");
    a.href = "https://github.com/Rubesh2596/" + encodeURIComponent(repo.name);
    a.target = "_blank";
    a.rel = "noopener";
    for (const value of [
      repo.name,
      repo.language || "—",
      date(repo.pushed_at),
      "↗",
    ]) {
      const span = document.createElement("span");
      span.textContent = value;
      a.append(span);
    }
    list.append(a);
  }
  status.textContent =
    label +
    " · " +
    date(time) +
    " " +
    new Date(time).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
}
let saved = snapshot;
try {
  const cached = JSON.parse(localStorage.getItem(key));
  if (cached?.time > saved.time && Array.isArray(cached.repos)) saved = cached;
} catch {}
show(saved, "Saved");
let checked = 0,
  visible = false;
async function update(force = false) {
  if (refresh.disabled || (!force && Date.now() - checked < 300000)) return;
  checked = Date.now();
  refresh.disabled = true;
  status.textContent = "Checking GitHub…";
  try {
    const repos = [];
    for (let page = 1; ; page++) {
      const response = await fetch(
        "https://api.github.com/users/Rubesh2596/repos?per_page=100&sort=pushed&page=" +
          page,
        { signal: AbortSignal.timeout(9000), cache: "no-cache" },
      );
      if (!response.ok) throw Error();
      const batch = await response.json();
      for (const {
        name,
        language,
        stargazers_count,
        forks_count,
        pushed_at,
      } of batch)
        repos.push({
          name,
          language,
          stargazers_count,
          forks_count,
          pushed_at,
        });
      if (batch.length < 100) break;
    }
    saved = { repos, time: Date.now() };
    show(saved, "Live");
    try {
      localStorage.setItem(key, JSON.stringify(saved));
    } catch {}
  } catch {
    show(saved, "GitHub unavailable · Saved");
  } finally {
    refresh.disabled = false;
  }
}
refresh.onclick = () => update(true);
new IntersectionObserver(
  ([entry]) => {
    visible = entry.isIntersecting;
    if (visible) update();
  },
  { rootMargin: "250px" },
).observe(board);
setInterval(() => {
  if (visible && !document.hidden) update();
}, 60000);
