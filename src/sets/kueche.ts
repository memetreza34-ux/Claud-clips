// Library place "kueche": a bright breakfast kitchen in morning sun. Window over the sink (back left), mint tiles,
// cream walls, checkered floor, pastel cabinets with stove and a retro fridge, breakfast table with plate, toast and
// coffee under a pendant lamp. Built 2026-12-12 as the look probe for the brighter Ricks-Clips look; the Blender twin
// (scripts/blender/sets/kueche.py) draws the final picture. Board: kalender (left wall).
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../videos/pigeon/build";
import { dress } from "../lib/dress";
import { addLamp } from "../lib/lamps";
import { LiveCanvas, V3, roomShell } from "../lib/room";
import { PlaceDef, PlaceWorld } from "./place";
import { tumble } from "./labor";

const box = (batch: Batch, material: THREE.Material, lo: V3, hi: V3) => batch.add(boxGeo(V(...lo), V(...hi), 0, true), material);

/** where the plate's toast sits and where it lands (effect "toast") */
export const KTOAST: { from: V3; to: V3 } = { from: [-1.02, 0.795, -0.22], to: [-1.02, 0.014, 0.2] };

const drawCal = (g: CanvasRenderingContext2D, text: string) => {
  g.fillStyle = "#fbf4e2"; g.fillRect(0, 0, 256, 320);
  g.fillStyle = "#d8503c"; g.fillRect(0, 0, 256, 70);
  g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "bold 40px sans-serif"; g.fillText(text.split("\n")[0], 128, 50);
  g.fillStyle = "#5a4a40"; g.font = "bold 20px sans-serif";
  for (let i = 0; i < 28; i++) g.fillText(String(i + 1), 26 + (i % 7) * 34, 110 + Math.floor(i / 7) * 52);
};

const build = (w: PlaceWorld) => {
  const root = w.root, wall = new Batch(), fx = new Batch(), glow = new Batch();
  const M = {
    floor: lam("kuFloor", () => ({ color: "#d9c7a6" })),
    low: lam("kuTile", () => ({ color: "#8fd0b4" })),
    wall: lam("kuWall", () => ({ color: "#f1dcae" })),
    rail: lam("kuRail", () => ({ color: "#4f9c86" })),
    ceil: lam("kuCeil", () => ({ color: "#f4e6c8" })),
    cab: lam("kuCab", () => ({ color: "#7fb3d8" })),
    top: lam("kuTop", () => ({ color: "#f6efe2" })),
    wood: lam("kuWood", () => ({ color: "#c08850" })),
    woodD: lam("kuWoodD", () => ({ color: "#7a5236" })),
    red: lam("kuRed", () => ({ color: "#d8503c" })),
    cream: lam("kuCream", () => ({ color: "#f3e4bf" })),
    steel: lam("kuSteel", () => ({ color: "#b8c4c8" })),
    ink: lam("kuInk", () => ({ color: "#3a3c4a" })),
    plate: lam("kuPlate", () => ({ color: "#ffffff" })),
    green: lam("kuGreen", () => ({ color: "#5aa04a" })),
  };
  const b = (m: THREE.Material, lo: V3, hi: V3) => box(fx, m, lo, hi);

  roomShell(wall, fx, M, [[-3.2, -1.6, 1.25, 2.6]], [6, 4]);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.5), new THREE.MeshBasicMaterial({ color: "#bfe3ff" }));
  glass.position.set(-2.4, 1.925, -3.1);
  root.add(glass);
  b(M.cream, [-3.28, 1.18, -3.02], [-1.52, 1.27, -2.82]);
  b(M.cream, [-3.28, 2.58, -3.02], [-1.52, 2.66, -2.92]);
  b(M.cream, [-2.43, 1.25, -3.0], [-2.37, 2.6, -2.95]);
  addLamp(root, [-2.4, 1.9, -2.6], { power: 1.2, reach: 4, bulb: 0, halo: 0, color: "#fff0c8" });

  // counter along the back wall with sink, stove, upper cabinets; fridge in the right corner
  b(M.cab, [-3.6, 0.05, -3.0], [2.9, 0.86, -2.38]);
  b(M.top, [-3.65, 0.86, -3.0], [2.95, 0.92, -2.33]);
  b(M.steel, [-2.85, 0.9, -2.9], [-1.95, 0.925, -2.45]);
  b(M.ink, [0.2, 0.92, -2.9], [0.9, 0.94, -2.45]);
  b(M.cab, [0.0, 1.7, -3.0], [2.9, 2.45, -2.62]);
  b(M.cream, [3.05, 0.0, -3.0], [3.9, 1.95, -2.25]);
  b(M.steel, [3.1, 1.2, -2.24], [3.14, 1.7, -2.2]);

  // breakfast table, two chairs, plate, mug, newspaper
  b(M.wood, [-1.75, 0.74, -1.15], [-0.15, 0.79, -0.15]);
  for (const [x, z] of [[-1.68, -1.08], [-0.27, -1.08], [-1.68, -0.27], [-0.27, -0.27]]) b(M.woodD, [x, 0, z], [x + 0.05, 0.74, z + 0.05]);
  for (const x of [-2.1]) {
    b(M.red, [x - 0.22, 0.45, -0.85], [x + 0.22, 0.5, -0.45]);
    b(M.red, [x - 0.22, 0.5, -0.85], [x + 0.22, 1.0, -0.81]);
  }
  fx.add(new THREE.CylinderGeometry(0.13, 0.11, 0.015, 24).translate(-1.02, 0.797, -0.22), M.plate);
  b(M.cream, [-0.62, 0.79, -0.8], [-0.24, 0.795, -0.45]);

  // pendant lamp over the table
  fx.add(new THREE.CylinderGeometry(0.008, 0.008, 1.0, 6).translate(-0.95, 2.7, -0.65), M.ink);
  fx.add(new THREE.CylinderGeometry(0.1, 0.28, 0.2, 18).translate(-0.95, 2.1, -0.65), M.red);
  addLamp(root, [-0.95, 1.95, -0.65], { color: "#ffd59a", power: 2.6, reach: 3.2, bulb: 0.05, halo: 0.4 });

  const D = dress(fx, glow, root);
  D.shelf(-3.9, -3.1, 2.0, -2.9, 5, "jars");
  D.clock(0.9, 2.65, -2.95, 0.16);
  D.mug(-0.75, 0.79, -0.45, "#3a6a9a");
  D.rug(-0.95, -0.6, 2.4, 1.7, 2, 0.04);
  D.poster(-3.97, 1.9, -1.2, 0.5, 0.6, "notes", 3, "left");
  w.board("kalender", new LiveCanvas(root, 256, 320, 0.42, 0.52, [-3.96, 1.85, -0.3]), "MAI 1995", drawCal);

  // the toast on the plate: effect "toast" tips it off the table
  const tb = new Batch(), toast = new THREE.Group();
  box(tb, lam("libLabToastCrust", () => ({ color: "#a8652e" })), [-0.07, -0.012, -0.075], [0.07, 0.012, 0.075]);
  box(tb, lam("libLabToast", () => ({ color: "#e8b868" })), [-0.06, -0.0125, -0.065], [0.06, 0.0125, 0.065]);
  box(tb, lam("libLabButter", () => ({ color: "#ffe36a" })), [-0.045, 0.012, -0.05], [0.04, 0.02, 0.045]);
  tb.build(toast);
  toast.scale.setScalar(1.3);
  root.add(toast);
  w.parts.toast = toast;

  wall.build(root, false);
  fx.build(root);
  glow.build(root, false);
};

