// Was von der Bühne im Bild liegt: Projektion mit der Kamera, die der Ort wirklich an three.js übergibt.
// Sagt nur, WO etwas im Bild liegt. Ob etwas davor steht (Verdeckung), sieht man erst im Bild.
import * as THREE from "three";
import type { V3 } from "./room";

/** Ränder in Anteilen des Bildes, die frei bleiben sollen (Bedienflächen der Apps), und das Band der Untertitel */
export type Raender = { links: number; rechts: number; oben: number; unten: number; text: [number, number] };
export const RAENDER: Record<"short" | "long", Raender> = {
  // short: Annahme aus scripts/safezone.py (x 90..960, y 250..1580 von 1080 x 1920); Untertitel aus Captions.tsx
  short: { links: 90 / 1080, rechts: 120 / 1080, oben: 250 / 1920, unten: 340 / 1920, text: [0.745, 0.805] },
  long: { links: 0.05, rechts: 0.05, oben: 0.05, unten: 0.05, text: [0.855, 0.93] },
};
export type Lage = { x: number; y: number; tiefe: number; hinten: boolean };
/** x, y von links oben (0 bis 1 = im Bild), tiefe in Metern vor der Kamera */
export const lage = (cam: THREE.PerspectiveCamera, p: V3): Lage => {
  const v = new THREE.Vector3(...p).applyMatrix4(cam.matrixWorldInverse), tiefe = -v.z;
  v.applyMatrix4(cam.projectionMatrix);
  return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, tiefe, hinten: tiefe <= cam.near };
};
export type Kasten = { x0: number; x1: number; y0: number; y1: number; tiefe: number; hinten: boolean };
/** Umriss eines Quaders um p (groesse = Breite, Höhe, Tiefe); ohne Größe ein Punkt */
export const kasten = (cam: THREE.PerspectiveCamera, p: V3, groesse: V3 = [0, 0, 0]): Kasten => {
  const l = [-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [-1, 1].map((k) => lage(cam, [p[0] + (i * groesse[0]) / 2, p[1] + (j * groesse[1]) / 2, p[2] + (k * groesse[2]) / 2]))));
  const x = l.map((q) => q.x), y = l.map((q) => q.y);
  return { x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y), tiefe: Math.min(...l.map((q) => q.tiefe)), hinten: l.some((q) => q.hinten) };
};
export type Befund = "hinter der Kamera" | "nicht im Bild" | "angeschnitten" | "unter dem Untertitel" | "unter den Knöpfen der App";
/** schwerster Befund zuerst, leer = frei zu sehen */
export const befund = (k: Kasten, R: Raender): Befund | "" =>
  k.hinten ? "hinter der Kamera"
    : k.x1 < 0 || k.x0 > 1 || k.y1 < 0 || k.y0 > 1 ? "nicht im Bild"
      : k.x0 < 0 || k.x1 > 1 || k.y0 < 0 || k.y1 > 1 ? "angeschnitten"
        : (k.y0 + k.y1) / 2 > R.text[0] && (k.y0 + k.y1) / 2 < R.text[1] ? "unter dem Untertitel"
          : k.x0 < R.links || k.x1 > 1 - R.rechts || k.y0 < R.oben || k.y1 > 1 - R.unten ? "unter den Knöpfen der App" : "";
