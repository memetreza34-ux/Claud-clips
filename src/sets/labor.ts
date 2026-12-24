// Library place "labor": a test lab with tall steel windows, teal pendant lamps, a measuring console with a live
// monitor, a steel test rig on rails, a long workbench with a machine cutaway, shelves of jars and books.
// From the Millennium short's lab (2026-12), story props removed. Boards: plan (back wall), schild, monitor.
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../videos/pigeon/build";
import { ctex, rep } from "../videos/pigeon/paint";
import { grainTex, plasterTex } from "../videos/pigeon/ptex";
import { dress } from "../lib/dress";
import { addLamp } from "../lib/lamps";
import { LiveCanvas, V3, roomShell } from "../lib/room";
import { PlaceDef, PlaceWorld } from "./place";
import { LABOR_SONNE, baueLabor, tickLabor } from "./labor_neu";

const box = (batch: Batch, material: THREE.Material, lo: V3, hi: V3) => batch.add(boxGeo(V(...lo), V(...hi), 0, true), material);
const beam = (batch: Batch, material: THREE.Material, from: V3, to: V3, radius: number, sides = 10) => {
  const a = V(...from), b = V(...to), axis = b.clone().sub(a);
  const geometry = new THREE.CylinderGeometry(radius, radius, axis.length(), sides);
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), axis.normalize()));
  geometry.translate(...a.add(b).multiplyScalar(0.5).toArray());
  batch.add(geometry, material);
};
const rubberTex = () => ctex("libLabRubber", 128, 128, (g) => {
  g.fillStyle = "#536168"; g.fillRect(0, 0, 128, 128);
  for (let x = 8; x < 128; x += 16) for (let y = 8; y < 128; y += 16) {
    g.fillStyle = "#6e8185"; g.fillRect(x - 1, y - 2, 4, 2);
    g.fillStyle = "#3e5057"; g.fillRect(x - 1, y, 4, 2);
  }
});
const stripeTex = () => ctex("libLabStripe", 128, 128, (g) => {
  g.fillStyle = "#efb643"; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#29374b"; g.lineWidth = 11;
  for (let i = -128; i < 145; i += 32) { g.beginPath(); g.moveTo(i, 128); g.lineTo(i + 128, 0); g.stroke(); }
});

/** fit text into width: shrink the font until it fits */
const fit = (g: CanvasRenderingContext2D, text: string, weight: string, size: number, family: string, max: number) => {
  let s = size;
  do { g.font = `${weight} ${s}px ${family}`; s -= 1; } while (g.measureText(text).width > max && s > 8);
};

