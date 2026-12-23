// Set dressing (Ricks Clips comparison 2026-11-28: his places are packed with things, ours were empty walls). Small
// procedural props built into a set's batches, so they get the world's ink lines and two-tone light, plus practical
// lamps (src/lib/lamps.ts) that really light the room. All sizes in metres, positions in the set's coordinates.
// Usage in a set constructor: const D = dress(things, glow, this.root); D.barrel(x, y, z); D.sconce(x, y, z); ...
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../videos/pigeon/build";
import { addLamp } from "./lamps";
import { ctex } from "../videos/pigeon/paint";

const M = {
  wood: () => lam("drWood", () => ({ color: "#8a5a34" })),
  woodD: () => lam("drWoodD", () => ({ color: "#5a3820" })),
  iron: () => lam("drIron", () => ({ color: "#3a3c46" })),
  brass: () => lam("drBrass", () => ({ color: "#c9a040" })),
  sack: () => lam("drSack", () => ({ color: "#c9ad7c" })),
  paper: () => lam("drPaper", () => ({ color: "#f3ecd8" })),
  wax: () => lam("drWax", () => ({ color: "#f6ecd2" })),
  glass: () => lam("drGlass", () => ({ color: "#86b8a0" })),
  rope: () => lam("drRope", () => ({ color: "#b8955c" })),
  rat: () => lam("drRat", () => ({ color: "#6e6670" })),
  ratTail: () => lam("drRatTail", () => ({ color: "#d99a9a" })),
  col: (hex: string) => lam(`drCol${hex}`, () => ({ color: hex })),
};
/** warm lit glass (bloom makes it shine); not two-tone, so it is never in shade */
const GLOW = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.85) });
const FLAME = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.7, 0.7) });
/** wall posters (look probe 2026-12-09: the reference walls are covered in charts, notices, maps and pinned notes) */
type PosterKind = "chart" | "diagram" | "notice" | "map" | "notes";
const POSTER_BG: Record<PosterKind, string> = { chart: "#efe3c4", diagram: "#24506a", notice: "#e9c46a", map: "#d9c9a0", notes: "#c49a6c" };
const posterTex = (kind: PosterKind, seed: number) => ctex(`drPoster${kind}${seed}`, 128, 160, (g) => {
  const r = (k: number) => hash(seed * 31 + k);
  g.fillStyle = POSTER_BG[kind]; g.fillRect(0, 0, 128, 160);
  g.strokeStyle = "#2a2230"; g.lineWidth = 3; g.strokeRect(2, 2, 124, 156);
  if (kind === "chart") {
    g.fillStyle = "#2a2230"; g.fillRect(14, 12, 100, 10);
    const cols = ["#c0503a", "#3a6a9a", "#d9a040", "#4a8a5a"];
    for (let i = 0; i < 5; i++) { const h = 30 + 80 * r(i); g.fillStyle = cols[i % 4]; g.fillRect(16 + i * 20, 146 - h, 14, h); }
    g.fillRect(12, 146, 104, 3);
  } else if (kind === "diagram") {
    g.strokeStyle = "#cfeef0"; g.lineWidth = 2;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(64, 80, 12 + i * 14, 0, Math.PI * 2); g.stroke(); }
    g.beginPath(); g.moveTo(10, 80 + 30 * r(1)); g.lineTo(118, 80 - 30 * r(2)); g.stroke();
    g.fillStyle = "#cfeef0"; g.fillRect(14, 12, 60, 6); g.fillRect(14, 140, 40, 5);
  } else if (kind === "notice") {
    g.fillStyle = "#2a2230"; g.beginPath(); g.moveTo(64, 22); g.lineTo(104, 92); g.lineTo(24, 92); g.closePath(); g.fill();
    g.fillStyle = "#e9c46a"; g.fillRect(60, 44, 8, 28); g.fillRect(60, 78, 8, 7);
    g.fillStyle = "#2a2230"; for (let i = 0; i < 4; i++) g.fillRect(18, 106 + i * 12, 70 + 22 * r(i), 5);
  } else if (kind === "map") {
    g.fillStyle = "#8fb3c0"; g.fillRect(8, 8, 112, 144);
    g.fillStyle = "#b9c98a";
    for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(30 + 70 * r(i), 30 + 100 * r(i + 5), 18 + 20 * r(i + 9), 14 + 16 * r(i + 3), r(i) * 3, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = "#c0503a"; g.setLineDash([5, 4]); g.lineWidth = 2;
    g.beginPath(); g.moveTo(20, 130); g.quadraticCurveTo(64, 40 + 60 * r(7), 108, 30); g.stroke(); g.setLineDash([]);
  } else {
    const cols = ["#f4ec9c", "#f2b8c0", "#b8e0f2", "#f4f0e4"];
    for (let i = 0; i < 6; i++) {
      const x = 10 + (i % 2) * 58 + 6 * r(i), y = 10 + Math.floor(i / 2) * 48 + 4 * r(i + 2);
      g.fillStyle = cols[(i + seed) % 4]; g.fillRect(x, y, 50, 40);
      g.fillStyle = "#c0303a"; g.beginPath(); g.arc(x + 25, y + 4, 3, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#3a3440"; for (let k = 0; k < 3; k++) g.fillRect(x + 6, y + 14 + k * 8, 20 + 18 * r(i * 3 + k), 3);
    }
  }
});
const RUG = ["#8a2f3a", "#2f4f7a", "#6a3a5a", "#3f6a4a"];
const rugTex = (seed: number) => ctex(`drRug${seed}`, 128, 128, (g) => {
  const a = RUG[seed % 4], b2 = RUG[(seed + 1) % 4];
  g.fillStyle = a; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#e0b060"; g.lineWidth = 5; g.strokeRect(10, 10, 108, 108);
  g.strokeStyle = b2; g.lineWidth = 8; g.strokeRect(22, 22, 84, 84);
  g.fillStyle = "#e0b060"; g.beginPath(); g.moveTo(64, 38); g.lineTo(90, 64); g.lineTo(64, 90); g.lineTo(38, 64); g.closePath(); g.fill();
  g.fillStyle = b2; g.beginPath(); g.moveTo(64, 50); g.lineTo(78, 64); g.lineTo(64, 78); g.lineTo(50, 64); g.closePath(); g.fill();
});
const BOOKS = ["#8c2a2a", "#2a4c7a", "#2f6a40", "#7a5a2a", "#5a2a5a", "#c08a30"];
const BOTTLES = ["#3f7a4a", "#6a3a22", "#2f4f7a", "#9a8a40"];

const put = (b: Batch, g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, yaw = 0, rx = 0, rz = 0) =>
  b.add(g, m, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, yaw, rz, "YXZ")), V(1, 1, 1)));
