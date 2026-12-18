// Many slices, few draw calls: stamps copies of one slice into merged meshes (one per material).
import * as THREE from "three";
import { Batch } from "../pigeon/build";
import { makeToast } from "../toastprobe/toast";
import type { V3 } from "../../lib/room";

const shelf = new Map<string, { g: THREE.BufferGeometry; m: THREE.Material }[]>();
const parts = (butter: boolean) => {
  const k = String(butter); let p = shelf.get(k);
  if (!p) { p = []; const t = makeToast(1, butter); for (const c of t.children) { const o = c as THREE.Mesh; if (o.castShadow) p.push({ g: o.geometry, m: o.material as THREE.Material }); } shelf.set(k, p); }
  return p;
};
export type Slab = { p: V3; r?: V3; w: number; butter?: boolean };
/** all slabs as one group */
export const heap = (slabs: Slab[]) => {
  const b = new Batch(), G = new THREE.Group();
  for (const s of slabs) { const M = new THREE.Matrix4().compose(new THREE.Vector3(...s.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(s.r ?? [0, 0, 0]), "YXZ")), new THREE.Vector3(s.w, s.w, s.w)); for (const { g, m } of parts(s.butter !== false)) b.add(g, m, M); }
  b.build(G); return G;
};
/** one slice in four meshes instead of eleven */
export const slab = (w: number, butter = true) => { const g = heap([{ p: [0, 0, 0], w: 1, butter }]); g.scale.setScalar(w); return g; };
