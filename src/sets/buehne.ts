// Library place "buehne": a festive award stage in a small theatre. Raised stage with red curtains, a lectern with a
// microphone, a big banner board over the stage, spotlights, rows of red seats in front. Built 2026-12-12 for the Ig
// Nobel ceremony of the toast clip; the Blender twin (scripts/blender/sets/buehne.py) draws the final picture.
// Effect "flieger": paper planes fly over the stage (an Ig Nobel tradition). Board: banner.
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../videos/pigeon/build";
import { addLamp } from "../lib/lamps";
import { LiveCanvas, V3 } from "../lib/room";
import { PlaceDef, PlaceWorld } from "./place";

const box = (batch: Batch, material: THREE.Material, lo: V3, hi: V3) => batch.add(boxGeo(V(...lo), V(...hi), 0, true), material);
export const STAGE_Y = 0.6;
/** paper planes of effect "flieger": start, end, frames, delay */
export const PLANES: [V3, V3, number][] = [
  [[3.2, 3.0, 1.5], [-1.5, 0.75, -1.4], 0], [[-3.0, 3.2, 2.0], [0.8, 0.7, -1.9], 6], [[2.0, 3.4, 2.5], [-0.4, 0.68, -2.1], 12],
  [[-2.4, 3.0, 1.0], [1.8, 0.72, -1.2], 17], [[3.4, 2.8, 0.5], [-2.2, 0.7, -2.0], 22],
];

const drawBanner = (g: CanvasRenderingContext2D, text: string) => {
  g.fillStyle = "#1d2f6e"; g.fillRect(0, 0, 768, 160);
  g.strokeStyle = "#ffd23f"; g.lineWidth = 10; g.strokeRect(10, 10, 748, 140);
  g.fillStyle = "#ffd23f"; g.textAlign = "center"; g.font = "bold 72px sans-serif";
  const [a, b] = text.split("\n");
  g.fillText(a, 384, b ? 76 : 104);
  if (b) { g.font = "bold 44px sans-serif"; g.fillStyle = "#ffffff"; g.fillText(b, 384, 132); }
};

const build = (w: PlaceWorld) => {
  const root = w.root, fx = new Batch();
  const M = {
    floor: lam("bnFloor", () => ({ color: "#7a3a4a" })),
    stage: lam("bnStage", () => ({ color: "#c08850" })),
    wall: lam("bnWall", () => ({ color: "#3a3f7a" })),
    curtain: lam("bnCurtain", () => ({ color: "#d8303a" })),
    gold: lam("bnGold", () => ({ color: "#ffc83a" })),
    seat: lam("bnSeat", () => ({ color: "#c8283a" })),
    wood: lam("bnWood", () => ({ color: "#8a5a36" })),
    ink: lam("bnInk", () => ({ color: "#2a2a34" })),
    white: lam("bnWhite", () => ({ color: "#ffffff" })),
  };
  const b = (m: THREE.Material, lo: V3, hi: V3) => box(fx, m, lo, hi);
  b(M.floor, [-4, -0.05, -3], [4, 0, 3]);
  b(M.stage, [-3.6, 0, -3], [3.6, STAGE_Y, -0.8]);
  b(M.wall, [-4, 0, -3.05], [4, 4.0, -3]);
  for (const s of [-1, 1]) b(M.wall, [s * 4, 0, -3], [s * 4.05, 4.0, 3]);
  b(M.curtain, [-3.6, STAGE_Y, -2.9], [3.6, 3.6, -2.85]);
  for (const s of [-1, 1]) b(M.curtain, [s * 3.6 - (s > 0 ? 1.0 : 0), STAGE_Y, -1.0], [s * 3.6 + (s < 0 ? 1.0 : 0), 3.8, -0.9]);
  b(M.curtain, [-3.6, 3.3, -1.0], [3.6, 3.8, -0.9]);
  // lectern with microphone, right of centre
  b(M.wood, [0.65, STAGE_Y, -1.9], [1.25, STAGE_Y + 1.1, -1.5]);
  b(M.gold, [0.7, STAGE_Y + 0.6, -1.49], [1.2, STAGE_Y + 0.8, -1.48]);
  b(M.ink, [0.94, STAGE_Y + 1.1, -1.62], [0.96, STAGE_Y + 1.45, -1.6]);
  // rows of seats
  for (const z of [0.4, 1.3, 2.2]) for (let x = -3.2; x < 3.2; x += 0.62) {
    if (Math.abs(x + 0.1) < 0.4) continue;
    b(M.seat, [x, 0.4, z], [x + 0.5, 0.48, z + 0.45]);
    b(M.seat, [x, 0.48, z + 0.38], [x + 0.5, 1.0, z + 0.48]);
  }
  w.board("banner", new LiveCanvas(root, 768, 160, 2.0, 0.42, [0.1, 2.75, -2.55]), "IG-NOBELPREIS\nPHYSIK 1996", drawBanner);
  addLamp(root, [0.3, 2.6, -1.0], { power: 2.6, reach: 5, bulb: 0, halo: 0, color: "#fff0c8" });
  fx.build(root);

  // paper planes for effect "flieger"
  const planes = new THREE.Group();
  PLANES.forEach(() => {
    const pb = new Batch(), p = new THREE.Group(), g = new THREE.ConeGeometry(0.055, 0.19, 3);
    g.rotateX(Math.PI / 2); g.scale(1, 0.25, 1);
    pb.add(g, M.white);
    pb.build(p);
    planes.add(p);
  });
  root.add(planes);
  w.parts.planes = planes;
};