const cylG = (r: number, h: number, seg = 12, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, h, seg); g.translate(0, h / 2, 0); return g; };
const boxG = (w: number, h: number, d: number) => boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2));
const hash = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

export const dress = (b: Batch, glow: Batch, root: THREE.Object3D) => {
  const D = {
    /** wooden barrel with iron hoops; lying = on its side (floating debris) */
    barrel(x: number, y: number, z: number, s = 1, lying = false, yaw = 0) {
      const pts = [0, 0.15, 0.5, 0.85, 1].map((t) => new THREE.Vector2((0.2 + 0.04 * Math.sin(Math.PI * t)) * s, t * 0.62 * s));
      const g = new THREE.LatheGeometry(pts, 14);
      const rx = lying ? Math.PI / 2 : 0, yy = lying ? y + 0.22 * s : y, zz = lying ? z - 0.31 * s : z;
      put(b, g, M.wood(), x, yy, zz, yaw, rx);
      for (const t of [0.12, 0.88]) {
        const h = new THREE.TorusGeometry((0.2 + 0.04 * Math.sin(Math.PI * t)) * s + 0.006, 0.012 * s, 4, 16);
        h.rotateX(Math.PI / 2); h.translate(0, t * 0.62 * s, 0);
        put(b, h, M.iron(), x, yy, zz, yaw, rx);
      }
    },
    /** crate with darker frame slats */
    crate(x: number, y: number, z: number, w = 0.5, h = 0.4, d = 0.45, yaw = 0) {
      put(b, boxG(w, h, d), M.wood(), x, y, z, yaw);
      for (const dy of [0.02, h - 0.06]) put(b, boxG(w + 0.02, 0.05, d + 0.02), M.woodD(), x, y + dy, z, yaw);
    },
    sack(x: number, y: number, z: number, s = 1, yaw = 0) {
      const g = new THREE.SphereGeometry(0.2 * s, 10, 8); g.scale(1, 1.25, 0.8); g.translate(0, 0.22 * s, 0);
      put(b, g, M.sack(), x, y, z, yaw);
      put(b, cylG(0.04 * s, 0.08 * s, 6), M.rope(), x, y + 0.46 * s, z, yaw);
    },
    bottle(x: number, y: number, z: number, i = 0, s = 1) {
      const m = M.col(BOTTLES[i % BOTTLES.length]);
      put(b, cylG(0.035 * s, 0.16 * s, 10), m, x, y, z);
      put(b, cylG(0.014 * s, 0.07 * s, 8, 0.012 * s), m, x, y + 0.16 * s, z);
    },
    jar(x: number, y: number, z: number, s = 1, hex = "#a8c870") {
      put(b, cylG(0.06 * s, 0.14 * s, 12), M.col(hex), x, y, z);
      put(b, cylG(0.064 * s, 0.025 * s, 12), M.woodD(), x, y + 0.14 * s, z);
    },
    /** stack of n books, lying */
    books(x: number, y: number, z: number, n = 4, yaw = 0, seed = 1) {
      let yy = y;
      for (let i = 0; i < n; i++) {
        const h = 0.035 + 0.02 * hash(seed + i);
        put(b, boxG(0.2 + 0.05 * hash(seed * 3 + i), h, 0.15 + 0.03 * hash(seed * 7 + i)), M.col(BOOKS[(seed + i) % BOOKS.length]), x, yy, z, yaw + 0.25 * (hash(seed + i * 2) - 0.5));
        yy += h;
      }
    },
    /** row of books standing on a shelf, from x0 to x1 */
    bookRow(x0: number, x1: number, y: number, z: number, seed = 1) {
      let x = x0, i = 0;
      while (x < x1 - 0.03) {
        const w = 0.03 + 0.025 * hash(seed + i), h = 0.17 + 0.08 * hash(seed * 5 + i);
        put(b, boxG(w, h, 0.15), M.col(BOOKS[(seed + i) % BOOKS.length]), x + w / 2, y, z, 0, 0, hash(seed + i) > 0.85 ? 0.25 : 0);
        x += w + 0.004; i++;
      }
    },
    /** n loose papers lying around (x, z) within `spread` metres */
    papers(x: number, y: number, z: number, n = 5, spread = 0.4, seed = 1) {
      for (let i = 0; i < n; i++)
        put(b, boxG(0.2, 0.003, 0.27), M.paper(), x + spread * (hash(seed + i) - 0.5), y + 0.002 * i, z + spread * (hash(seed * 9 + i) - 0.5), 6.28 * hash(seed * 13 + i));
    },
    /** candle (or several) with a flame and one real light */
    candle(x: number, y: number, z: number, power = 0.5, h = 0.12) {
      put(b, cylG(0.016, h, 8), M.wax(), x, y, z);
      put(glow, new THREE.SphereGeometry(0.012, 6, 5).scale(0.7, 1.6, 0.7), FLAME, x, y + h + 0.02, z);
      addLamp(root, [x, y + h + 0.05, z], { power, reach: 1.8, bulb: 0, halo: 0.2, color: "#ffad55" });
    },
    /** oil lamp on a table: brass foot, glowing glass chimney, real light */
    oilLamp(x: number, y: number, z: number, power = 1.2) {
      put(b, cylG(0.07, 0.03, 12, 0.05), M.brass(), x, y, z);
      put(b, cylG(0.05, 0.08, 12, 0.03), M.brass(), x, y + 0.03, z);
      put(glow, cylG(0.035, 0.14, 10, 0.03), GLOW, x, y + 0.11, z);
      addLamp(root, [x, y + 0.2, z], { power, reach: 2.6, bulb: 0, halo: 0.4 });
    },
    /** brass wall lamp with a glowing globe; the wall is behind it in -z (back wall) or ±x (side walls) */
    sconce(x: number, y: number, z: number, wall: "back" | "left" | "right" = "back", power = 1.3) {
      const out: [number, number] = wall === "back" ? [0, 1] : wall === "left" ? [1, 0] : [-1, 0];
      put(b, boxG(0.06, 0.14, 0.03), M.brass(), x, y - 0.07, z, wall === "back" ? 0 : Math.PI / 2);
      const ax = x + out[0] * 0.1, az = z + out[1] * 0.1;
      put(b, boxG(0.025, 0.025, 0.12), M.brass(), (x + ax) / 2, y, (z + az) / 2, wall === "back" ? 0 : Math.PI / 2);
      put(b, cylG(0.04, 0.05, 10, 0.02), M.brass(), ax, y, az);
      put(glow, new THREE.SphereGeometry(0.05, 12, 8), GLOW, ax, y + 0.1, az);
      addLamp(root, [ax, y + 0.1, az + 0.05 * out[1]], { power, reach: 2.6, bulb: 0, halo: 0.42 });
    },
    /** Victorian gas street lamp: post, lantern, real light */
    gasLamp(x: number, y: number, z: number, h = 2.6, power = 2.4) {
      put(b, cylG(0.07, 0.25, 10, 0.05), M.iron(), x, y, z);
      put(b, cylG(0.035, h - 0.25, 8), M.iron(), x, y + 0.25, z);
      put(b, boxG(0.42, 0.03, 0.04), M.iron(), x, y + h - 0.25, z);
      put(glow, cylG(0.1, 0.24, 4, 0.13), GLOW, x, y + h, z, Math.PI / 4);
      put(b, cylG(0.14, 0.1, 4, 0.03), M.iron(), x, y + h + 0.24, z, Math.PI / 4);
      addLamp(root, [x, y + h + 0.12, z], { power, reach: 4.5, bulb: 0, halo: 0.7 });
    },
    /** hand lantern standing or hanging */
    lantern(x: number, y: number, z: number, power = 0.9) {
      put(b, boxG(0.13, 0.02, 0.13), M.iron(), x, y, z);
      put(glow, boxG(0.1, 0.15, 0.1), GLOW, x, y + 0.02, z);
      put(b, cylG(0.08, 0.06, 4, 0.02), M.iron(), x, y + 0.17, z, Math.PI / 4);
      addLamp(root, [x, y + 0.1, z], { power, reach: 2.2, bulb: 0, halo: 0.35 });
    },
    bucket(x: number, y: number, z: number, s = 1) {
      put(b, cylG(0.1 * s, 0.2 * s, 12, 0.12 * s), M.woodD(), x, y, z);
      const h = new THREE.TorusGeometry(0.11 * s, 0.006, 4, 12, Math.PI); h.translate(0, 0.2 * s, 0);
      put(b, h, M.iron(), x, y, z, 0.6);
    },
    broom(x: number, y: number, z: number, lean = 0.15, yaw = 0) {
      put(b, cylG(0.014, 1.2, 6), M.wood(), x, y + 0.2, z, yaw, 0, lean);
      put(b, cylG(0.09, 0.22, 8, 0.03), M.sack(), x, y, z, yaw, 0, lean);
    },
    rope(x: number, y: number, z: number, s = 1) {
      for (let i = 0; i < 3; i++) {
        const t = new THREE.TorusGeometry(0.16 * s - i * 0.02, 0.022 * s, 6, 16); t.rotateX(Math.PI / 2); t.translate(0, 0.022 * s + i * 0.035 * s, 0);
        put(b, t, M.rope(), x, y, z);
      }
    },
    /** picture in a gold frame on a wall (back wall: faces +z) with simple painted stripes; y = top of the painting */
    picture(x: number, y: number, z: number, w = 0.5, h = 0.4, i = 0, wall: "back" | "left" | "right" = "back") {
      const yaw = wall === "back" ? 0 : wall === "left" ? Math.PI / 2 : -Math.PI / 2;
      put(b, boxG(w + 0.08, h + 0.08, 0.03), M.brass(), x, y - h - 0.04, z, yaw);
      const sky = ["#7aa0c8", "#c98a5a", "#6a8a5a"][i % 3], land = ["#4a6a3a", "#6a4a3a", "#2a4a6a"][i % 3];
      const off = wall === "back" ? [0, 0.018] : wall === "left" ? [0.018, 0] : [-0.018, 0];
      put(b, boxG(w, h * 0.55, 0.01), M.col(sky), x + off[0], y - h * 0.55, z + off[1], yaw);
      put(b, boxG(w, h * 0.45, 0.01), M.col(land), x + off[0], y - h, z + off[1], yaw);
    },
    /** wall shelf (back wall) from x0 to x1 with books, jars and bottles on it */
    shelf(x0: number, x1: number, y: number, z: number, seed = 1, fill: "books" | "jars" = "books", ton?: string[]) {
      put(b, boxG(x1 - x0, 0.03, 0.2), M.woodD(), (x0 + x1) / 2, y, z + 0.1);
      for (const x of [x0 + 0.05, x1 - 0.05]) put(b, boxG(0.03, 0.12, 0.18), M.woodD(), x, y - 0.12, z + 0.09);
      if (fill === "books") D.bookRow(x0 + 0.04, x1 - 0.04, y + 0.03, z + 0.1, seed);
      else for (let x = x0 + 0.08, i = 0; x < x1 - 0.06; x += 0.13, i++) (i % 2 && !ton ? D.bottle(x, y + 0.03, z + 0.1, i + seed) : D.jar(x, y + 0.03, z + 0.1, ton ? [0.95, 0.75, 1.1, 0.85][i % 4] : 0.9, (ton ?? ["#a8c870", "#e0b060", "#c87060"])[i % (ton?.length ?? 3)]));
    },
    /** pipe from a to b */
    pipe(a: [number, number, number], c: [number, number, number], r = 0.06, hex = "#5a6670") {
      const va = V(...a), vc = V(...c), len = va.distanceTo(vc);
      const g = new THREE.CylinderGeometry(r, r, len, 10); g.translate(0, len / 2, 0);
      const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), vc.clone().sub(va).normalize());
      b.add(g, M.col(hex), new THREE.Matrix4().compose(va, q, V(1, 1, 1)));
      for (const t of [0, 1]) { const f = new THREE.CylinderGeometry(r * 1.35, r * 1.35, 0.04, 10); f.translate(0, t * len, 0); b.add(f, M.col(hex), new THREE.Matrix4().compose(va, q, V(1, 1, 1))); }
    },
    rat(x: number, y: number, z: number, yaw = 0, s = 1) {
      const g = new THREE.SphereGeometry(0.06 * s, 10, 8); g.scale(1.7, 0.85, 1); g.translate(0, 0.05 * s, 0);
      put(b, g, M.rat(), x, y, z, yaw);
      const hd = new THREE.ConeGeometry(0.04 * s, 0.09 * s, 8); hd.rotateZ(-Math.PI / 2); hd.translate(0.13 * s, 0.05 * s, 0);
      put(b, hd, M.rat(), x, y, z, yaw);
      for (const e of [-1, 1]) { const ear = new THREE.SphereGeometry(0.018 * s, 6, 5); ear.translate(0.09 * s, 0.1 * s, e * 0.025 * s); put(b, ear, M.ratTail(), x, y, z, yaw); }
      const tl = new THREE.CylinderGeometry(0.006 * s, 0.01 * s, 0.18 * s, 5); tl.rotateZ(Math.PI / 2 - 0.3); tl.translate(-0.18 * s, 0.03 * s, 0);
      put(b, tl, M.ratTail(), x, y, z, yaw);
    },
    /** cart wheel leaning on a wall */
    wheel(x: number, y: number, z: number, r = 0.4, yaw = 0) {
      const t = new THREE.TorusGeometry(r, 0.03, 6, 20); t.translate(0, r, 0);
      put(b, t, M.woodD(), x, y, z, yaw, 0, 0.12);
      for (let i = 0; i < 6; i++) { const s = new THREE.BoxGeometry(0.025, r * 2, 0.025); s.rotateZ((i / 6) * Math.PI); s.translate(0, r, 0); put(b, s, M.wood(), x, y, z, yaw, 0, 0.12); }
    },
    /** window with frame, glazing bars and a glowing (lit) or dark pane, on a facade facing +z; y = bottom edge */
    window(x: number, y: number, z: number, w = 0.6, h = 0.9, lit = false) {
      put(b, boxG(w + 0.1, h + 0.1, 0.05), M.col("#e8dcc4"), x, y - 0.05, z);
      put(lit ? glow : b, boxG(w, h, 0.02), lit ? GLOW : M.col("#2a3450"), x, y, z + 0.02);
      put(b, boxG(0.03, h, 0.03), M.col("#e8dcc4"), x, y, z + 0.035);
      put(b, boxG(w, 0.03, 0.03), M.col("#e8dcc4"), x, y + h / 2, z + 0.035);
      put(b, boxG(w + 0.16, 0.05, 0.1), M.col("#d8ccb4"), x, y - 0.06, z + 0.04);
    },
    /** paper poster on a wall: chart, diagram, notice, map or a board of pinned notes */
    poster(x: number, y: number, z: number, w = 0.45, h = 0.56, kind: PosterKind = "chart", seed = 1, wall: "back" | "left" | "right" = "back") {
      const yaw = wall === "back" ? 0 : wall === "left" ? Math.PI / 2 : -Math.PI / 2;
      const m = lam(`drPosterM${kind}${seed}`, () => ({ map: posterTex(kind, seed) }));
      put(b, boxG(w, h, 0.008), m, x, y - h / 2, z, yaw + 0.04 * (hash(seed) - 0.5));
    },
    /** floor rug with a border and a diamond */
    rug(x: number, z: number, w = 1.6, d = 1.1, seed = 0, yaw = 0, y = 0.004) {
      const m = lam(`drRugM${seed}`, () => ({ map: rugTex(seed) }));
      put(b, boxG(w, 0.01, d), m, x, y, z, yaw);
    },
    /** wall clock (back wall) */
    clock(x: number, y: number, z: number, r = 0.17) {
      const face = new THREE.CylinderGeometry(r, r, 0.04, 20); face.rotateX(Math.PI / 2);
      put(b, face, M.paper(), x, y, z + 0.02);
      const rim = new THREE.TorusGeometry(r, 0.018, 5, 20);
      put(b, rim, M.iron(), x, y, z + 0.03);
      put(b, boxG(0.012, r * 0.75, 0.01), M.iron(), x, y - 0.01, z + 0.045, 0, 0, 0.6);
      put(b, boxG(0.012, r * 0.55, 0.01), M.iron(), x, y - 0.01, z + 0.045, 0, 0, -1.9);
    },
    /** mug on a table */
    mug(x: number, y: number, z: number, hex = "#c0503a") {
      put(b, cylG(0.04, 0.09, 10), M.col(hex), x, y, z);
      const h = new THREE.TorusGeometry(0.025, 0.008, 4, 8, Math.PI); h.rotateZ(-Math.PI / 2); h.translate(0.04, 0.045, 0);
      put(b, h, M.col(hex), x, y, z);
    },
    /** clipboard lying on a table */
    clipboard(x: number, y: number, z: number, yaw = 0) {
      put(b, boxG(0.24, 0.01, 0.32), M.woodD(), x, y, z, yaw);
      put(b, boxG(0.2, 0.004, 0.26), M.paper(), x, y + 0.01, z + 0.01, yaw);
      put(b, boxG(0.08, 0.02, 0.03), M.iron(), x, y + 0.01, z - 0.14, yaw);
    },
    /** desk lamp with a cone shade and a real warm light */
    deskLamp(x: number, y: number, z: number, power = 1.6, yaw = 0, hex = "#2f6a5a") {
      put(b, cylG(0.07, 0.025, 12), M.col(hex), x, y, z);
      put(b, cylG(0.012, 0.32, 6), M.iron(), x, y + 0.025, z, yaw, 0, 0.25);
      const sx = x - Math.sin(0.25) * 0.32 * Math.cos(yaw), sy = y + 0.33;
      put(b, cylG(0.1, 0.12, 12, 0.035), M.col(hex), sx, sy - 0.06, z, yaw);
      put(glow, new THREE.SphereGeometry(0.035, 10, 8), GLOW, sx, sy - 0.05, z);
      addLamp(root, [sx, sy - 0.1, z], { power, reach: 2.4, bulb: 0, halo: 0.5, color: "#ffc27a" });
    },
    /** drooping cable between two points */
    cable(a: [number, number, number], c: [number, number, number], sag = 0.25, r = 0.012, hex = "#2a2a34") {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(V(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (c[2] - a[2]) * t)); }
      b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, r, 5), M.col(hex));
    },
    /** round stool */
    stool(x: number, y: number, z: number, hex = "#8a5a34") {
      put(b, cylG(0.17, 0.04, 14), M.col(hex), x, y + 0.5, z);
      for (const [dx, dz] of [[0.1, 0.1], [-0.1, 0.1], [0.1, -0.1], [-0.1, -0.1]]) put(b, cylG(0.015, 0.5, 5), M.iron(), x + dx, y, z + dz);
    },
    /** cardboard box stack */
    boxes(x: number, y: number, z: number, n = 3, seed = 1) {
      let yy = y;
      for (let i = 0; i < n; i++) {
        const w = 0.32 + 0.12 * hash(seed + i), h = 0.2 + 0.1 * hash(seed * 3 + i);
        put(b, boxG(w, h, w * 0.8), M.col(i % 2 ? "#b08250" : "#c49a62"), x + 0.04 * (hash(seed * 5 + i) - 0.5), yy, z, 0.4 * (hash(seed * 7 + i) - 0.5));
        put(b, boxG(w * 0.15, 0.002, w * 0.82), M.col("#d9c9a0"), x, yy + h, z);
        yy += h;
      }
    },
  };
  return D;
};
