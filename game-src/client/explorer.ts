import * as T from "three";
import { scene } from "./render.ts";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export const crew = [
  ["Pip", "Courier", "Fastest sprint", 0xb04028, 0xffb651, 0x46221b, 0x43ccba],
  ["Finn", "Pilot", "Quicker vehicles", 0x96451c, 0xc6f3ec, 0x261c21, 0x77eafa],
  ["Rowan", "Mechanic", "Higher jumps", 0x667031, 0xffac29, 0xa34d18, 0x8de2cd],
  [
    "Bram",
    "Captain",
    "Longer beacon range",
    0x78342b,
    0xe6ac56,
    0x5f3027,
    0x91e045,
  ],
  ["Oak", "Pathfinder", "Fast walking", 0x966130, 0xe66e14, 0x623224, 0xd3af6d],
  ["Tide", "Diver", "Faster on sand", 0x17657a, 0x5ff3de, 0x293444, 0x48ccfc],
  [
    "Ash",
    "Navigator",
    "Wide treasure radar",
    0x553592,
    0xf496c9,
    0x362336,
    0xd7baff,
  ],
] as const;
const sphere = new T.SphereGeometry(1, 20, 16),
  cube = new RoundedBoxGeometry(1, 1, 1, 2, 0.18),
  cone = new T.ConeGeometry(1, 1, 9),
  cylinder = new T.CylinderGeometry(0.9, 1, 1, 16);
