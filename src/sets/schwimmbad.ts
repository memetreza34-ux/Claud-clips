// Library place "schwimmbad": a bright indoor pool hall. Sprungturm with a 3 m board on the left over the pool, lanes
// with red-white ropes, big windows with sky behind, aqua tiles, a lifeguard chair and a clock. Built 2026-12-12 for
// the diver analogy of the toast clip; the Blender twin (scripts/blender/sets/schwimmbad.py) draws the final picture.
// A diver stands on mark "brett" and "walk"s to "wasser" with mode "fall"; effect "platsch" throws up the splash.
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../videos/pigeon/build";
import { addLamp } from "../lib/lamps";
import { LiveCanvas, V3 } from "../lib/room";
import { PlaceDef, PlaceWorld } from "./place";

const box = (batch: Batch, material: THREE.Material, lo: V3, hi: V3) => batch.add(boxGeo(V(...lo), V(...hi), 0, true), material);
/** pool basin (water surface y = WY) and the end of the 3 m board, where the diver drops */
export const POOL = { x0: -3.6, x1: 3.6, z0: -2.4, z1: 0.6, WY: -0.12 };
export const DROP: V3 = [-1.55, POOL.WY, -1.2];

const drawSign = (g: CanvasRenderingContext2D, text: string) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#e8402c"; g.fillRect(8, 8, 240, 112);
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.font = "bold 76px sans-serif"; g.fillText(text, 128, 92);
};

const build = (w: PlaceWorld) => {
  const root = w.root, fx = new Batch();
  const M = {
    deck: lam("swDeck", () => ({ color: "#eef6f4" })),
    tile: lam("swTile", () => ({ color: "#4fc6d8" })),
    wall: lam("swWall", () => ({ color: "#f4f0e2" })),
    ceil: lam("swCeil", () => ({ color: "#ffffff" })),
    water: lam("swWater", () => ({ color: "#3bb8e0" })),
    red: lam("swRed", () => ({ color: "#e8402c" })),
    white: lam("swWhite", () => ({ color: "#ffffff" })),
    yellow: lam("swYellow", () => ({ color: "#ffd23f" })),
    steel: lam("swSteel", () => ({ color: "#c4d0d4" })),
    sky: lam("swSky", () => ({ color: "#bfe6ff" })),
    blue: lam("swBlue", () => ({ color: "#2f6fb8" })),
  };
  const b = (m: THREE.Material, lo: V3, hi: V3) => box(fx, m, lo, hi);
  const { x0, x1, z0, z1, WY } = POOL;
  // deck around the basin, basin walls, water
  b(M.deck, [-4, -0.05, z1], [4, 0, 3]);
  b(M.deck, [-4, -0.05, -3], [4, 0, z0]);
  b(M.deck, [-4, -0.05, z0], [x0, 0, z1]);
  b(M.deck, [x1, -0.05, z0], [4, 0, z1]);
  b(M.tile, [x0, -1.6, z0], [x1, -1.55, z1]);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), M.water);
  water.rotation.x = -Math.PI / 2; water.position.set(0, WY, (z0 + z1) / 2);
  root.add(water);
  for (const z of [-1.65, -0.9, -0.15]) b(M.red, [x0, WY, z - 0.02], [x1, WY + 0.04, z + 0.02]);
  // walls with big windows on the back, ceiling
  b(M.tile, [-4, 0, -3.05], [4, 1.0, -3]);
  b(M.wall, [-4, 2.8, -3.05], [4, 5.6, -3]);
  for (const x of [-4, -1.4, 1.2, 3.8]) b(M.wall, [x, 1.0, -3.05], [x + 0.2, 2.8, -3]);
  b(M.sky, [-4, 1.0, -3.2], [4, 2.8, -3.15]);
  for (const s of [-1, 1]) { b(M.tile, [s * 4, 0, -3], [s * 4.05, 1.2, 3]); b(M.wall, [s * 4, 1.2, -3], [s * 4.05, 5.6, 3]); }
  b(M.ceil, [-4, 5.6, -3], [4, 5.65, 3]);
  // diving tower on the left: posts, platform, ladder, 3 m board reaching over the pool
  for (const x of [-3.75, -3.15]) for (const z of [-1.5, -0.9]) b(M.steel, [x, 0, z], [x + 0.08, 3.0, z + 0.08]);
  b(M.blue, [-3.8, 2.95, -1.55], [-3.0, 3.0, -0.8]);
  b(M.yellow, [-3.05, 2.97, -1.35], [-1.45, 3.03, -1.05]);
  w.board("schild", new LiveCanvas(root, 256, 128, 0.5, 0.25, [-3.4, 2.7, -0.75]), "3 m", drawSign);
  // lifeguard chair, life ring, clock
  b(M.white, [2.6, 0, 1.3], [3.3, 1.6, 1.9]);
  b(M.red, [2.55, 1.6, 1.25], [3.35, 1.7, 1.95]);
  addLamp(root, [0, 5.0, -0.6], { power: 2.0, reach: 6, bulb: 0, halo: 0, color: "#fff6e8" });
  fx.build(root);

  // splash for effect "platsch": a white crown that grows and sinks
  const sb = new Batch(), splash = new THREE.Group();
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, g = boxGeo(V(-0.05, 0, -0.05), V(0.05, 0.6, 0.05));
    g.rotateZ(0.5 * Math.cos(a)); g.rotateX(0.5 * Math.sin(a)); g.translate(0.25 * Math.cos(a), 0, 0.25 * Math.sin(a));
    sb.add(g, M.white);
  }
  sb.build(splash);
  splash.position.set(...DROP);
  splash.visible = false;
  root.add(splash);
  w.parts.splash = splash;
};

