// The toast clip's gag, shared with toastlang: the labor gets a three-metre table with a ladder; effect "turm" drops a
// toast off its top, it turns once and lands butter-up. Blender twin: scripts/blender/sets/toast_extra.py.
import * as THREE from "three";
import { PlaceDef, PlaceWorld } from "../../sets/place";
import { labor, tumble } from "../../sets/labor";
import { Batch, V, boxGeo, lam } from "../pigeon/build";

const TX = 0.95, TZ = 0.75, TOP = 3.0;

const extra = (w: PlaceWorld) => {
  const b = new Batch(), wood = lam("toastTallWood", () => ({ color: "#b07a44" })), dark = lam("toastTallDark", () => ({ color: "#6a4630" }));
  const box = (m: THREE.Material, lo: [number, number, number], hi: [number, number, number]) => b.add(boxGeo(V(...lo), V(...hi), 0, true), m);
  box(wood, [TX - 0.36, TOP - 0.05, TZ - 0.3], [TX + 0.36, TOP, TZ + 0.3]);
  for (const dx of [-0.31, 0.27]) for (const dz of [-0.25, 0.21]) box(dark, [TX + dx, 0, TZ + dz], [TX + dx + 0.04, TOP - 0.05, TZ + dz + 0.04]);
  for (const y of [0.9, 1.9]) box(dark, [TX - 0.31, y, TZ - 0.25], [TX + 0.31, y + 0.04, TZ - 0.21]);
  // ladder leaning on the front
  const lz0 = TZ + 1.0, lz1 = TZ + 0.32;
  for (const dx of [-0.18, 0.15]) {
    const g = boxGeo(V(-0.018, 0, -0.018), V(0.018, 3.05, 0.018));
    g.rotateX(-Math.atan2(lz0 - lz1, TOP)); g.translate(TX + dx, 0, lz0);
    b.add(g, wood);
  }
  for (let i = 1; i < 10; i++) {
    const t = i / 10, g = boxGeo(V(-0.18, -0.012, -0.012), V(0.17, 0.012, 0.012));
    g.translate(TX, t * TOP * 0.98, lz0 + (lz1 - lz0) * t);
    b.add(g, wood);
  }
  const tower = new THREE.Group();
  b.build(tower);
  w.root.add(tower);
  w.parts.tower = tower;
  w.parts.turmToast = w.parts.toast.clone();
  w.parts.turmToast.scale.setScalar(2.6);
  w.root.add(w.parts.turmToast);
};

export const laborTurm: PlaceDef & { extra?: (w: PlaceWorld) => void } = {
  ...labor,
  extra,
  angles: {
    ...labor.angles,
    turm: { pos: [-0.9, 1.0, 2.9], look: [0.65, 1.45, 0.75], fov: 74, blur: 0, note: "tief von vorn links hoch auf den Drei-Meter-Tisch" },
  },
  marks: { ...labor.marks, turm: { x: 0.3, z: 1.05, note: "neben dem Drei-Meter-Tisch" } },
  effects: { ...labor.effects, turm: "Toast fällt vom Drei-Meter-Tisch, ganze Drehung, landet auf dem Brot" },
  tick: (w, id, f) => {
    labor.tick?.(w, id, f);
    const o = w.parts.turmToast, at = w.effectAt(id, "turm");
    o.visible = w.parts.tower.visible = at !== null;
    if (at !== null) tumble(o, f - at, 34, [TX - 0.2, TOP + 0.03, TZ + 0.15], [0.6, 0.02, 1.12], 1);
  },
};

