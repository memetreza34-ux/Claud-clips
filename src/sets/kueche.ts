// Library place "kueche": a bright breakfast kitchen in morning sun. Window over the sink (back left), mint tiles,
// cream walls, checkered floor, pastel cabinets with stove and a retro fridge, breakfast table with plate, toast and
// coffee under a pendant lamp. Built 2026-12-12 as the look probe for the brighter Ricks-Clips look; the Blender twin
// (scripts/blender/sets/kueche.py) draws the final picture. Board: kalender (left wall).
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../videos/pigeon/build";
import { dress } from "../lib/dress";
import { addLamp, leuchtet } from "../lib/lamps";
import { ctex } from "../videos/pigeon/paint";
import { twoTone } from "../videos/pigeon/shade";
import { NOINK } from "../videos/pigeon/ink";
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

/** Vorratsgläser mit Look: zwei Töne statt fünf, damit Figur und Tasse die kräftigsten Farben bleiben */
const TON = ["#e6d8bb", "#d2b48a", "#e6d8bb", "#8fae9f"];
const bodenTex = () => ctex("kuBoden", 128, 128, (g) => {
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.fillStyle = (x + y) % 2 ? "#e9d9b4" : "#d3b88a"; g.fillRect(x * 64, y * 64, 64, 64); g.strokeStyle = "rgba(110,80,60,0.35)"; g.lineWidth = 1.5; g.strokeRect(x * 64, y * 64, 64, 64); }
});
const fliesenTex = () => ctex("kuFliesen", 128, 128, (g) => {
  g.fillStyle = "#8fd0b4"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#a2dcc3"; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64);
  g.strokeStyle = "#5fa88e"; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); g.strokeRect(64, 64, 64, 64); g.strokeRect(64, 0, 64, 64); g.strokeRect(0, 64, 64, 64);
});
const teppichTex = () => ctex("kuTeppich", 256, 160, (g) => {
  g.fillStyle = "#6f8d88"; g.fillRect(0, 0, 256, 160); g.strokeStyle = "#e8cf9e"; g.lineWidth = 6; g.strokeRect(12, 12, 232, 136);
  g.strokeStyle = "rgba(50,30,60,0.2)"; g.lineWidth = 1.5; for (let y = 24; y < 140; y += 8) { g.beginPath(); g.moveTo(20, y); g.lineTo(236, y); g.stroke(); }
});
/** Häuser und Bäume gegenüber; nachts mit Mond und hellen Fenstern. Nur Umrisse, die Himmelsfarbe kommt vom Look (Zustand.fenster) */
const ausblickTex = (nacht: boolean) => ctex(nacht ? "kuAusblickN" : "kuAusblickT", 256, 220, (g) => {
  g.clearRect(0, 0, 256, 220);
  if (nacht) { g.fillStyle = "#f3ecc8"; g.beginPath(); g.arc(196, 48, 17, 0, 7); g.fill(); for (const [x, y] of [[30, 30], [84, 62], [128, 22], [232, 96], [60, 96]]) { g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); } }
  else { g.fillStyle = "rgba(255,255,255,0.9)"; for (const [x, y, r] of [[60, 60, 18], [82, 52, 24], [108, 62, 17], [190, 92, 14], [210, 86, 18]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  const H: [number, number, number][] = [[0, 58, 120], [58, 52, 146], [116, 64, 112], [186, 70, 134]];
  H.forEach(([x, b, y], i) => {
    g.fillStyle = nacht ? ["#10173a", "#141c44"][i % 2] : ["#d99a78", "#c9b48e", "#b98a86", "#d8b07c"][i]; g.fillRect(x, y, b, 220 - y);
    g.fillStyle = nacht ? "#0b1030" : "#8c5a5e"; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + b / 2, y - 26); g.lineTo(x + b + 4, y); g.fill();
    for (let k = 0; k < 4; k++) { g.fillStyle = nacht ? ((i * 3 + k) % 3 === 0 ? "#ffcf78" : "#1b2553") : "#7d93b4"; g.fillRect(x + 11 + (k % 2) * (b / 2 - 4), y + 14 + Math.floor(k / 2) * 30, 11, 16); }
  });
});

/** Ausstattung für Clips mit Look: Alltag auf Theke und Wand, Lampenschirm mit eigener Farbe, ruhiger Teppich, Blick aus dem Fenster */
const ausbau = (w: PlaceWorld, fx: Batch, D: ReturnType<typeof dress>, M: Record<string, THREE.Material>) => {
  const root = w.root, b = (m: THREE.Material, lo: V3, hi: V3) => box(fx, m, lo, hi), zyl = (m: THREE.Material, r0: number, r1: number, h: number, x: number, y: number, z: number) => fx.add(new THREE.CylinderGeometry(r1, r0, h, 18).translate(x, y + h / 2, z), m);
  const weiss = M.top, holz = M.wood, dunkel = M.woodD;
  // Blick nach draußen, Tag fest dahinter, Nacht wird darüber eingeblendet
  for (const nacht of [false, true]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.5), new THREE.MeshBasicMaterial({ map: ausblickTex(nacht), transparent: true, depthWrite: false }));
    m.position.set(-2.4, 1.925, nacht ? -3.08 : -3.09); m.layers.set(NOINK); m.userData.fenster = nacht ? "nacht" : "tag"; root.add(m);
  }
  // Vorhänge
  const stoff = lam("kuVorhang", () => ({ color: "#ead7ac" }));
  for (const [x0, x1] of [[-3.34, -3.02], [-1.8, -1.48]]) for (let i = 0; i < 4; i++) { const t = (x1 - x0) / 4; zyl(stoff, 0.05, 0.05, 1.32, x0 + t * (i + 0.5), 1.27, -2.9); }
  zyl(dunkel, 0.018, 0.018, 0.01, -2.4, 2.6, -2.9);
  fx.add(new THREE.CylinderGeometry(0.016, 0.016, 2.0, 8).rotateZ(Math.PI / 2).translate(-2.4, 2.6, -2.88), dunkel);
  // Fliesenspiegel, Schranktüren mit Griffen, Sockel
  const fl = lam("kuFliesenM", () => ({ map: fliesenTex() })), band = (x0: number, x1: number, y1: number) => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - 1.04), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 0.3, uv.getY(i) * (y1 - 1.04) / 0.3); fx.add(g.translate((x0 + x1) / 2, (1.04 + y1) / 2, -2.985), fl); };
  band(-4, -1.5, 1.18); band(-1.5, 3, 1.52); b(weiss, [-1.5, 1.52, -3], [3, 1.55, -2.96]);
  const tuer = lam("kuTuer", () => ({ color: "#9ccabb" }));
  for (let i = 0; i < 10; i++) { const x = -3.55 + i * 0.64; b(tuer, [x + 0.04, 0.2, -2.38], [x + 0.6, 0.62, -2.335]); b(tuer, [x + 0.04, 0.67, -2.38], [x + 0.6, 0.82, -2.335]); b(M.steel, [x + 0.25, 0.735, -2.335], [x + 0.39, 0.755, -2.31]); b(M.steel, [x + 0.52, 0.48, -2.335], [x + 0.54, 0.58, -2.31]); }
  b(dunkel, [-3.6, 0, -2.44], [2.9, 0.05, -2.42]);
  // Theke: Kräutertopf, Toaster, Kessel, Brotkasten, Schneidebrett, Obst
  zyl(lam("kuTopf", () => ({ color: "#c4683c" })), 0.055, 0.075, 0.12, -1.72, 1.27, -2.9);
  for (let i = 0; i < 6; i++) fx.add(new THREE.SphereGeometry(0.055, 8, 6).translate(-1.72 + 0.06 * Math.cos(i * 1.05), 1.44 + 0.03 * (i % 2), -2.9 + 0.04 * Math.sin(i * 1.05)), M.green);
  b(M.cream, [-0.62, 0.92, -2.8], [-0.28, 1.13, -2.58]); b(M.ink, [-0.57, 1.13, -2.75], [-0.33, 1.135, -2.71]); b(M.ink, [-0.57, 1.13, -2.67], [-0.33, 1.135, -2.63]); b(M.steel, [-0.28, 1.03, -2.72], [-0.25, 1.06, -2.66]);
  b(holz, [-0.2, 0.92, -2.92], [0.08, 1.28, -2.89]);
  zyl(M.steel, 0.12, 0.07, 0.17, 0.42, 0.94, -2.68); fx.add(new THREE.TorusGeometry(0.09, 0.012, 6, 16, Math.PI).translate(0.42, 1.12, -2.68), M.ink);
  zyl(weiss, 0.07, 0.15, 0.07, -1.25, 0.92, -2.62);
  for (const [dx, dz, c] of [[-0.05, 0, "#e3873a"], [0.05, 0.02, "#d8503c"], [0, -0.05, "#e8c04a"]] as [number, number, string][]) fx.add(new THREE.SphereGeometry(0.05, 10, 8).translate(-1.25 + dx, 1.02, -2.62 + dz), lam(`kuObst${c}`, () => ({ color: c })));
  // Wand zwischen Fenster und Hängeschrank: Bord mit Vorräten, darunter Hakenleiste mit Pfanne und Kellen, darüber die Uhr
  D.shelf(-1.36, -0.08, 2.0, -2.99, 3, "jars", TON);
  b(dunkel, [-1.3, 1.74, -2.99], [-0.12, 1.77, -2.96]);
  const pfanne = (x: number, r: number) => { fx.add(new THREE.CylinderGeometry(r, r, 0.03, 20).rotateX(Math.PI / 2).translate(x, 1.74 - 0.17 - r, -2.95), M.ink); b(M.ink, [x - 0.012, 1.55, -2.955], [x + 0.012, 1.75, -2.94]); };
  pfanne(-0.28, 0.1); pfanne(-0.55, 0.075);
  for (const [x, m] of [[-0.74, M.steel], [-0.86, holz]] as [number, THREE.Material][]) { b(m, [x - 0.009, 1.46, -2.955], [x + 0.009, 1.75, -2.945]); fx.add(new THREE.SphereGeometry(0.034, 10, 8).scale(1, 1.3, 0.4).translate(x, 1.43, -2.95), m); }
  // Schranktüren oben
  for (let i = 0; i < 4; i++) { const x = 0.02 + i * 0.72; b(tuer, [x + 0.03, 1.75, -2.62], [x + 0.67, 2.4, -2.6]); b(M.steel, [x + 0.07, 1.8, -2.6], [x + 0.09, 1.92, -2.575]); }
  // Teppich liegt auf dem Boden (der alte schwebt 4 cm, Füße und Kontaktschatten verschwanden darin)
  fx.add(new THREE.BoxGeometry(2.3, 0.008, 1.25).translate(-0.95, 0.004, -0.5), lam("kuTeppichM", () => ({ map: teppichTex() })));
  // Lampenschirm: Punktlicht sitzt 10 cm darunter und würde ihn weiß brennen. Er leuchtet stattdessen in seiner eigenen Farbe
  const schirm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.28, 0.2, 24, 1, true), twoTone(new THREE.MeshLambertMaterial({ color: "#d8503c", emissive: "#7a1a0c", side: THREE.DoubleSide }), 1, false));
  schirm.position.set(-0.95, 2.1, -0.65); schirm.castShadow = false; root.add(leuchtet(schirm));
  const innen = new THREE.Mesh(new THREE.CircleGeometry(0.262, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 0.72, 0.34) }));
  innen.position.set(-0.95, 2.02, -0.65); root.add(leuchtet(innen, "#b9a58c"));
};

