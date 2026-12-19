import { clear, clamp } from "./sim.ts";
export const missions = [
  { x: -5, z: -10, title: "Signal lost • Jump onto the relay crate" },
  { x: -10.5, z: -16, title: "Safe house • Recover the radio inside" },
  { x: 0, z: -56, title: "Breakout • Drive to the north junction" },
  { x: 0, z: -56, title: "Hold the line • Exit and defeat 3 guards" },
  { x: 0, z: 90, title: "Evacuation • Reach the south gate" },
];
export function fleet() {
  return [
    [-2.45, 4],
    [2.45, 4],
    [-5.3, -18],
    [5.3, -15],
    [-5.3, -58],
    [5.3, -58],
  ].map(([x, z], i) => ({
    kind: i % 2 ? "Bike" : "Car",
    x,
    z,
    a: 0,
    travel: 0,
    speed: 0,
    driver: "",
  }));
}
export function drive(r: any, p: any, i: any, dt: number) {
  const cars = r.cars;
  let v = cars.find((c: any) => c.driver === p.id);
  if (i.act === "ride") {
    i.act = "";
    if (v) {
      for (const s of [1, -1]) {
        const x = v.x + s * Math.cos(v.a) * 1.7,
          z = v.z - s * Math.sin(v.a) * 1.7;
        if (clear(x, z)) {
          Object.assign(p, { x, z, ride: "" });
          v.driver = "";
          v.speed = 0;
          return false;
        }
      }
    } else {
      v = cars
        .filter(
          (c: any) =>
            !c.driver &&
            Math.hypot(c.x - p.x, c.z - p.z) < 3.8 &&
            clear((c.x + p.x) / 2, (c.z + p.z) / 2, 0, 0.05),
        )
        .sort(
          (a: any, b: any) =>
            Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z),
        )[0];
      if (v) {
        v.driver = p.id;
        p.ride = v.kind;
      }
    }
  }
  if (!v) {
    p.ride = "";
    return false;
  }
  const bike = v.kind === "Bike",
    k = i.k || "",
    throttle = +k.includes("w") - +k.includes("s");
  v.speed = throttle
    ? clamp(v.speed + throttle * dt * (bike ? 15 : 11), -8, bike ? 30 : 23)
    : v.speed * Math.exp(-dt * 2);
  const angle =
    v.a +
    (+k.includes("a") - +k.includes("d")) *
      dt *
      (bike ? 2.3 : 1.65) *
      clamp(v.speed / 3, -1, 1);
  const x = v.x - Math.sin(angle) * dt * v.speed,
    z = v.z - Math.cos(angle) * dt * v.speed;
  const radius = bike ? 0.45 : 1;
  if (
    [-1, 0, 1].every((s) =>
      clear(
        x + s * Math.sin(angle) * (bike ? 0.65 : 1.1),
        z + s * Math.cos(angle) * (bike ? 0.65 : 1.1),
        0,
        radius,
      ),
    ) &&
    cars.every(
      (c: any) =>
        c === v ||
        Math.hypot(c.x - x, c.z - z) > radius + (c.kind === "Bike" ? 0.7 : 1.3),
    )
  )
    Object.assign(v, { x, z, a: angle });
  else v.speed = 0;
  v.travel += v.speed * dt;
  Object.assign(p, {
    x: v.x,
    z: v.z,
    a: v.a,
    b: 0,
    y: 0,
    v: 0,
    jumpHeld: false,
    walk: false,
    aim: false,
    c: false,
    run: false,
  });
  return true;
}
export function progress(r: any, p: any) {
  const n = r.stage,
    m = missions[n];
  if (!m || p.dead) return;
  const near = Math.hypot(p.x - m.x, p.z - m.z);
  if (
    [
      near < 1.5 && p.y >= 1.2 && p.v === 0,
      near < 2 && !p.ride,
      near < 7 && !!p.ride,
      p.kills >= 3 && !p.ride,
      near < 6,
    ][n]
  ) {
    r.stage++;
    p.hp = 100;
    p.armor = 50;
    p.xp += 150;
    r.feed = "Checkpoint secured • +150 XP";
    if (r.stage === 3)
      r.bots.forEach((b: any, j: number) => {
        b.x = (j % 2 ? 1 : -1) * (3 + Math.floor(j / 2) * 4);
        b.z = -72 - j * 2;
      });
  }
}
