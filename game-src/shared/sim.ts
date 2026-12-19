export const blocks: number[][] = [[5, 0, 3, 3, 4]];
for (let x = -210; x <= 210; x += 60)
  for (let z = -210; z <= 210; z += 60) {
    if (z > 160 || (x < -100 && z > 0)) continue;
    let city = x < 60 && z < 0,
      industrial = x > 60 && z < 0;
    let h = city
      ? 17 + Math.abs(Math.sin(x * 9 + z)) * 65
      : industrial
        ? 11
        : 6;
    blocks.push([x, z, city ? 25 : 32, city ? 30 : 21, h]);
    if (industrial || z > 0)
      for (let i = -1; i < 2; i++) blocks.push([x + i * 10, z - 19, 8, 3, 3]);
  }
for (let x = -200; x <= 200; x += 40) blocks.push([x, 186, 14, 10, 5]);
export const houses: number[][] = [];
export const walls: number[][] = [];
for (const x of [-10.5, 10.5])
  for (const z of [-36, -16, 18, 42]) {
    houses.push([x, z]);
    for (const s of [-1, 1]) {
      walls.push([x + s * 3.4, z, 0.2, 9, 3.65]);
      for (const side of [-1, 1])
        walls.push([x + side * 2.25, z + s * 4.4, 2.5, 0.2, 3.65]);
    }
  }
blocks.push(...walls);
for (const x of [-5, 5])
  for (const z of [-29, -10, 13, 31]) blocks.push([x, z, 2.4, 1.25, 1.24]);
export const props: number[][] = [];
for (const sign of [-1, 1]) {
  for (const z of [-24, -5, 22, 38, 68, 85]) {
    props.push(
      [sign * 5.4, z, 2.5, 0.65, 0.91],
      [sign * 5.4, z + 2, 1.45, 1.45, 0.56],
    );
  }
  for (const [i, h] of [0.65, 1.35, 2.1, 2.86].entries())
    props.push([sign * 9, 55 + i * 1.85, 3, 1.8, h]);
}
for (const [x, z] of houses)
  props.push([x - 2.5, z, 1.1, 2.5, 0.85], [x + 2.5, z + 1.8, 1.1, 1.7, 1.68]);
export const buildings = blocks.filter((b) => b[4] >= 5);
for (const b of buildings) {
  blocks.splice(blocks.indexOf(b), 1);
  const [x, z, w, d, h] = b;
  for (const side of [-1, 1]) {
    walls.push([x + side * (w / 2 - 0.16), z, 0.32, d, h]);
    blocks.push(walls[walls.length - 1]);
    for (const k of [-1, 1])
      blocks.push([
        x + k * (w / 4 + 0.65),
        z + side * (d / 2 - 0.16),
        w / 2 - 1.3,
        0.32,
        h,
      ]);
    props.push([x + side * w * 0.295, z, 2, 3, 0.85]);
  }
}
blocks.push(...props);
// Spatial bins keep movement, camera sweeps and AI navigation local.
const grid = new Map<number, number[][]>();
for (const b of blocks) {
  const [x, z, w, d] = b;
  for (
    let i = Math.floor((x - w / 2 - 1.1) / 12);
    i <= Math.floor((x + w / 2 + 1.1) / 12);
    i++
  )
    for (
      let j = Math.floor((z - d / 2 - 1.1) / 12);
      j <= Math.floor((z + d / 2 + 1.1) / 12);
      j++
    ) {
      const key = i * 100 + j;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key)!.push(b);
    }
}
const nearby = (x: number, z: number) =>
  grid.get(Math.floor(x / 12) * 100 + Math.floor(z / 12)) || [];
export function floorAt(x: number, z: number) {
  let top = 0;
  for (const [X, Z, w, d, h] of nearby(x, z))
    if (Math.abs(X - x) < w / 2 + 0.34 && Math.abs(Z - z) < d / 2 + 0.34)
      top = Math.max(top, h);
  return top;
}
export const clamp = (v: number, a: number, b: number) =>
  Math.max(a, Math.min(b, v));
