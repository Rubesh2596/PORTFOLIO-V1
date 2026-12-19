import * as T from "three";
import { scene, box } from "./render.ts";
import { missions } from "../shared/roads.ts";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.16);
const tire = new T.CylinderGeometry(1, 1, 1, 22);
function vehicle(bike: boolean) {
  const group = new T.Group(),
    wheels: T.Group[] = [];
  const paint = bike ? 0xff6823 : 0x267f96,
    dark = 0x16202a,
    metal = 0x9ba8a7;
  const part = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
  ) => {
    const m = box(group, x, y, z, w, h, d, c);
    m.geometry = rounded;
    return m;
  };
  for (const side of [-1, 1]) {
    for (const lane of bike ? [0] : [-1, 1]) {
      const wheel = new T.Group();
      wheel.position.set(lane * 0.88, 0.39, side * (bike ? 0.76 : 1.32));
      group.add(wheel);
      wheels.push(wheel);
      for (const [r, depth, c] of [
        [0.39, 0.25, 0x14161a],
        [0.242, 0.27, metal],
        [0.13, 0.29, dark],
      ]) {
        const m = box(wheel, 0, 0, 0, r, depth, r, c);
        m.geometry = tire;
        m.rotation.z = Math.PI / 2;
      }
      box(wheel, 0, 0, 0, 0.3, 0.055, 0.415, 0x34404c);
    }
    if (bike) {
      part(side * 0.147, 0.62, -0.66, 0.065, 0.84, 0.066, metal).rotation.x =
        0.32;
      part(side * 0.16, 0.42, 0.46, 0.067, 0.1, 0.74, dark);
      part(side * 0.22, 0.34, 0.39, 0.085, 0.095, 0.87, metal);
      part(side * 0.23, 0.39, 0, 0.18, 0.06, 0.12, dark);
    } else {
      part(side * 0.59, 0.8, -2.06, 0.48, 0.16, 0.06, 0xffefb4);
      part(side * 0.58, 0.83, 2.06, 0.53, 0.15, 0.06, 0xff4026);
      part(side * 0.99, 1.18, -0.62, 0.25, 0.14, 0.23, paint);
      part(side * 0.91, 0.96, 0.18, 0.06, 0.05, 3.48, 0xffab4f);
      part(side * 0.84, 1.35, 0.24, 0.09, 0.66, 0.105, paint);
      part(0, 0.44, side * 2.02, 1.9, 0.18, 0.18, dark);
    }
  }
  if (bike) {
    part(0, 0.6, 0, 0.42, 0.47, 0.58, dark);
    part(0, 0.84, -0.25, 0.48, 0.36, 0.68, paint).rotation.x = 0.2;
    part(0, 0.82, 0.34, 0.43, 0.165, 0.84, dark);
    part(0, 0.91, 0.754, 0.42, 0.11, 0.27, 0xfa4422);
    part(0, 1.14, -0.51, 0.86, 0.062, 0.08, dark);
    part(0, 1, -0.72, 0.31, 0.25, 0.14, 0xffe4a4);
  } else {
    part(0, 0.72, 0, 1.84, 0.62, 4.12, paint);
    part(0, 1.31, 0.14, 1.68, 0.73, 2.31, 0x173042);
    part(0, 1.68, 0.14, 1.72, 0.11, 2.32, paint);
    part(0, 0.72, -2.07, 0.65, 0.24, 0.05, dark);
    part(0, 0.71, 2.07, 0.44, 0.18, 0.03, 0xfed569);
    for (const s of [-1, 1]) {
      part(s * 0.59, 1.055, 0.14, 0.09, 0.07, 3.8, dark);
      part(s * 0.56, 1.8, 0.12, 0.075, 0.11, 2, metal);
    }
  }
  scene.add(group);
  return { group, wheels };
}
const pool: ReturnType<typeof vehicle>[] = [];
const beacon = new T.Group();
scene.add(beacon);
const gold = new T.MeshBasicMaterial({ color: 0xffc248 });
const ring = new T.Mesh(new T.TorusGeometry(0.93, 0.048, 6, 32), gold);
ring.rotation.x = Math.PI / 2;
beacon.add(ring);
const marker = new T.Mesh(new T.OctahedronGeometry(0.27), gold);
beacon.add(marker);
export function roads(snap: any, p: any, t: number) {
  pool.forEach((m) => (m.group.visible = false));
  beacon.visible = false;
  if (!snap) return "";
  let hint = "";
  snap.cars.forEach((v: any, i: number) => {
    const { group, wheels } = (pool[i] ??= vehicle(v.kind === "Bike"));
    group.visible = Math.hypot(v.x - p.x, v.z - p.z) < 95;
    group.position.set(v.x, 0, v.z);
    group.rotation.y = v.a;
    for (const wheel of wheels) wheel.rotation.x = -((v.travel || 0) / 0.39);
    if (v.driver === p.id)
      hint =
        v.kind +
        " • " +
        Math.round(Math.abs(v.speed) * 3.6) +
        " km/h • WASD drive • X exit";
    else if (
      !hint &&
      !p.ride &&
      !v.driver &&
      Math.hypot(v.x - p.x, v.z - p.z) < 3.8
    )
      hint = "X • Ride " + v.kind;
  });
  const m = snap.tasks ? snap.tasks[snap.stage] : missions[snap.stage];
  if (m) {
    beacon.visible = !!snap.tasks || snap.stage !== 3;
    beacon.position.set(m.x, (m.height || 0) + 0.13, m.z);
    marker.rotation.y = t * 0.002;
    marker.position.y = 1.55 + Math.sin(t * 0.003) * 0.16;
    const bearing = Math.atan2(m.x - p.x, p.z - m.z) + p.a;
    const dir = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
      ((Math.round((bearing * 4) / Math.PI) % 8) + 8) % 8
    ];
    hint +=
      "<br>" +
      (snap.stage + 1) +
      "/5 • " +
      m.title +
      " • " +
      (!snap.tasks && snap.stage === 3
        ? p.kills + "/3"
        : dir + " " + Math.round(Math.hypot(p.x - m.x, p.z - m.z)) + " m");
  }
  return hint;
}