const build = (w: PlaceWorld) => {
  const root = w.root, wall = new Batch(), fx = new Batch(), glow = new Batch();
  const M = {
    floor: w.neu ? lam("kuFloorN", () => ({ map: bodenTex() })) : lam("kuFloor", () => ({ color: "#d9c7a6" })),
    low: lam("kuTile", () => ({ color: "#8fd0b4" })),
    wall: lam("kuWall", () => ({ color: "#f1dcae" })),
    rail: lam("kuRail", () => ({ color: "#4f9c86" })),
    ceil: lam("kuCeil", () => ({ color: "#f4e6c8" })),
    cab: w.neu ? lam("kuCabN", () => ({ color: "#86b7a8" })) : lam("kuCab", () => ({ color: "#7fb3d8" })),
    top: lam("kuTop", () => ({ color: "#f6efe2" })),
    wood: w.neu ? lam("kuWoodN", () => ({ color: "#b8957a" })) : lam("kuWood", () => ({ color: "#c08850" })),
    woodD: lam("kuWoodD", () => ({ color: "#7a5236" })),
    red: lam("kuRed", () => ({ color: "#d8503c" })),
    cream: lam("kuCream", () => ({ color: "#f3e4bf" })),
    steel: lam("kuSteel", () => ({ color: "#b8c4c8" })),
    ink: lam("kuInk", () => ({ color: "#3a3c4a" })),
    plate: lam("kuPlate", () => ({ color: "#ffffff" })),
    green: lam("kuGreen", () => ({ color: "#5aa04a" })),
  };
  const b = (m: THREE.Material, lo: V3, hi: V3) => box(fx, m, lo, hi);

  roomShell(wall, fx, M, [[-3.2, -1.6, 1.25, 2.6]], w.neu ? [8, 6] : [6, 4]);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.5), new THREE.MeshBasicMaterial({ color: "#bfe3ff" }));
  glass.position.set(-2.4, 1.925, -3.1);
  glass.userData.fenster = "scheibe";
  root.add(glass);
  b(M.cream, [-3.28, 1.18, -3.02], [-1.52, 1.27, -2.82]);
  b(M.cream, [-3.28, 2.58, -3.02], [-1.52, 2.66, -2.92]);
  b(M.cream, [-2.43, 1.25, -3.0], [-2.37, 2.6, -2.95]);
  addLamp(root, [-2.4, 1.9, -2.6], { power: 1.2, reach: 4, bulb: 0, halo: 0, color: "#fff0c8", fenster: true });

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
  if (!w.neu) fx.add(new THREE.CylinderGeometry(0.1, 0.28, 0.2, 18).translate(-0.95, 2.1, -0.65), M.red);
  addLamp(root, [-0.95, 1.95, -0.65], { color: "#ffd59a", power: 2.6, reach: 3.2, bulb: 0.05, halo: 0.4 });

  const D = dress(fx, glow, root);
  D.shelf(-3.9, -3.1, 2.0, -2.9, 5, "jars", w.neu ? TON : undefined);
  D.clock(0.9, 2.65, -2.95, 0.16);
  // steht eine bewegliche Tasse im Plan, gäbe die feste nur eine zweite
  if (!w.plans.some((s) => s.place === "kueche" && s.requisiten?.some((r) => r.was.startsWith("tasse")))) D.mug(-0.75, 0.79, -0.45, "#3a6a9a");
  if (w.neu) ausbau(w, fx, D, M);
  else D.rug(-0.95, -0.6, 2.4, 1.7, 2, 0.04);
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
