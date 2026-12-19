import * as audio from "./sound.ts";
import * as T from "three";
import { renderer, cam, scene, resize, sun } from "./render.ts";
import { world, stream } from "./world.ts";
import { crew, explorer } from "./explorer.ts";
import { drive, fleet } from "../shared/roads.ts";
import { clear, clamp, move, player, houses } from "../shared/sim.ts";
import { roads } from "./vehicles.ts";

const ui = document.querySelector("main")!,
  hud = document.querySelector("aside")!,
  p = player();
import { tasks, complete } from "../shared/quest.ts";
const saveKey = "bw-coast-1";
let saved = JSON.parse(localStorage.getItem(saveKey) || "{}");
let chosen = saved.hero || 0,
  stage = saved.stage || 0,
  found = new Set<number>(saved.found || []);
let yaw = 0,
  pitch = -0.16,
  last = performance.now(),
  running = false,
  started = false,
  ride = false,
  showMap = false;
const down = new Set<string>();
const state = { cars: fleet(), stage, tasks };
world();
resize(Math.min(devicePixelRatio, 1.2));
const avatars = crew.map((_, i) => explorer(i));
const items = [
  ...houses.map(([x, z]) => [x, z + 2]),
  [0, 0],
  [-5, 14],
  [8, 49],
  [26, 30],
  [-30, 30],
  [90, 90],
  [-60, -60],
  [0, 183],
  [120, 232],
  [-120, 232],
  [30, -30],
  [0, -120],
];
const tokens = items.map(([x, z]) => {
  const m = new T.Mesh(
    new T.TorusGeometry(0.245, 0.067, 6, 10),
    new T.MeshStandardMaterial({ color: 0xffb42b, emissive: 0x995000 }),
  );
  m.position.set(x, 1, z);
  scene.add(m);
  return m;
});
function save() {
  localStorage.setItem(
    saveKey,
    JSON.stringify({ hero: chosen, stage, found: [...found] }),
  );
}
const active = () => avatars[chosen];
function menu() {
  audio.pauseSound();
  running = false;
  down.clear();
  ride = false;
  hud.hidden = true;
  ui.hidden = false;
  if (document.pointerLockElement) document.exitPointerLock();
  const [name, job, perk] = crew[chosen];
  ui.innerHTML =
    '<small>✦　BREAKWATER　 /　 THE LOST SIGNAL</small><h1>Coastbound</h1><p>Restore the island radio. Explore South Coast at your own pace.</p><div class="roster">' +
    crew
      .map(
        ([n], i) =>
          '<button aria-pressed="' +
          (i === chosen) +
          '" title="' +
          n +
          '"><img src="./scout' +
          (i + 1) +
          '.png" alt=""><span>' +
          n +
          "</span></button>",
      )
      .join("") +
    "</div><h2>" +
    name +
    " <small> / " +
    job +
    "</small></h2><p>" +
    perk +
    "　·　" +
    found.size +
    " / " +
    items.length +
    ' gears</p><button class="start">' +
    (started
      ? "Resume journey"
      : stage
        ? "Continue exploring"
        : "Explore the coast") +
    '　→</button><p class="help">WASD move · Mouse look · Space jump · Shift sprint<br>X ride / exit · M map · Esc change explorer</p>';
  audio.controls(ui);
  ui.querySelectorAll(".roster button").forEach((b, i) =>
    b.addEventListener("click", () => {
      audio.begin();
      chosen = i;
      save();
      menu();
    }),
  );
  ui.querySelector(".start")!.addEventListener("click", () => {
    save();
    audio.begin();
    started = running = true;
    ui.hidden = true;
    hud.hidden = false;
    last = performance.now();
    document.body.requestPointerLock()?.catch(() => {});
  });
}
document.addEventListener("pointerlockchange", () => {
  if (!document.pointerLockElement && running) menu();
});
onblur = () => {
  if (running) menu();
};
onkeydown = (e) => {
  if (!running) return;
  if (e.code === "Escape") {
    menu();
    return;
  }
  if (e.repeat) return;
  down.add(e.code);
  if (e.code === "KeyN") audio.toggleSound();
  if (e.code === "KeyX") ride = true;
  if (e.code === "KeyM") showMap = !showMap;
  if (e.code === "Space") e.preventDefault();
};
onkeyup = (e) => down.delete(e.code);
onmousemove = (e) => {
  if (running && !p.ride && (document.pointerLockElement || e.buttons)) {
    yaw -= e.movementX * 0.003;
    pitch = clamp(pitch - e.movementY * 0.003, -0.87, 0.32);
  }
};