const drawPlan = (g: CanvasRenderingContext2D, text: string) => {
  const W = 640, H = 320;
  g.fillStyle = "#22546d"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#39728c"; g.lineWidth = 1;
  for (let x = 0; x < W; x += 20) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y < H; y += 20) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = "#c4eced"; g.lineWidth = 3; g.strokeRect(15, 15, 610, 290);
  const [title, ...rest] = text.split("\n");
  g.fillStyle = "#d5f9f2"; g.textAlign = "left";
  fit(g, title, "600", 30, "monospace", 560); g.fillText(title, 43, 66);
  if (rest.length) {
    rest.forEach((l, i) => { fit(g, l, "600", 24, "monospace", 540); g.fillText(l, 55, 130 + i * 44); });
  } else {
    // generic technical drawing: a frame with dimension lines and a curve
    g.strokeStyle = "#c4eced"; g.lineWidth = 3;
    g.strokeRect(80, 150, 480, 90);
    g.beginPath(); g.moveTo(80, 150); g.bezierCurveTo(200, 95, 440, 95, 560, 150); g.stroke();
    g.lineWidth = 1.5;
    for (const x of [80, 560]) { g.beginPath(); g.moveTo(x, 262); g.lineTo(x, 282); g.stroke(); }
    g.beginPath(); g.moveTo(80, 272); g.lineTo(560, 272); g.stroke();
    g.font = "14px monospace"; g.fillText("M 1:50", 290, 296);
  }
};
const drawSign = (g: CanvasRenderingContext2D, text: string) => {
  g.fillStyle = "#183640"; g.fillRect(0, 0, 512, 96);
  g.strokeStyle = "#f4d69d"; g.lineWidth = 3; g.strokeRect(8, 8, 496, 80);
  g.textAlign = "center"; g.fillStyle = "#fcdfaf";
  fit(g, text, "700", 29, "sans-serif", 470); g.fillText(text, 256, 58);
};
const drawMonitor = (g: CanvasRenderingContext2D, text: string, t: number) => {
  g.fillStyle = "#183b46"; g.fillRect(0, 0, 360, 232);
  g.strokeStyle = "#2f5c5d"; g.lineWidth = 1;
  for (let x = 12; x < 360; x += 24) { g.beginPath(); g.moveTo(x, 11); g.lineTo(x, 204); g.stroke(); }
  for (let y = 12; y <= 204; y += 24) { g.beginPath(); g.moveTo(12, y); g.lineTo(348, y); g.stroke(); }
  g.strokeStyle = "#8ff1b6"; g.lineWidth = 4; g.beginPath();
  for (let x = 12; x <= 347; x += 3) {
    const y = 108 + Math.sin(x * 0.044 + t * 0.24) * 16;
    if (x === 12) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.stroke();
  g.fillStyle = "#a0cdb0"; g.textAlign = "left";
  fit(g, text, "bold", 13, "monospace", 330); g.fillText(text, 13, 221);
};

/** an object sliding off a table edge and tumbling to the floor: t frames since the start, dur frames for the whole
 *  move, turns = rotations on the way down (0.5 = lands upside down). from/to: start on the edge, landing spot. */
export const tumble = (o: THREE.Object3D, t: number, dur: number, from: V3 = [-1.8, 0.972, -1.62], to: V3 = [-1.8, 0.014, -1.3], turns = 0.5) => {
  const u = Math.max(0, Math.min(1, t / dur)), tip = 0.22, slide = Math.min(1, u / tip);
  const fall = Math.max(0, (u - tip) / (1 - tip));
  o.position.set(from[0] + (to[0] - from[0]) * fall, fall > 0 ? from[1] - (from[1] - to[1]) * fall * fall : from[1],
    from[2] + 0.1 * slide + (to[2] - from[2] - 0.1) * fall);
  o.rotation.set(2 * Math.PI * turns * Math.min(1, Math.max(0, u - 0.1) / 0.9) ** 1.3, 0.3, 0);
};

/** Butterbrot, in beiden Fassungen des Labors gleich */
const brot = (w: PlaceWorld) => {
  const root = w.root;
  // a slice of buttered toast at the console's front edge; effect "toast" tips it off (tick below)
  const toastB = new Batch(), toast = new THREE.Group();
  box(toastB, lam("libLabToastCrust", () => ({ color: "#a8652e" })), [-0.07, -0.012, -0.075], [0.07, 0.012, 0.075]);
  box(toastB, lam("libLabToast", () => ({ color: "#e8b868" })), [-0.06, -0.0125, -0.065], [0.06, 0.0125, 0.065]);
  box(toastB, lam("libLabButter", () => ({ color: "#ffe36a" })), [-0.045, 0.012, -0.05], [0.04, 0.02, 0.045]);
  toastB.build(toast);
  toast.visible = false;
  toast.scale.setScalar(1.6);
  root.add(toast);
  w.parts.toast = toast;
};

const build = (w: PlaceWorld) => {
  if (w.neu) { baueLabor(w, { plan: drawPlan, schild: drawSign, monitor: drawMonitor }); brot(w); return; }
  const root = w.root;
  const wall = new Batch(), fixtures = new Batch(), glow = new Batch();
  const M = {
    floor: lam("libLabConcrete", () => ({ map: rep(plasterTex("#7a6252"), 3, 3) })),
    low: lam("libLabLow2", () => ({ color: "#244a4d" })),
    wall: lam("libLabWall2", () => ({ color: "#8a6a52" })),
    rail: lam("libLabRail", () => ({ color: "#2d4f52" })),
    ceil: lam("libLabCeiling", () => ({ color: "#5c5248" })),
    ink: lam("libLabSteelDark", () => ({ color: "#334458" })),
    metal: lam("libLabSteel", () => ({ color: "#889fa8" })),
    chrome: lam("libLabChrome", () => ({ color: "#d1e5e6" })),
    gold: lam("libLabGold", () => ({ color: "#e9ab4e" })),
    teal: lam("libLabTeal", () => ({ color: "#397e83" })),
    orange: lam("libLabOrange", () => ({ color: "#d76038" })),
    wood: lam("libLabWood", () => ({ map: grainTex("#bb8a52") })),
    darkWood: lam("libLabWoodDark", () => ({ color: "#65473e" })),
    rubber: lam("libLabRubber", () => ({ map: rubberTex() })),
    caution: lam("libLabCaution", () => ({ map: stripeTex() })),
  };
  const b = (material: THREE.Material, lo: V3, hi: V3) => box(fixtures, material, lo, hi);
  const line = (material: THREE.Material, a: V3, z: V3, r: number) => beam(fixtures, material, a, z, r);

  // room with two tall steel windows in the back wall
  roomShell(wall, fixtures, M, [[-3.45, -1.60, 1.70, 2.80], [0.54, 2.64, 1.94, 2.80]]);
  for (const [left, right, bottom] of [[-3.45, -1.60, 1.70], [0.54, 2.64, 1.94]]) {
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(right - left + 0.15, 2.87 - bottom), new THREE.MeshBasicMaterial({ color: "#86aed0" }));
    glass.position.set((left + right) / 2, (2.80 + bottom) / 2, -3.08);
    root.add(glass);
    b(M.chrome, [left - 0.05, bottom - 0.06, -3.03], [right + 0.05, bottom + 0.04, -2.91]);
    b(M.chrome, [left - 0.05, 2.77, -3.02], [right + 0.05, 2.86, -2.92]);
    for (let x = left; x <= right + 0.01; x += (right - left) / 4) b(M.metal, [x - 0.027, bottom, -2.99], [x + 0.027, 2.79, -2.93]);
    b(M.chrome, [left, (bottom + 2.80) / 2, -2.98], [right, (bottom + 2.80) / 2 + 0.038, -2.93]);
    addLamp(root, [(left + right) / 2, 2.24, -2.76], { power: 0.5, reach: 3.2, bulb: 0, halo: 0, color: "#91baff" });
  }
  for (const x of [-3.53, -1.47, 0.45, 2.76]) {
    b(M.teal, [x - 0.04, 0.03, -3.00], [x + 0.04, 3.17, -2.89]);
    b(M.chrome, [x - 0.015, 0.02, -2.89], [x + 0.015, 3.14, -2.87]);
  }
  b(M.teal, [-4, 2.91, -3.01], [4, 3.09, -2.87]);
  b(M.metal, [-3.96, 0.03, -3.00], [3.96, 0.10, -2.90]);
  b(M.teal, [-3.5, 2.98, -2.9], [-3.3, 3.18, 2.8]);
  b(M.teal, [2.67, 2.98, -2.9], [2.86, 3.18, 2.8]);

  // pendant lamps
  for (const [x, z] of [[-1.6, -0.54], [1.42, -1.12], [2.1, 0.72]]) {
    line(M.ink, [x, 3.18, z], [x, 2.78, z], 0.022);
    fixtures.add(new THREE.CylinderGeometry(0.105, 0.26, 0.14, 14).translate(x, 2.74, z), M.teal);
    addLamp(root, [x, 2.64, z], { color: "#ffc27a", power: 3.6, reach: 3.4, bulb: 0.06, halo: 0.45 });
  }

  // steel test rig on rails (centre of the room)
  b(M.ink, [-1.48, 0.05, -1.7], [1.32, 0.14, -0.30]);
  for (const z of [-1.49, -0.50]) {
    b(M.metal, [-1.40, 0.12, z - 0.038], [1.22, 0.18, z + 0.038]);
    line(M.chrome, [-1.34, 0.192, z], [1.20, 0.192, z], 0.024);
  }
  b(M.caution, [-1.38, 0.05, -0.33], [1.20, 0.115, -0.302]);
  b(M.ink, [-0.71, 0.115, -0.34], [0.75, 0.191, -0.29]);
  for (let i = 0; i <= 16; i++) {
    const x = -0.65 + i * 0.082;
    b(i === 8 ? M.orange : M.chrome, [x, 0.155 - (i % 4 === 0 ? 0.018 : 0), -0.29], [x + 0.009, 0.179, -0.279]);
  }
  const slide = new Batch(), rig = new THREE.Group();
  box(slide, M.ink, [-1.18, 0.18, -1.58], [1.0, 0.30, -0.39]);
  box(slide, M.rubber, [-1.15, 0.30, -1.56], [0.97, 0.325, -0.41]);
  box(slide, M.chrome, [-1.18, 0.264, -0.41], [1.0, 0.29, -0.385]);
  box(slide, M.orange, [-0.04, 0.132, -0.320], [0.04, 0.271, -0.272]);
  for (const x of [-1.04, -0.69, -0.34, 0.34, 0.69, 0.86]) beam(slide, M.chrome, [x, 0.279, -0.382], [x, 0.279, -0.370], 0.014, 6);
  slide.build(rig);
  root.add(rig);
  w.parts.rig = rig;

  // measuring console with a live monitor and the room sign
  b(M.ink, [-2.31, 0.05, -2.11], [-1.40, 0.84, -1.69]);
  b(M.teal, [-2.39, 0.84, -2.12], [-1.34, 0.96, -1.59]);
  b(M.metal, [-2.32, 0.96, -2.13], [-1.50, 1.54, -1.94]);
  b(M.ink, [-2.25, 1.02, -1.939], [-1.56, 1.48, -1.92]);
  for (let i = 0; i < 5; i++) {
    const x = -2.24 + i * 0.123;
    beam(fixtures, i === 3 ? M.orange : M.gold, [x, 0.959, -1.72], [x, 0.986, -1.72], 0.026);
  }
  line(M.chrome, [-2.27, 0.65, -1.678], [-2.02, 0.65, -1.678], 0.013);
  line(M.chrome, [-1.75, 0.65, -1.678], [-1.49, 0.65, -1.678], 0.013);
  w.board("monitor", new LiveCanvas(root, 360, 232, 0.645, 0.416, [-1.905, 1.251, -1.913]), "MESSUNG  /  ZEIT", drawMonitor, true);
  w.board("schild", new LiveCanvas(root, 512, 96, 1.20, 0.20, [-2.53, 1.60, -2.905]), "VERSUCHSRAUM", drawSign);
  b(M.darkWood, [0.735, 1.045, -2.994], [2.45, 1.911, -2.94]);
  w.board("plan", new LiveCanvas(root, 640, 320, 1.66, 0.83, [1.59, 1.48, -2.932]), "VERSUCH 1", drawPlan);

  // long workbench in two bays
  for (const [a, z] of [[1.14, -2.37], [1.14, -0.14]]) {
    b(M.wood, [a, 0.83, z], [2.98, 0.91, z + 0.75]);
    b(M.darkWood, [a, 0.79, z + 0.70], [2.98, 0.83, z + 0.75]);
    for (const x of [a + 0.10, 2.78]) for (const depth of [z + 0.06, z + 0.61]) b(M.teal, [x, 0.025, depth], [x + 0.07, 0.85, depth + 0.08]);
  }
  // instrument stands and a gauge strip on the back bench
  for (const x of [1.56, 2.66]) {
    b(M.chrome, [x - 0.065, 0.913, -1.98], [x + 0.065, 1.085, -1.73]);
    b(M.teal, [x - 0.105, 0.914, -2.04], [x + 0.105, 0.947, -1.69]);
  }
  b(M.ink, [1.86, 1.02, -1.62], [2.36, 1.052, -1.57]);
  for (let i = 0; i < 9; i++) {
    const x = 1.88 + i * 0.057;
    b(i === 4 ? M.orange : M.chrome, [x, 1.052, -1.606], [x + 0.007, 1.057, -1.575]);
  }
  // machine cutaway on the front bench: orange casing and a bright piston
  for (const x of [1.48, 2.65]) {
    b(M.teal, [x - 0.10, 0.91, 0.04], [x + 0.10, 1.06, 0.40]);
    b(M.ink, [x - 0.14, 0.91, 0.012], [x + 0.14, 0.96, 0.43]);
    for (const z of [0.062, 0.384]) beam(fixtures, M.chrome, [x + 0.08, 0.96, z], [x + 0.08, 0.982, z], 0.019, 6);
  }
  line(M.orange, [1.52, 1.135, 0.20], [2.10, 1.135, 0.20], 0.116);
  for (const x of [1.55, 1.68, 2.06, 2.10]) line(M.ink, [x - 0.018, 1.135, 0.20], [x + 0.018, 1.135, 0.20], 0.121);
  b(M.gold, [1.74, 1.099, 0.305], [1.95, 1.153, 0.32]);
  line(M.ink, [2.55, 1.135, 0.20], [2.82, 1.135, 0.20], 0.078);
  line(M.chrome, [2.64, 1.16, 0.13], [2.64, 1.16, 0.27], 0.022);
  const piston = new Batch(), pistonG = new THREE.Group();
  beam(piston, M.chrome, [1.96, 1.135, 0.20], [2.62, 1.135, 0.20], 0.048, 18);
  beam(piston, M.ink, [2.42, 1.135, 0.20], [2.56, 1.135, 0.20], 0.066, 12);
  piston.build(pistonG);
  root.add(pistonG);
  w.parts.piston = pistonG;

  const D = dress(fixtures, glow, root);
  D.shelf(-3.74, -2.48, 1.16, -2.87, 36, "jars");
  D.shelf(-0.88, 0.25, 1.76, -2.85, 9, "books");
  D.shelf(-0.88, 0.25, 2.37, -2.85, 7, "jars");
  D.crate(-3.04, 0, -2.30, 0.5, 0.38, 0.45, 0.2);
  D.crate(3.35, 0, -1.80, 0.52, 0.49, 0.50, -0.14);
  D.books(2.77, 0.91, -1.71, 3, 0.2, 38);
  D.papers(1.25, 0.91, -2.19, 4, 0.28, 30);
  D.bottle(2.76, 0.91, -0.02, 1);
  D.jar(2.79, 0.91, 0.47, 0.7, "#b28944");
  D.jar(1.30, 0.91, -1.85, 0.8, "#6a9a7a");
  D.bottle(2.45, 0.91, -2.15, 2);
  D.pipe([-3.77, 0.19, -2.70], [-1.95, 0.19, -2.70], 0.045, "#9d6b43");
  D.pipe([-3.77, 0.34, -2.72], [-1.95, 0.34, -2.72], 0.032, "#9d6b43");
  D.papers(-2.87, 0.012, -1.25, 5, 0.57, 14);
  // look probe 2026-12-09: the reference packs every surface (rugs, posters, things on tables, cables, boxes)
  D.rug(-1.75, -0.95, 1.9, 1.3, 0, 0.05);
  D.rug(2.0, 1.25, 1.6, 1.0, 2, -0.08);
  D.poster(-3.97, 2.45, -2.3, 0.5, 0.62, "chart", 3, "left");
  D.poster(-3.97, 2.5, -1.55, 0.55, 0.7, "map", 5, "left");
  D.poster(-3.97, 2.35, -0.75, 0.6, 0.55, "notes", 2, "left");
  D.poster(-3.97, 1.75, -0.1, 0.36, 0.44, "notice", 7, "left");
  D.poster(-1.15, 1.85, -2.88, 0.4, 0.5, "diagram", 4);
  D.poster(-3.2, 1.62, -2.88, 0.32, 0.38, "notes", 9);
  D.clock(-1.15, 2.6, -2.9, 0.15);
  D.mug(-1.47, 0.96, -1.72, "#c0503a");
  D.clipboard(-1.62, 0.96, -1.66, 0.3);
  D.papers(-2.05, 0.965, -1.66, 3, 0.16, 21);
  D.deskLamp(-3.0, 0.38, -2.3, 1.8, 0.3);
  D.books(-3.2, 0.38, -2.2, 3, 0.4, 12);
  D.cable([-1.42, 0.82, -1.95], [-0.95, 0.02, -1.55], 0.12);
  D.cable([-2.3, 0.5, -2.1], [-3.0, 0.02, -2.6], 0.08, 0.01, "#7a2a2a");
  D.boxes(-3.55, 0, -0.9, 3, 4);
  D.boxes(3.45, 0, 0.9, 2, 8);
  D.stool(-2.75, 0, -0.55);
  D.bucket(-3.6, 0, -1.6);
  D.mug(1.5, 0.91, -1.9, "#3a6a9a");
  D.clipboard(2.3, 0.91, 0.55, -0.4);
  D.papers(1.9, 0.912, 0.62, 3, 0.3, 33);
  D.poster(3.97, 2.4, -1.2, 0.5, 0.62, "chart", 11, "right");
  D.poster(3.97, 2.45, 0.0, 0.55, 0.5, "notes", 6, "right");
  // foreground framing (depth.md: a near object at a frame edge in ~1/3 of medium shots, blurred by the lens):
  // a rolling cart with a flask stand at the left edge of the "pult" angle
  b(M.metal, [-3.13, 0.98, -0.86], [-2.59, 1.02, -0.44]);
  b(M.metal, [-3.13, 0.3, -0.86], [-2.59, 0.33, -0.44]);
  for (const [x, z] of [[-3.11, -0.84], [-2.63, -0.84], [-3.11, -0.48], [-2.63, -0.48]]) b(M.ink, [x, 0.04, z], [x + 0.03, 0.98, z + 0.03]);
  line(M.ink, [-2.80, 1.02, -0.62], [-2.80, 1.72, -0.62], 0.012);
  line(M.chrome, [-2.80, 1.42, -0.62], [-2.71, 1.42, -0.62], 0.01);
  {
    const flask = new THREE.SphereGeometry(0.085, 14, 10); flask.translate(-2.68, 1.34, -0.62);
    fixtures.add(flask, lam("libLabFlask", () => ({ color: "#5fb08a" })));
    fixtures.add(new THREE.CylinderGeometry(0.022, 0.026, 0.14, 10).translate(-2.68, 1.47, -0.62), lam("libLabFlask", () => ({ color: "#5fb08a" })));
  }
  D.jar(-3.00, 1.02, -0.6, 0.9, "#c87060");
  D.bottle(-2.90, 1.02, -0.78, 3);
  D.books(-2.95, 0.33, -0.66, 2, 0.2, 51);

  brot(w);

  wall.build(root, false);
  fixtures.build(root);
  glow.build(root, false);
};

