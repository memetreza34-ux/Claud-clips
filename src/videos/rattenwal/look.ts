// One look for every place of the clip, measured against the reference (38 frames, look test 2026-12-19): soft and
// filmic, lifted blacks (p2 ~0.08), gentle contrast (std ~0.21), muted colour (sat ~0.47), thin world lines, a soft
// bloom. Exteriors get a low warm afternoon sun with cool shade; the night a cold moon with warm lamp pools.
import * as THREE from "three";
import type { GradeParams } from "../pigeon/grade";
import type { InkOptions } from "../pigeon/ink";
import type { LightPreset } from "../pigeon/lights";
import { rnd } from "./cast";
import { Batch, type Kit } from "../pigeon/build";
import { twoTone } from "../pigeon/shade";

export const GRADE: GradeParams = { ky: [0.075, 0.14, 0.285, 0.535, 0.79, 0.925, 0.975], sat: [0.74, 0.8, 0.82], tintS: [0.012, -0.004], tintM: [0.004, 0.006], tintH: [-0.016, 0.004], vig: [0.32, 0.4] };
export const GRADE_OUT: GradeParams = { ky: [0.07, 0.14, 0.29, 0.55, 0.81, 0.935, 0.98], sat: [0.98, 1.06, 1.0], tintS: [0.004, -0.012], tintM: [0.012, 0.004], tintH: [-0.006, 0.006], vig: [0.3, 0.4] };
export const GRADE_NIGHT: GradeParams = { ky: [0.07, 0.13, 0.26, 0.5, 0.76, 0.91, 0.97], sat: [0.72, 0.8, 0.84], tintS: [0.0, -0.03], tintM: [-0.004, -0.01], tintH: [-0.02, 0.006], vig: [0.38, 0.4] };
export const INK: InkOptions = { widthNear: 2.8, widthFar: 2.0, creaseScale: 0.55, strength: 0.88, concaveGain: 0.35 };
export const BLOOM = 0.22;
export const POOL_OUT = { strength: 0.22, radius: 0.66, shade: [0.6, 0.62, 0.86] as [number, number, number], warm: [1.05, 0.99, 0.92] as [number, number, number] };

/** low warm afternoon sun, cool blue shade */
export const DAY: Partial<LightPreset> = { lit: [1.6, 1.28, 0.88], shade: [0.38, 0.37, 0.52], lift: [0.03, 0.03, 0.05], charTint: [1.0, 0.93, 0.83], charShade: 0.86 };
/** moonlit night: everything sinks into blue, the lamps make the warm pools */
export const NIGHT: Partial<LightPreset> = { lit: [0.62, 0.72, 1.08], shade: [0.1, 0.12, 0.26], lift: [0.015, 0.02, 0.06], charTint: [0.82, 0.86, 1.0], charShade: 0.76 };

/** a pink rat tail as a thin tube along a lazy curve, from the origin */
export const tailGeo = (len: number, seed: number, up = 1, r = 0.008) => {
  const pts: THREE.Vector3[] = []; const a = rnd(seed, 1) * 6.283, bend = 0.5 + rnd(seed, 2);
  for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(new THREE.Vector3(Math.cos(a) * len * t * 0.55 + 0.05 * Math.sin(t * 4 + seed) * bend, up * len * (t - 0.6 * t * t) + 0.02 * t, Math.sin(a) * len * t * 0.55)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, r, 6);
};
/** a sagging wire / rope between two points */
export const wireGeo = (a: THREE.Vector3, b: THREE.Vector3, sag: number, r = 0.008) => {
  const pts: THREE.Vector3[] = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(a.clone().lerp(b, t).add(new THREE.Vector3(0, -sag * 4 * t * (1 - t), 0))); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, r, 5);
};
/** a lumpy burlap sack, tied at the top */
export const sackGeo = (s = 1) => {
  const g = new THREE.SphereGeometry(0.2 * s, 18, 14), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), up = y / (0.2 * s), k = 1 + 0.1 * Math.sin(x * 40 + z * 30) * 0.5;
    const pinch = up > 0.55 ? 0.35 + 0.65 * (1 - (up - 0.55) / 0.45) : 1, flat = up < -0.5 ? 0.6 : 1;
    p.setXYZ(i, x * k * pinch * 1.05, (y * (y > 0 ? 1.2 : flat)) + 0.2 * s, z * k * pinch * 0.9); }
  g.computeVertexNormals(); return g;
};

