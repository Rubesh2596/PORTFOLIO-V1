import * as T from "three";
import { blocks, houses, buildings, props } from "../shared/sim.ts";
import { scene, cam, sun, box } from "./render.ts";
const chunks = new Map<string, { g: T.Group; parts: number[][] }>();
function add(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: number,
  far = false,
  pitch = 0,
) {
  let k = far ? "base" : Math.floor(x / 55) + "," + Math.floor(z / 55);
  if (!chunks.has(k)) chunks.set(k, { g: new T.Group(), parts: [] });
  chunks.get(k)!.parts.push([x, y, z, w, h, d, c, pitch]);
}
let seed = 501;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const sea = box(scene, 0, -0.36, 435, 1300, 0.5, 450, 0x317a84);
export function world() {
  add(0, -0.09, 206, 520, 0.19, 81, 0xe5c194, true);
  for (let i = -240; i <= 240; i += 60) {
    add(i, 0.01, -25, 15, 0.03, 443, 0x404651, true);
    if (i <= 180) add(0, 0.011, i, 495, 0.034, 14, 0x404651, true);
    for (let j = -240; j < 180; j += 9) {
      add(i, 0.033, j, 0.12, 0.01, 4, 0xf9d68b);
      if (i <= 180) add(j, 0.034, i, 4, 0.01, 0.12, 0xf9d68b);
      if (j % 36 == 0) {
        add(i - 7, 3, j, 0.14, 6, 0.14, 0x222b32);
        add(i - 6, 6, j, 2.2, 0.12, 0.28, 0x252c36);
        add(i - 5.3, 5.9, j, 0.78, 0.08, 0.24, 0xffedaa);
      }
    }
  }
  function house(
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    open: boolean,
  ) {
    const paint = [0xe2c398, 0xb4c8c5, 0xc77e59, 0xe3d7bf][
      Math.floor(rand() * 4)
    ];
    const tile = [0x953f2a, 0x43525a, 0xad5433][Math.floor(rand() * 3)];
    const slope = Math.atan2(1.65, d / 2);
    const roofLen = (d / 2 + 0.56) / Math.cos(slope);
    if (!open) add(x, (h + 3.1) / 2, z, w, h - 3.1, d, paint, true);
    else add(x, 0.026, z, w, 0.05, d, 0x987255);
    add(x, h + 0.03, z, w + 0.6, 0.19, d + 0.65, 0x443932, true);
    for (const s of [-1, 1]) {
      const rz = z + s * (d / 4 + 0.28);
      add(x, h + 0.91, rz, w + 1, 0.18, roofLen, tile, true, s * slope);
      for (let i = 1; i < roofLen / 0.34; i++) {
        const q = i * 0.34;
        add(
          x,
          h + 1.89 - q * Math.sin(slope),
          z + s * q * Math.cos(slope),
          w + 1,
          0.047,
          0.09,
          0x5a3529,
        );
      }
      add(x + s * (w / 2 - 0.18), h + 0.76, z, 0.27, 1.44, d * 0.49, paint);
      const front = z + (s * d) / 2;
      if (open) {
        for (const k of [-1, 1])
          add(x + k * 2.25, h / 2, front - s * 0.1, 2.5, h, 0.2, paint, true);
        add(x, 3.08, front - s * 0.1, 2, 1.14, 0.2, paint, true);
        add(x + s * 3.4, h / 2, z, 0.2, h, d, paint, true);
      }
      for (const k of [-1, 1])
        add(x + k * 1.03, 1.27, front, 0.12, 2.6, 0.24, 0x604837);
      add(x, 2.59, front, 2.27, 0.15, 0.25, 0x604837);
      add(x, 2.89, front + s * 0.48, 2.76, 0.11, 1.13, tile, false, s * 0.18);
      for (let story = 0; story < h - 2; story += 3) {
        for (const k of [-1, 1])
          for (let a = 2.22; a < w / 2 - 0.48; a += 3.15) {
            const X = x + k * a,
              Y = story + 1.59;
            add(X, Y, front, 1.39, 1.6, 0.12, 0xf0e3c9);
            add(X, Y, front + s * 0.076, 1.21, 1.41, 0.05, 0x25404b);
            add(X, Y, front + s * 0.12, 0.054, 1.44, 0.05, 0xf7eacb);
            add(X, Y + 0.16, front + s * 0.12, 1.24, 0.05, 0.05, 0xf7eacb);
            add(X, Y - 0.81, front, 1.57, 0.095, 0.43, 0xe9ddc8);
            for (const j of [-1, 1])
              add(X + j * 0.85, Y, front, 0.27, 1.52, 0.16, 0x36515a);
          }
        for (let a = -d / 2 + 2; a < d / 2 - 1; a += 3.1) {
          const X = x + (s * w) / 2;
          add(X, story + 1.6, z + a, 0.11, 1.65, 1.5, 0xeee0ce);
          add(X + s * 0.08, story + 1.6, z + a, 0.08, 1.45, 1.29, 0x294553);
          add(X + s * 0.14, story + 1.6, z + a, 0.05, 1.44, 0.06, 0xf2e9d1);
        }
      }
    }
    add(x, h + 1.79, z, w + 1.08, 0.22, 0.23, tile, true);
    add(x + w * 0.29, h + 1.48, z + 0.92, 0.63, 2.6, 0.72, 0x955338);
    add(x + w * 0.29, h + 2.78, z + 0.92, 0.8, 0.14, 0.89, 0x473c38);
  }
  for (const [x, z] of houses) house(x, z, 7, 9, 3.65, true);
  for (const [x, z] of houses) {
    add(x, 0.063, z, 2.65, 0.02, 4.5, 0x506565);
    add(x, 3.49, z, 1.42, 0.1, 0.35, 0xffefb8);
    for (const side of [-1, 1]) {
      add(x + side * 3.27, 1.55, z, 0.07, 1.38, 2, 0x416678);
      add(x + side * 3.23, 1.55, z, 0.07, 1.44, 0.08, 0xf2dfc9);
      add(x + side * 3.23, 1.55, z, 0.07, 0.08, 2.1, 0xf2dfc9);
    }
  }
  for (const [x, z, w, d, h] of props) {
    if (h === 0.85) {
      add(x, h - 0.07, z, w, 0.14, d, 0x905b32);
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          add(x + a * 0.43, 0.4, z + b * 1.1, 0.09, 0.8, 0.09, 0x433225);
    } else if (h === 1.68) {
      add(x, h / 2, z, w, h, d, 0x4c625e);
      for (let i = -1; i <= 1; i++) {
        add(x - 0.56, 0.84, z + i * 0.54, 0.06, 1.57, 0.49, 0x36494a);
        add(x - 0.6, 0.84, z + i * 0.54, 0.06, 0.18, 0.035, 0xd6b676);
      }
    } else {
      add(x, h / 2, z, w, h, d, h === 0.91 ? 0xa7a299 : 0x495b63, true);
      for (const s of [-1, 1]) {
        add(x, h - 0.1, z + (s * d) / 2, w, 0.14, 0.045, 0xffb53b);
        for (let i = 0; i < 5; i++)
          add(
            x - w * 0.4 + i * w * 0.2,
            h - 0.1,
            z + s * (d / 2 + 0.026),
            0.21,
            0.147,
            0.02,
            0x202c32,
          );
        add(x + s * w * 0.44, h / 2, z, 0.1, h, d + 0.11, 0x29363d);
      }
    }
  }
  for (const [x, z, w, d, h] of buildings) {
    const color = h < 7 ? 0xdac9ad : 0x77868c;
    add(x, 0.02, z, w, 0.05, d, 0x72767a);
    for (const s of [-1, 1]) {
      add(x + s * (w / 2 - 0.16), 1.55, z, 0.32, 3.1, d, color, true);
      for (const k of [-1, 1]) {
        add(
          x + k * (w / 4 + 0.65),
          1.55,
          z + s * (d / 2 - 0.16),
          w / 2 - 1.3,
          3.1,
          0.32,
          color,
          true,
        );
        add(x + k * 1.33, 1.53, z + (s * d) / 2, 0.16, 3.06, 0.35, 0x253647);
        add(x + k * w * 0.32, 3, z + s * d * 0.23, 2, 0.12, 0.38, 0xffefcd);
      }
      add(x, 2.95, z + (s * d) / 2, 3, 0.29, 0.5, 0x2c3546);
      add(x, 0.055, z + s * d * 0.29, 2.1, 0.02, 1.2, 0x584f41);
    }
  }
  for (const [x, z, w, d, h] of [
    ...buildings,
    ...blocks.filter((b) => b[4] === 4 || b[4] === 3 || b[4] === 1.24),
  ]) {
    if (h === 3.65) continue;
    if (h === 5 || h === 6) {
      house(x, z, w, d, h, false);
      continue;
    }
    if (h === 1.24) {
      add(x, h / 2, z, w, h, d, 0x795130, true);
      for (let j = -3; j <= 3; j++)
        add(
          x + j * 0.33,
          h / 2,
          z,
          0.31,
          h - 0.09,
          d + 0.03,
          j % 2 ? 0xb2814b : 0xab7443,
        );
      for (const k of [-1, 1]) {
        add(x + k * 0.92, h / 2, z, 0.085, h + 0.04, d + 0.09, 0x383736);
        add(x, h / 2 + k * 0.51, z, w, 0.11, d + 0.055, 0xe1ad6d);
      }
      continue;
    }
    let c =
      h <= 4
        ? [0xb04b34, 0x315465, 0xbf8939][Math.floor(rand() * 3)]
        : h > 15
          ? [0x415766, 0x72828a, 0x354857][Math.floor(rand() * 3)]
          : 0xb1a38e;
    if (h > 4) add(x, (h + 3.1) / 2, z, w, h - 3.1, d, c, true);
    else add(x, h / 2, z, w, h, d, c, true);
    if (h <= 4) {
      for (let i = -w / 2; i < w / 2; i += 0.52)
        add(x + i, h / 2, z, 0.08, h, d + 0.1, 0x353e43);
      add(x, h, z, w + 0.1, 0.13, d + 0.1, 0x343939);
      continue;
    }
    add(x, h, z, w + 0.8, 0.55, d + 0.8, 0x303b41, true);
    add(x, h + 1, z, 6, 2, 5, 0x797b7b);
    for (let y = 3; y < h; y += 3.6) {
      add(x, y + 0.22, z, w + 0.22, 0.45, d + 0.22, 0xb3ada1, true);
      for (let s of [-1, 1]) {
        for (let i = -w / 2 + 2; i < w / 2 - 1; i += 3)
          if (y > 3 || Math.abs(i) > 2.55)
            add(
              x + i,
              y - 1.4,
              z + (s * d) / 2,
              2.42,
              1.95,
              0.14,
              rand() < 0.12 ? 0xf8ce89 : 0x223946,
            );
        for (let i = -d / 2 + 2; i < d / 2 - 1; i += 3)
          add(
            x + (s * w) / 2,
            y - 1.4,
            z + i,
            0.14,
            1.95,
            2.42,
            rand() < 0.1 ? 0xffce87 : 0x263c49,
          );
      }
    }

    add(x, 3, z + d / 2 + 1, 7, 0.22, 2.3, 0xbe5a38);
  }
  const trunks = new T.InstancedMesh(
    new T.CylinderGeometry(0.14, 0.32, 1, 8),
    new T.MeshLambertMaterial({ color: 0x594334 }),
    290,
  );
  const leaves = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshLambertMaterial({ flatShading: true }),
    1160,
  );
  const tree = new T.Object3D();
  for (let n = 0; n < 290; n++) {
    const x = -240 + rand() * 139,
      z = rand() * 172,
      h = 3 + rand() * 6;
    tree.position.set(x, h / 2, z);
    tree.scale.set(1, h, 1);
    tree.updateMatrix();
    trunks.setMatrixAt(n, tree.matrix);
    for (let j = 0; j < 4; j++) {
      tree.position.set(x + rand() * 2 - 1, h - j * 0.45, z + rand() * 2 - 1);
      tree.scale.set(1.45 + j * 0.25, 2, 1.45 + j * 0.25);
      tree.rotation.y = rand() * 6;
      tree.updateMatrix();
      leaves.setMatrixAt(n * 4 + j, tree.matrix);
      leaves.setColorAt(
        n * 4 + j,
        new T.Color([0x647645, 0x536a43, 0x435839, 0x314c38][j]),
      );
    }
  }
  scene.add(trunks, leaves);
  for (let i = 0; i < 36; i++) {
    let m = new T.Mesh(
      new T.ConeGeometry(50 + rand() * 85, 40 + rand() * 145, 7),
      new T.MeshStandardMaterial({ color: 0x646f73 }),
    );
    m.position.set(Math.sin(i) * 365, 0, -Math.abs(Math.cos(i)) * 345);
    scene.add(m);
  }
  for (let x of [-120, 0, 120]) {
    add(x, 0.08, 233, 7, 0.16, 51, 0x805a41, true);
    for (let j = 212; j < 258; j += 5) add(x + 3, 1, j, 0.4, 2, 0.4, 0x392719);
  }
  const grain = new Uint8Array(256 * 256 * 4);
  for (let k = 0; k < grain.length; k += 4) {
    let n = 175 + 80 * rand();
    grain.set([n, n, n, 255], k);
  }
  const texture = new T.DataTexture(grain, 256, 256);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  const surface = new T.MeshLambertMaterial({ map: texture });
  surface.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <uv_vertex>",
      "#include <uv_vertex>\n vMapUv=uv*vec2(length(instanceMatrix*vec4(1.-abs(normal.x),0.,abs(normal.x),0.)),length(instanceMatrix*vec4(0.,1.-abs(normal.y),abs(normal.y),0.)))*.32;",
    );
  };
  for (let { g, parts } of chunks.values()) {
    let m = new T.InstancedMesh(new T.BoxGeometry(), surface, parts.length),
      o = new T.Object3D();
    parts.forEach(([x, y, z, w, h, d, c, pitch], i) => {
      o.rotation.x = pitch;
      o.position.set(x, y, z);
      o.scale.set(w, h, d);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, new T.Color(c));
    });
    m.receiveShadow = m.castShadow = true;
    g.add(m);
    scene.add(g);
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(690, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        "varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 v; void main(){vec3 n=normalize(v);float d=distance(n,normalize(vec3(-.18,.14,-1.)));vec3 c=mix(vec3(1.,.57,.32),vec3(.083,.32,.55),smoothstep(.0,.49,n.y));gl_FragColor=vec4(c+vec3(1.,.62,.24)*(.033/(d+.015)+step(d,.039)),1.);
#include <colorspace_fragment>
}`,
    }),
  );
  scene.add(sky);
  sky.name = "sky";
}
export function stream(distance = 130) {
  scene.getObjectByName("sky")?.position.copy(cam.position);
  for (let [k, { g }] of chunks)
    if (k != "base") {
      let [x, z] = k.split(",").map(Number);
      g.visible =
        Math.hypot(cam.position.x - x * 55 - 27, cam.position.z - z * 55 - 27) <
        distance;
    }
  sea.position.y = -0.36 + 0.04 * Math.sin(performance.now() * 0.001);
}