function simulate(dt: number) {
  const k = ["KeyW", "KeyA", "KeyS", "KeyD", "ShiftLeft", "Space"]
    .map((key, i) => (down.has(key) ? "wasdrj"[i] : ""))
    .join("");
  const before = p.ride;
  if (
    !drive(
      state,
      p,
      { act: ride ? "ride" : "", k },
      dt * (chosen === 1 ? 1.22 : 1),
    )
  ) {
    if (before) yaw = p.a;
    p.a = yaw;
    if (chosen === 2 && k.includes("j") && !p.jumpHeld && p.v === 0) {
      p.v = 8.65;
      p.jumpHeld = true;
    }
    move(
      p,
      k,
      dt *
        ((chosen === 0 && k.includes("r")) ||
        (chosen === 4 && !k.includes("r")) ||
        (chosen === 5 && p.z > 160)
          ? 1.2
          : 1),
    );
  } else yaw = p.a;
  ride = false;
  if (complete(stage, p, chosen)) {
    stage++;
    audio.chime(true);
    save();
  }
}
const previous = new T.Vector3();
let lastText = "";
function frame(t: number) {
  let dt = Math.min(0.08, (t - last) / 1000);
  last = t;
  for (const a of avatars) a.root.visible = a === active();
  const hero = active();
  if (!running) {
    tokens.forEach((m) => (m.visible = false));
    roads(null, null, t);
    hero.root.position.set(0, 0, 4);
    hero.root.rotation.y = Math.PI - 0.24 + Math.sin(t * 0.0007) * 0.13;
    hero.pose(t, false, false, false, false);
    const mobile = innerWidth < 730;
    cam.fov = mobile ? 46 : 42;
    const shift = mobile
      ? 0
      : -Math.min(1.2, (innerWidth / innerHeight) * 0.57);
    cam.position.set(shift, 1.19, mobile ? 8.86 : 7.32);
    cam.lookAt(shift, mobile ? 0.15 : 1, 4);
  } else {
    while (dt > 0) {
      simulate(Math.min(dt, 0.016));
      dt -= 0.016;
    }
    audio.mix(p, state.cars.find((v) => v.driver === p.id)?.speed || 0);
    hero.root.visible = p.ride !== "Car";
    hero.root.position.set(p.x, p.y, p.z);
    hero.root.rotation.y = p.a;
    hero.pose(t, p.walk, p.run, p.v !== 0, !!p.ride);
    cam.fov = 64;
    cam.rotation.set(p.ride ? -0.25 : pitch, yaw, 0, "YXZ");
    cam.position.set(p.x, p.y + (p.ride ? 2.15 : 1.48), p.z);
    const back = p.ride ? 5.6 : 3.85;
    let distance = 0;
    for (let n = 0; n < back; n += 0.09) {
      const old = previous.copy(cam.position);
      cam.translateZ(0.09);
      if (
        cam.position.y < 0.2 ||
        !clear(cam.position.x, cam.position.z, cam.position.y, 0.13)
      ) {
        cam.position.copy(old);
        break;
      }
      distance += 0.09;
    }
    if (distance < 0.74) hero.root.visible = false;
    state.stage = stage;
    const task = tasks[stage];
    const note = roads(state, p, t);
    const range = showMap ? 520 : chosen === 6 ? 155 : 95;
    const dots = (x: number, z: number, icon: string, color: string) => {
      const dx = showMap ? x : x - p.x,
        dz = showMap ? z : z - p.z;
      return (
        '<i style="left:' +
        (50 + (100 * dx) / range) +
        "%;top:" +
        (50 + (100 * dz) / range) +
        "%;color:" +
        color +
        '">' +
        icon +
        "</i>"
      );
    };
    let pins = "";
    tokens.forEach((m, i) => {
      const d = Math.hypot(m.position.x - p.x, m.position.z - p.z);
      if (!found.has(i) && d < 1.2) {
        found.add(i);
        audio.chime();
        save();
      }
      m.visible = !found.has(i) && d < 65;
      if (m.visible) {
        m.rotation.y = t * 0.002;
        m.position.y = 1 + 0.12 * Math.sin(t * 0.003 + i);
      }
      if (!found.has(i))
        pins += dots(m.position.x, m.position.z, "•", "#ffe3a2");
    });
    for (const v of state.cars)
      pins += dots(v.x, v.z, v.kind === "Bike" ? "B" : "C", "#7ffce0");
    if (task) pins += dots(task.x, task.z, "◆", "#ffa32d");
    const text =
      '<div class="quest"><small>' +
      (p.z > 160 ? "GOLD COAST" : p.z < 0 ? "NORTH DISTRICT" : "SOUTH COAST") +
      "　 /　 ⚙ " +
      found.size +
      " of " +
      tokens.length +
      "</small><br>" +
      (note || "") +
      (task ? "" : "<br>Signal restored · Free roam") +
      '</div><div class="map ' +
      (showMap ? "wide" : "") +
      '">' +
      pins +
      dots(p.x, p.z, "▲", "white") +
      '</div><div class="hint">M map　 X ride　 Space jump　 Esc explorers　 N • ' +
      audio.label() +
      "</div>";
    if (text !== lastText) {
      hud.innerHTML = text;
      lastText = text;
    }
  }
  cam.updateProjectionMatrix();
  stream(120);
  renderer.render(scene, cam);
  requestAnimationFrame(frame);
}
menu();
requestAnimationFrame(frame);