export const labor: PlaceDef = {
  key: "labor",
  about: "Versuchslabor: hohe Stahlfenster, Messpult mit Monitor, Prüfstand auf Schienen, Werkbank mit Maschine, Regale. Für Forscher, Erfinder, Experimente, Messungen.",
  build,
  sun: [84, 37], sonne: LABOR_SONNE,
  angles: {
    weit: { pos: [1.50, 1.82, 2.45], look: [0.03, 1.13, -0.95], fov: 53, blur: 0, note: "ganzer Raum schräg von rechts vorn, Prüfstand in der Mitte" },
    pult_total: { pos: [-3.1, 1.55, 1.75], look: [-1.3, 0.85, -1.45], fov: 55, blur: 4, note: "ganze Figur am Pult mitten im Bild, Raum drumherum (Rick-Totale)" },
    pult: { pos: [-2.77, 1.76, 0.45], look: [-1.48, 1.33, -1.74], fov: 51, blur: 8, note: "Person am Messpult, Monitor und Fenster dahinter" },
    pult_nah: { pos: [-2.55, 1.62, -0.02], look: [-1.77, 1.49, -1.89], fov: 46, blur: 12, note: "nah auf Monitor und Gesicht am Pult" },
    kante: { pos: [-0.95, 1.3, 0.25], look: [-1.75, 0.8, -1.45], fov: 46, focus: [-1.8, 0.9, -1.45], blur: 10, note: "tief und nah an der Pultkante: Dinge fallen vom Pult zu Boden, Insert" },
    pruefstand: { pos: [0.83, 0.95, 0.74], look: [0.02, 0.35, -0.60], fov: 44, focus: [0.12, 0.38, -0.55], blur: 10, note: "tief auf den Prüfstand, Insert" },
    werkbank: { pos: [3.45, 1.7, 0.75], look: [2.0, 1.2, -1.45], fov: 56, focus: [2.05, 1.3, -1.05], blur: 6, note: "von oben auf die hintere Werkbank, Plan an der Wand" },
    maschine: { pos: [2.49, 1.53, 1.40], look: [2.00, 1.18, 0.22], fov: 62, focus: [2.0, 1.15, 0.20], blur: 9, note: "nah auf die Maschine mit Kolben, Insert" },
    ueberblick: { neu: true, pos: [-0.45, 1.3, 2.88], look: [0, 1.22, -0.9], fov: 58, focus: [0.05, 1.4, 0.55], blur: 5, note: "Totale: Rollwagen angeschnitten links vorn, Figur auf Marke mitte, Prüfstand und Wand mit Lichtfleck dahinter (nur mit Look)" },
    versuch: { neu: true, pos: [1.66, 1.4, 2.3], look: [1.58, 1.2, 0], fov: 55, focus: [1.7, 1.3, 0.1], blur: 6, note: "Totale mit Handlung: Figur auf Marke versuch hinter der Werkbank, Schauzylinder rechts davor (nur mit Look)" },
    gesicht: { neu: true, pos: [-0.3, 1.48, 1.95], look: [0.03, 1.32, 0.55], fov: 50, focus: [0.05, 1.5, 0.55], blur: 11, note: "Nahaufnahme Kopf und Schultern auf Marke mitte (nur mit Look)" },
    schnittbild: { neu: true, pos: [2.35, 1.42, 1.68], look: [1.8, 1.32, 0.22], fov: 46, focus: [1.85, 1.25, 0.24], blur: 11, note: "Objektaufnahme Schauzylinder, hochkant, mit Schild hinweis (nur mit Look)" },
    vergleich: { neu: true, pos: [1.8, 1.34, -0.3], look: [1.8, 1.2, -1.98], fov: 48, focus: [1.8, 1.2, -1.9], blur: 9, note: "Objektaufnahme: zwei gleiche Gläser nebeneinander (nur mit Look)" },
  },
  marks: {
    pult: { x: -1.19, z: -1.39, facing: -1, note: "vor dem Messpult (Winkel pult, pult_nah)" },
    nachbar_l: { x: -2.0, z: -1.15, facing: 1, note: "links neben dem Messpult, Kollege (Winkel pult_total)" },
    nachbar_r: { x: -0.7, z: -1.2, facing: -1, note: "rechts neben dem Messpult, Kollege (Winkel pult_total)" },
    mitte: { x: 0.05, z: 0.55, note: "vor dem Prüfstand (Winkel weit)" },
    pruefstand_l: { x: -0.39, z: -0.86, y: 0.327, scale: 0.85, note: "auf dem Prüfstand links" },
    pruefstand_r: { x: 0.34, z: -1.11, y: 0.327, scale: 0.85, note: "auf dem Prüfstand rechts" },
    werkbank: { x: 1.85, z: -1.0, facing: 1, note: "an der hinteren Werkbank (Winkel weit, werkbank)" },
    versuch: { x: 1.17, z: -0.42, note: "hinter der vorderen Werkbank, links vom Schauzylinder (Winkel versuch)" },
    fenster: { x: -2.45, z: -2.25, scale: 0.95, note: "hinten links am Fenster" },
  },
  effects: {
    toast: "Butterbrot rutscht vom Messpult, halbe Drehung, landet auf der Butterseite (Winkel pult, kante)",
    toast_zeitlupe: "dasselbe in Zeitlupe, über gut 2 Sekunden (Winkel kante)",
    schnitt: "Abdeckung des Schauzylinders gleitet weg, Schnittkanten und Kolben sichtbar (Winkel schnittbild, nur mit Look)",
    waerme: "Gas wird heiß, Teilchen werden schneller, Kolben samt Gewicht steigt, Pfeil erscheint (Winkel schnittbild, versuch, nur mit Look)",
    vergleich: "rechtes Glas füllt sich, linkes bleibt (Winkel vergleich, nur mit Look)",
  },
  tick: (w, id, f) => {
    if (w.neu) tickLabor(w, id, f); else w.parts.piston.position.x = 0.03 * Math.sin(f * 0.21);
    const toast = w.parts.toast, at = w.effectAt(id, "toast"), slow = w.effectAt(id, "toast_zeitlupe");
    toast.visible = at !== null || slow !== null;
    if (at !== null) tumble(toast, f - at, 22);
    else if (slow !== null) tumble(toast, f - slow, 66);
  },
};