export const buehne: PlaceDef = {
  key: "buehne",
  about: "Festliche Bühne einer Preisverleihung: rote Vorhänge, Rednerpult mit Mikrofon, großes Banner über der Bühne, Scheinwerfer, rote Sitzreihen. Für Preis, Auszeichnung, Vortrag, Ehrung.",
  build,
  sun: [180, 60],
  cam: { box: [-3.8, 3.8, 2.9, 3.8] },
  angles: {
    saal: { pos: [0.2, 1.35, 2.7], look: [0.1, 1.5, -1.8], fov: 64, blur: 0, note: "aus dem Publikum auf die ganze Bühne, Banner oben, Sitzreihen vorn" },
    pult: { pos: [-0.1, 1.55, 0.3], look: [0.3, 1.75, -1.8], fov: 56, blur: 10, note: "nah auf die Person neben dem Pult, Banner dahinter" },
    buehne_total: { pos: [0.15, 1.95, 2.9], look: [0.15, 1.85, -1.9], fov: 44, blur: 0, note: "ganze Figur am Pult mittig, Banner darüber (Rick-Totale)" },
    banner: { pos: [0.0, 1.5, 0.6], look: [0.0, 2.7, -2.8], fov: 54, blur: 0, note: "hoch auf das Banner über der Bühne, Insert" },
  },
  marks: {
    pult: { x: 0.2, z: -1.7, y: STAGE_Y, note: "auf der Bühne links neben dem Pult, ganze Figur (Winkel saal, pult)" },
    buehne_links: { x: -1.6, z: -1.9, y: STAGE_Y, facing: 1, note: "links auf der Bühne (Winkel saal)" },
    auftritt_rechts: { x: 1.65, z: -1.2, y: STAGE_Y, facing: -1, note: "am rechten Bühnenrand, vor dem Pult vorbei zur Mitte gehen" },
    vor_pult: { x: 0.24, z: -1.2, y: STAGE_Y, facing: -1, note: "vor dem Pult, links daneben: Pult bleibt hinter der Person sichtbar und in Zeigeweite" },
    mitte_links: { x: -0.65, z: -1.2, y: STAGE_Y, facing: 1, note: "gegenüber der Marke vor_pult, Abstand für eine Übergabe" },
    saal_links: { x: -1.4, z: 0.75, scale: 0.95, note: "in der ersten Reihe links, sitzend (mode sit, Winkel saal)" },
    saal_rechts: { x: 1.3, z: 0.75, scale: 0.95, note: "in der ersten Reihe rechts, sitzend (mode sit, Winkel saal)" },
  },
  effects: { flieger: "Papierflieger segeln auf die Bühne (Winkel saal, pult)" },
  tick: (w, id, f) => {
    const g = w.parts.planes, at = w.effectAt(id, "flieger");
    g.visible = at !== null && f >= at;
    if (!g.visible || at === null) return;
    g.children.forEach((p, i) => {
      const [a, b, d] = PLANES[i], u = Math.min(1, Math.max(0, (f - at - d) / 40)), e = 1 - (1 - u) * (1 - u);
      p.visible = f - at >= d;
      p.position.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + Math.sin(u * Math.PI) * 0.3, a[2] + (b[2] - a[2]) * e);
      p.rotation.set(u < 1 ? -0.2 : 0, Math.atan2(b[0] - a[0], b[2] - a[2]), u < 1 ? 0.2 * Math.sin(f * 0.3 + i) : 0.1);
    });
  },
};
