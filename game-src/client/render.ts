import * as T from "three";
export const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(72, 1, 0.025, 900),
  renderer = new T.WebGLRenderer({
    antialias: false,
    powerPreference: "high-performance",
  });
document.body.append(renderer.domElement);
export function resize(scale = 1) {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(scale);
  renderer.setSize(innerWidth, innerHeight);
}
resize();
onresize = () => resize(renderer.getPixelRatio());
scene.background = new T.Color(0xffcd99);
scene.fog = new T.FogExp2(0xffd6ae, 0.006);
scene.add(new T.HemisphereLight(0xfff7ed, 0x8997ad, 1.7), cam);
export const sun = new T.DirectionalLight(0xffd39a, 3);
sun.position.set(-40, 52, -28);
scene.add(sun);
const cube = new T.BoxGeometry(),
  materials = new Map();
export function box(
  parent: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: any,
) {
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshStandardMaterial({ color, roughness: 0.69 }),
    );
  let m = new T.Mesh(cube, materials.get(color));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
box(scene, 0, -0.1, 0, 520, 0.2, 520, 0x6b7469);
cam.position.set(0, 2, 4);
cam.lookAt(0, 0, 0);