const textures = crew.map((_, i) => {
  const tex = new T.TextureLoader().load("./scout" + (i + 1) + ".png");
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
});
const mats = new Map<number, T.Material>();
function part(
  g: T.Object3D,
  geo: T.BufferGeometry,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: number,
) {
  if (!mats.has(c)) mats.set(c, new T.MeshToonMaterial({ color: c }));
  const m = new T.Mesh(geo, mats.get(c));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
export function explorer(i: number) {
  const [, , , coat, trim, hair, lens] = crew[i],
    skin = 0xffc08b,
    leather = 0x472821,
    gold = 0xffbd55;
  const root = new T.Group(),
    body = new T.Group(),
    head = new T.Group();
  scene.add(root);
  root.add(body);
  body.add(head);
  head.position.y = 0.915;
  const limbs: T.Group[][] = [];
  const face = new T.SphereGeometry(1, 48, 32, 0, Math.PI);
  const [cx, cy, rx, ry] = [
    [370, 196, 76, 74],
    [370, 205, 76, 77],
    [370, 253, 77, 64],
    [370, 242, 72, 86],
    [370, 266, 80, 89],
  ][Math.min(i, 4)];
  for (let k = 0; k < face.attributes.position.count; k++) {
    const pos = face.attributes.position;
    face.attributes.uv.setXY(
      k,
      (cx + rx * pos.getX(k) * (1 - 0.28 * Math.max(0, -pos.getY(k)))) / 740,
      1 - (cy - ry * pos.getY(k)) / 740,
    );
  }
  const front = new T.Mesh(face, new T.MeshBasicMaterial({ map: textures[i] }));
  front.scale.set(0.306, 0.316, 0.293);
  front.rotation.y = Math.PI;
  head.add(front);
  part(head, sphere, 0, 0.047, 0.046, 0.326, 0.349, 0.31, hair);
  part(head, sphere, 0, 0.25, 0.01, 0.345, 0.202, 0.346, hair);
  part(head, cylinder, 0, 0.23, 0, 0.355, 0.071, 0.352, leather);
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 0.099;
    part(
      head,
      cone,
      x,
      0.36 + Math.sin(j * 0.77) * 0.045,
      0.014,
      0.126,
      0.23 + 0.033 * ((i + j) % 4),
      0.179,
      hair,
    ).rotation.z = (i % 2 ? -1 : 1) * (0.48 + x * 1.2);
  }
  for (let j = 0; j < 3; j++)
    part(body, sphere, 0, 0.233 + j * 0.068, -0.154, 0.015, 0.015, 0.016, gold);
  for (const s of [-1, 1]) {
    part(body, cube, s * 0.122, 0.326, -0.123, 0.028, 0.313, 0.04, leather);
    part(body, cube, s * 0.107, 0.322, 0.241, 0.027, 0.284, 0.026, gold);
    part(
      head,
      cone,
      s * 0.246,
      0.242,
      -0.124,
      0.068,
      0.245,
      0.099,
      hair,
    ).rotation.z = s * 2.69;
  }
  part(body, cylinder, 0, 0.286, 0, 0.218, 0.54, 0.154, coat);
  part(body, cylinder, 0, 0.075, 0, 0.243, 0.165, 0.184, coat);
  part(body, cylinder, 0, 0.156, 0, 0.236, 0.092, 0.182, leather);
  part(body, cube, 0, 0.157, -0.18, 0.104, 0.078, 0.036, gold);
  part(body, sphere, 0, 0.547, 0, 0.261, 0.104, 0.229, trim);
  part(body, cone, 0, 0.476, -0.131, 0.199, 0.234, 0.102, trim).rotation.z =
    Math.PI;
  part(body, cube, 0, 0.318, 0.16, 0.313, 0.34, 0.155, leather);
  part(body, cube, 0, 0.363, 0.231, 0.302, 0.138, 0.047, coat);
  part(body, cube, 0, 0.299, 0.26, 0.061, 0.066, 0.025, gold);
  for (const s of [-1, 1]) {
    part(head, sphere, s * 0.307, -0.027, 0, 0.057, 0.087, 0.05, skin);
    part(head, sphere, s * 0.151, 0.238, -0.296, 0.133, 0.126, 0.067, leather);
    part(head, sphere, s * 0.151, 0.238, -0.324, 0.117, 0.111, 0.06, gold);
    part(head, sphere, s * 0.151, 0.238, -0.341, 0.095, 0.091, 0.052, lens);
    part(
      head,
      sphere,
      s * 0.151 - 0.025,
      0.27,
      -0.39,
      0.017,
      0.022,
      0.006,
      0xffffff,
    );
    part(body, cube, s * 0.217, 0.112, 0, 0.086, 0.143, 0.14, leather);
    const arm = new T.Group(),
      leg = new T.Group(),
      shin = new T.Group();
    body.add(arm, leg);
    leg.add(shin);
    arm.position.set(0.24 * s, 0.477, 0);
    arm.rotation.z = s * 0.19;
    leg.position.set(0.119 * s, 0.013, 0);
    shin.position.y = -0.307;
    limbs.push([arm, leg, shin]);
    part(arm, cylinder, 0, -0.217, 0, 0.068, 0.38, 0.067, i < 2 ? skin : coat);
    part(arm, sphere, 0, -0.037, 0, 0.109, 0.125, 0.112, coat);
    part(arm, cylinder, 0, -0.098, 0, 0.109, 0.052, 0.112, trim);
    part(arm, cylinder, 0, -0.33, 0, 0.088, 0.163, 0.085, leather);
    part(arm, sphere, 0, -0.461, -0.014, 0.074, 0.099, 0.082, leather);
    part(arm, sphere, 0, -0.307, -0.084, 0.034, 0.034, 0.013, gold);
    part(
      leg,
      sphere,
      0,
      -0.145,
      0,
      0.111,
      0.233,
      0.119,
      i === 2 ? 0x414b26 : 0x402729,
    );
    part(shin, cylinder, 0, -0.144, 0, 0.084, 0.32, 0.091, leather);
    part(shin, cylinder, 0, -0.042, 0, 0.101, 0.068, 0.104, coat);
    part(shin, sphere, 0, -0.042, -0.099, 0.033, 0.033, 0.014, trim);
    part(shin, cube, 0, -0.304, -0.046, 0.193, 0.137, 0.298, leather);
    part(shin, cube, 0, -0.361, -0.046, 0.2, 0.04, 0.301, 0x241d22);
  }
  if (i === 1 || i === 5)
    for (const s of [-1, 1])
      part(body, cylinder, s * 0.139, 0.35, 0.234, 0.051, 0.437, 0.051, trim);
  if (i === 2 || i === 6)
    part(head, cylinder, 0, 0.405, 0, 0.253, 0.129, 0.26, coat);
  if (i === 3 || i === 6)
    part(body, cube, 0, 0.18, 0.17, 0.438, 0.64, 0.053, coat).rotation.x =
      -0.24;
  if (i >= 4)
    part(head, cone, 0, -0.226, -0.144, 0.213, 0.303, 0.128, hair).rotation.z =
      Math.PI;
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.37, 24),
    new T.MeshBasicMaterial({
      color: 0x1c1210,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.067;
  root.add(shadow);
  return {
    root,
    pose(
      t: number,
      walking: boolean,
      running: boolean,
      air: boolean,
      bike: boolean,
    ) {
      const swing = walking
        ? Math.sin(t * (running ? 0.016 : 0.011)) * (running ? 0.86 : 0.59)
        : 0;
      body.position.y =
        (bike ? 0.85 : 0.676) +
        Math.abs(swing) * 0.054 +
        0.006 * Math.sin(t * 0.003);
      body.rotation.x = bike ? -0.27 : running ? -0.11 : 0;
      head.rotation.y = Math.sin(t * 0.001) * 0.087;
      shadow.visible = !air && !bike;
      limbs.forEach(([arm, leg, shin], j) => {
        const phase = j ? swing : -swing;
        arm.rotation.x = bike ? 1.12 : air ? 0.94 : -phase * 0.86;
        arm.rotation.z = (j ? 1 : -1) * (air ? 0.9 : 0.18);
        leg.rotation.x = bike ? 1.23 : air ? (j ? 0.46 : 1.09) : phase;
        shin.rotation.x = bike ? -1.65 : air ? -1 : -Math.max(0, -phase) * 0.76;
      });
    },
  };
}