export function player(id = "local") {
  return {
    id,
    ride: "",
    jumpHeld: false,
    x: 0,
    z: 6,
    y: 0,
    v: 0,
    a: 0,
    b: 0,
    c: false,
    run: false,
    walk: false,
    aim: false,
    hp: 100,
    armor: 50,
    dead: 0,
    kills: 0,
    deaths: 0,
    xp: 0,
    team: "",
    hurt: 0,
    hit: 0,
    slot: 0,
    load: [0, 1, 2, 3, 4],
    ammo: guns.map((g) => g.mag),
    reserve: guns.map((g) => g.mag * 4),
    cool: 0,
    reload: 0,
    swap: 0,
    held: false,
    flash: 0,
  };
}
export type P = ReturnType<typeof player>;
export function clear(x: number, z: number, y = 0, r = 0.34) {
  return (
    Math.abs(x) < 248 &&
    Math.abs(z) < 248 &&
    !(r > 1.1 ? blocks : nearby(x, z)).some(
      ([X, Z, w, d, h]) =>
        Math.abs(X - x) < w / 2 + r && Math.abs(Z - z) < d / 2 + r && y < h,
    )
  );
}
export function move(p: P, k: string, dt: number) {
  p.c = k.includes("c");
  p.aim = k.includes("q");
  p.run = !p.c && !p.aim && k.includes("r");
  let f = +k.includes("w") - +k.includes("s"),
    l = +k.includes("d") - +k.includes("a"),
    s =
      ((p.c ? 2 : p.run ? 8 : p.aim ? 3 : 5) * dt) /
      Math.max(1, Math.hypot(f, l)),
    u = Math.sin(p.a),
    v = Math.cos(p.a);
  p.walk = !!(f || l);
  const ground = floorAt(p.x, p.z);
  if (k.includes("j") && !p.jumpHeld && p.y <= ground + 0.01) p.v = 7.55;
  p.jumpHeld = k.includes("j");
  p.v -= 17 * dt;
  p.y = Math.max(ground, p.y + p.v * dt);
  if (p.y === ground) p.v = 0;
  let x = p.x + (l * v - f * u) * s,
    z = p.z - (f * v + l * u) * s;
  if (clear(x, p.z, p.y)) p.x = x;
  if (clear(p.x, z, p.y)) p.z = z;
}
export const guns = [
  ["Kite 30", 30, 24, 0.095, 1.8, 135, 0.019, 41, true],
  ["Mako 8", 8, 92, 1, 2.6, 360, 0.009, 13, false],
  ["Flux 40", 40, 16, 0.062, 1.5, 80, 0.03, 48, true],
  ["Breaker", 6, 15, 0.77, 2.5, 48, 0.092, 52, false],
  ["Gull 12", 12, 32, 0.22, 1.3, 85, 0.027, 50, false],
  ["Anvil", 80, 29, 0.126, 4, 175, 0.026, 42, true],
  ["Heron", 20, 47, 0.18, 2, 200, 0.012, 31, false],
].map(([name, mag, damage, delay, time, range, spread, zoom, auto]: any[]) => ({
  name,
  mag,
  damage,
  delay,
  time,
  range,
  spread,
  zoom,
  auto,
}));
export const weapon = (p: P) => p.load[p.slot];
export function ray(
  x: number,
  y: number,
  z: number,
  a: number,
  b: number,
  max: number,
  targets: P[],
) {
  let u = -Math.sin(a) * Math.cos(b),
    v = Math.sin(b),
    w = -Math.cos(a) * Math.cos(b),
    dist = max,
    target: P | undefined,
    head = false;
  function check(
    X: number,
    Z: number,
    W: number,
    D: number,
    H: number,
    Y: number,
    t?: P,
  ) {
    let l = 0,
      r = dist;
    for (let [o, d, h] of [
      [x - X, u, W / 2],
      [z - Z, w, D / 2],
      [y - Y - H / 2, v, H / 2],
    ]) {
      if (Math.abs(d) < 1e-7) {
        if (Math.abs(o) > h) return;
        continue;
      }
      let A = (-h - o) / d,
        B = (h - o) / d;
      l = Math.max(l, Math.min(A, B));
      r = Math.min(r, Math.max(A, B));
      if (r < l) return;
    }
    if (l < dist) {
      dist = l;
      target = t;
      head = y + v * l > Y + H - 0.34;
    }
  }
  for (const [X, Z, W, D, H] of buildings) check(X, Z, W, D, H - 3.1, 3.1);
  for (const [X, Z] of houses)
    for (const side of [-1, 1]) check(X, Z + side * 4.4, 2, 0.2, 1.14, 2.51);
  for (let [X, Z, W, D, H] of blocks) check(X, Z, W, D, H, 0);
  for (let t of targets) check(t.x, t.z, 0.64, 0.64, t.c ? 1.23 : 1.86, t.y, t);
  return {
    target,
    head,
    x: x + u * dist,
    y: y + v * dist,
    z: z + w * dist,
    dist,
  };
}
export function arms(
  p: P,
  dt: number,
  act: string,
  fire: boolean,
  targets: P[],
) {
  let i = weapon(p),
    g = guns[i],
    shots: ReturnType<typeof ray>[] = [];
  p.cool -= dt;
  p.swap = Math.max(0, p.swap - dt);
  p.flash = Math.max(0, p.flash - dt);
  if (p.reload > 0 && (p.reload -= dt) <= 0) {
    let n = Math.min(g.mag - p.ammo[i], p.reserve[i]);
    p.ammo[i] += n;
    p.reserve[i] -= n;
    p.reload = 0;
  }
  if (!p.swap && !p.reload) {
    let slot =
      act == "next"
        ? (p.slot + 1) % 5
        : act == "prev"
          ? (p.slot + 4) % 5
          : /^[1-5]$/.test(act)
            ? Number(act) - 1
            : p.slot;
    if (slot != p.slot) {
      p.swap = 0.35;
      p.slot = slot;
    } else if (
      (act == "reload" || !p.ammo[i]) &&
      p.reserve[i] &&
      p.ammo[i] < g.mag
    )
      p.reload = g.time;
    else if (fire && (!p.held || g.auto) && p.cool <= 0 && p.ammo[i]) {
      p.cool = g.delay;
      p.flash = 0.065;
      p.ammo[i]--;
      for (let n = 0; n < (i == 3 ? 9 : 1); n++) {
        let s = g.spread * (p.aim && i != 3 ? 0.12 : 1) * (p.run ? 2 : 1),
          a = p.a + (Math.random() - 0.5) * s,
          b = p.b + (Math.random() - 0.5) * s,
          y = p.y + (p.c ? 1 : 1.62);
        let hit = ray(p.x, y, p.z, a, b, g.range, targets);
        if (i == 1)
          hit = ray(
            p.x,
            y,
            p.z,
            a,
            b - (4.9 * hit.dist) / 250000,
            g.range,
            targets,
          );
        shots.push(hit);
      }
    }
  }
  p.held = fire;
  return shots;
}
export function damage(p: P, t: P, n: number) {
  if (t.dead) return false;
  let absorb = Math.min(t.armor, n);
  t.armor -= absorb;
  t.hp = Math.max(0, t.hp - n + absorb);
  t.hurt = 0.4;
  p.hit = 0.18;
  if (!t.hp) {
    t.dead = 3;
    t.deaths++;
    p.kills++;
    p.xp += 100;
    return true;
  }
  return false;
}
export function health(p: P, dt: number, x = 0, z = 6) {
  p.hit = Math.max(0, p.hit - dt);
  p.hurt = Math.max(0, p.hurt - dt);
  if (p.dead && (p.dead -= dt) <= 0) {
    Object.assign(p, {
      x,
      z,
      y: 0,
      v: 0,
      ride: "",
      jumpHeld: false,
      hp: 100,
      armor: 50,
      dead: 0,
      ammo: guns.map((g) => g.mag),
      reserve: guns.map((g) => 4 * g.mag),
      reload: 0,
    });
  }
}
