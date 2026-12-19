const host = "https://abacus.jasoncameron.dev/";
const space = "rubesh2596-portfolio-v1/";
export const projects = [
  "billing",
  "staff-os",
  "interviews",
  "developer-portfolio",
  "study-focus",
  "breakwater",
];
const endpoint = (action, key) => host + action + "/" + space + key;
const options = {
  referrerPolicy: "no-referrer",
  credentials: "omit",
  cache: "no-store",
};
export async function total(key) {
  const r = await fetch(endpoint("get", key), {
    ...options,
    signal: AbortSignal.timeout(9000),
  });
  const data = await r.json();
  if (r.status === 404 && data.error === "Key not found") return 0;
  if (!r.ok || !Number.isFinite(data.value)) throw Error();
  return data.value;
}
export function analytics() {
  const opt = document.querySelector("#metrics-choice");
  const protectedMode =
    navigator.globalPrivacyControl || navigator.doNotTrack === "1";
  if (protectedMode) {
    opt.textContent = "Counting disabled by your browser";
    opt.disabled = true;
    return;
  }
  function update() {
    opt.textContent = localStorage.noCounts
      ? "Enable counts"
      : "Disable counts";
  }
  opt.onclick = () => {
    if (localStorage.noCounts) localStorage.removeItem("noCounts");
    else localStorage.noCounts = "1";
    update();
  };
  update();
  if (location.hostname !== "rubesh2596.github.io") return;
  function hit(key) {
    if (localStorage.noCounts) return;
    fetch(endpoint("hit", key), { ...options, keepalive: true }).catch(
      () => {},
    );
  }
  if (!localStorage.noCounts) {
    if (!sessionStorage.portfolioVisit) {
      sessionStorage.portfolioVisit = "1";
      hit("visits");
    }
    if (!localStorage.portfolioSeen) {
      localStorage.portfolioSeen = "1";
      hit("browsers");
    }
  }
  document.addEventListener("click", (e) => {
    const item = e.target.closest("a,summary,button");
    if (!item) return;
    if (item.matches('a[download][href$=".pdf"]')) hit("resume-download");
    else if (item.matches('a[href$="breakwater/index.html"]'))
      hit("game-launch");
    else if (
      item.matches(
        "#projects summary,.preview-control>button,#projects .spec a",
      )
    ) {
      const entry =
        item.closest("details") ||
        document.querySelector("#projects details[open]");
      const i = Array.from(
        document.querySelectorAll("#projects details"),
      ).indexOf(entry);
      if (projects[i]) hit(projects[i]);
    }
  });
}