// ---------------- CC0 models (Poly Haven, public/polyhaven, LICENSE.txt there) ----------------
const PH_IDS = ["wicker_basket_01", "wicker_basket_02", "ceramic_vase_01", "ceramic_vase_02", "ceramic_vase_03", "ceramic_pot", "jug_01",
  "wooden_bucket_01", "wooden_bucket_02", "wooden_crate_01", "wooden_crate_02", "chinese_stool", "wooden_stool_02", "wooden_lantern_01",
  "Lantern_01", "potted_plant_02", "planter_pot_clay", "bananas", "wooden_bowl_01", "brass_pot_01", "chinese_cabinet", "chinese_armchair",
  "chinese_tea_table", "chinese_console_table", "chinese_screen_panels", "vintage_wooden_drawer_01", "ceiling_fan", "wall_clock",
  "mantel_clock_01", "stationery_supplies", "office_notepads", "vintage_oil_lamp", "Sofa_01", "ArmChair_01", "Chandelier_01",
  "fancy_picture_frame_01", "ornate_mirror_01", "vintage_grandfather_clock_01", "side_table_01", "wooden_ladder", "wooden_table_02",
  "tea_set_01", "ClassicConsole_01", "wooden_display_shelves_01"] as const;
export type PH = (typeof PH_IDS)[number];
/** kit name -> glTF path, handed to CodeShort's `models` (a module constant, so it loads once) */
export const MODELS: Record<string, string> = Object.fromEntries(PH_IDS.map((n) => [n, `polyhaven/${n}/${n}_1k.gltf`]));

const phMats = new Map<string, THREE.MeshLambertMaterial>();
/** photo-scanned PBR -> our two-tone Lambert: keeps the painted albedo and a softened normal map for surface detail,
 *  glass / blended parts become cut-outs so the ink pass and the shadows see them */
const phMat = (m: THREE.Material, tint?: string) => {
  const key = m.uuid + (tint ?? "");
  let l = phMats.get(key);
  if (!l) {
    const s = m as THREE.MeshStandardMaterial;
    const col = s.color?.clone() ?? new THREE.Color(1, 1, 1);
    if (tint) col.multiply(new THREE.Color(tint));
    l = twoTone(new THREE.MeshLambertMaterial({ color: col, map: s.map ?? undefined, normalMap: s.normalMap ?? undefined, normalScale: new THREE.Vector2(0.55, 0.55),
      side: s.side, alphaTest: s.alphaTest > 0 ? 0.5 : 0, alphaMap: s.alphaMap ?? undefined }));
    phMats.set(key, l);
  }
  return l;
};
const phBox = new WeakMap<THREE.Object3D, THREE.Box3>();
/** a model, base on y, scaled to height h (or footprint width w), turned by yaw; returns its world-space box */
export const ph = (b: Batch, kit: Kit, name: PH, x: number, y: number, z: number, size: { h: number } | { w: number }, yaw = 0, tint?: string) => {
  const o = kit[name];
  if (!o) return null;
  let box = phBox.get(o);
  if (!box) { o.updateMatrixWorld(true); box = new THREE.Box3().setFromObject(o); phBox.set(o, box); }
  const sc = "h" in size ? size.h / Math.max(0.005, box.max.y - box.min.y) : size.w / Math.max(0.01, box.max.x - box.min.x);
  const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(sc, sc, sc))
    .multiply(new THREE.Matrix4().makeTranslation(-cx, -box.min.y, -cz));
  o.traverse((c) => {
    const mesh = c as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    if ((mat as THREE.MeshStandardMaterial).transparent && !(mat as THREE.MeshStandardMaterial).alphaMap) return; // glass: leave it out
    b.add(mesh.geometry, phMat(mat, tint), new THREE.Matrix4().multiplyMatrices(m, mesh.matrixWorld));
  });
  return new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, y + (box.max.y - box.min.y) * sc / 2, z), new THREE.Vector3((box.max.x - box.min.x) * sc, (box.max.y - box.min.y) * sc, (box.max.z - box.min.z) * sc));
};