export const kueche: PlaceDef = {
  key: "kueche",
  about: "Helle Frühstücksküche in Morgensonne: Fenster über der Spüle, Fliesen, Küchenzeile mit Herd, Kühlschrank, Frühstückstisch mit Teller, Toast und Kaffee. Für Alltag, Zuhause, Frühstück, Essen.",
  build,
  sun: [150, 30],
  angles: {
    weit: { pos: [1.45, 1.2, 1.0], look: [-0.1, 1.15, -1.7], fov: 66, blur: 0, note: "ganze Küche von vorn rechts, Tisch in der Mitte, Fenster links" },
    tisch_total: { pos: [-0.2, 1.1, 1.55], look: [-0.95, 0.85, -1.35], fov: 62, blur: 4, note: "ganze Figur am Tisch mitten im Bild, Küche drumherum (Rick-Totale)" },
    tisch: { pos: [-0.5, 1.0, 0.5], look: [-1.0, 1.35, -1.35], fov: 64, blur: 8, note: "Person am Frühstückstisch, Fenster und Theke dahinter" },
    tisch_nah: { pos: [-0.8, 1.15, -0.3], look: [-1.0, 1.42, -1.35], fov: 60, blur: 12, note: "nah auf das Gesicht hinter dem Tisch" },
    teller: { pos: [-0.62, 1.0, 0.42], look: [-1.02, 0.78, -0.22], fov: 50, focus: [-1.02, 0.8, -0.22], blur: 12, note: "tief und nah auf Teller und Toast an der Tischkante, Insert" },
    boden: { pos: [-0.55, 0.32, 0.95], look: [-1.02, 0.12, 0.05], fov: 56, focus: [-1.02, 0.05, 0.2], blur: 10, note: "ganz tief auf den Boden vor dem Tisch: hier landet der Toast, Insert" },
    theke: { pos: [1.0, 1.55, 0.6], look: [-1.8, 1.25, -2.6], fov: 50, blur: 6, note: "Küchenzeile und Fenster mit Sonne, Person an der Spüle" },
  },
  marks: {
    tisch: { x: -1.0, z: -1.35, note: "hinter dem Frühstückstisch, Blick zur Kamera (Winkel tisch, tisch_nah, weit)" },
    tisch_rechts: { x: 0.2, z: -0.95, facing: -1, note: "rechts am Tisch (Winkel weit, tisch)" },
    spuele: { x: -2.4, z: -2.0, facing: -1, note: "an der Spüle unter dem Fenster (Winkel theke, weit)" },
    mitte: { x: 0.45, z: -1.3, note: "frei neben dem Tisch, ganze Figur (Winkel weit)" },
    herd: { x: 0.55, z: -2.0, facing: 1, note: "am Herd (Winkel theke, weit)" },
    vorne: { x: -2.3, z: 0.4, note: "vorne links im Raum (Winkel weit)" },
  },
  effects: {
    toast: "Toast rutscht vom Teller über die Tischkante, halbe Drehung, landet auf der Butterseite (Winkel teller, boden, tisch)",
    toast_zeitlupe: "dasselbe in Zeitlupe, gut 2 Sekunden (Winkel boden, teller)",
  },
  tick: (w, id, f) => {
    const toast = w.parts.toast, at = w.effectAt(id, "toast"), slow = w.effectAt(id, "toast_zeitlupe");
    const start = at ?? slow;
    if (start === null || f < start) { toast.position.set(...KTOAST.from); toast.rotation.set(0, 0.3, 0); return; }
    tumble(toast, f - start, at !== null ? 22 : 66, KTOAST.from, KTOAST.to);
  },
};