export const schwimmbad: PlaceDef = {
  key: "schwimmbad",
  about: "Helles Hallenbad: Sprungturm mit 3-m-Brett links über dem Becken, Bahnen mit Leinen, große Fenster, Bademeisterstuhl. Für Sport, Sprung, Fallen, Wasser.",
  build,
  sun: [160, 35],
  cam: { box: [-3.8, 3.8, 2.9, 5.3] },
  angles: {
    weit: { pos: [2.6, 1.5, 2.8], look: [-1.2, 1.6, -1.4], fov: 70, blur: 0, note: "ganze Halle vom Beckenrand rechts, Turm und Brett links" },
    turm: { pos: [0.9, 3.7, 2.6], look: [-1.7, 3.75, -1.2], fov: 40, blur: 0, note: "tief vom Beckenrand hoch auf das Brett und den Springer (ganze Figur)" },
    wasser: { pos: [0.3, 0.55, 1.6], look: [-1.55, 0.25, -1.2], fov: 58, focus: [-1.55, 0.0, -1.2], blur: 8, note: "tief über dem Wasser, wo der Springer eintaucht, Insert" },
  },
  marks: {
    brett: { x: -1.75, z: -1.2, y: 3.03, note: "vorn auf dem 3-m-Brett (Winkel turm, weit)" },
    wasser: { x: -1.55, z: -1.2, y: -0.9, note: "unter Wasser: Ziel für walk mit mode fall vom Brett" },
    rand: { x: 0.9, z: 1.3, note: "vorn am Beckenrand, ganze Figur (Winkel weit)" },
  },
  effects: { platsch: "Spritzer, wo der Springer eintaucht (Winkel wasser, turm)" },
  tick: (w, id, f) => {
    const s = w.parts.splash, at = w.effectAt(id, "platsch");
    const t = at === null ? -1 : f - at;
    s.visible = t >= 0 && t < 30;
    if (s.visible) { const u = t / 30; s.scale.set(0.6 + u, Math.sin(Math.PI * Math.min(1, u * 1.4)) * 1.2 + 0.01, 0.6 + u); }
  },
};
