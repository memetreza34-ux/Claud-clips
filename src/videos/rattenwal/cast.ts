// Shared cast of the rat clip: the catcher (conical hat), the official (white suit, sun helmet), townsfolk, and the
// rats themselves as flat cards in the house style (fat ink outline, white eye, big pink tail: the tail is the hero).
import { bodyFront, shade, type DecoAt, type FrontOpts, type Outfit, type Pen } from "../pigeon/toon";
import { Stage, card } from "../../lib/room";

export const CATCHER: Outfit = { jacket: "#4f6fa8", pants: "#3a3550", boots: "#e2b98c", skin: "#ffffff", hat: "cone", cap: "#ecd28c", buttons: "#4f6fa8" };
export const OFFICIAL: Outfit = { jacket: "#f6f2e6", pants: "#f6f2e6", boots: "#5a3a2a", skin: "#ffffff", hat: "pith", cap: "#f6f2e6", moustache: "#4a3226", tie: "#2a2230", buttons: "#c9a24a", build: "stout" };
export const FRENCH: Outfit = { jacket: "#2f5a9c", pants: "#f6f2e6", boots: "#2b2230", skin: "#ffffff", hat: "pith", cap: "#f1ead2", tie: "#d8503c", buttons: "#f4e6c4" };
export const LADY: Outfit = { jacket: "#e8648e", pants: "#e8648e", dress: "#e8648e", boots: "#2b2230", skin: "#ffffff", hat: "hair", hair: "#c0702a", buttons: "#ffd23c" };
export const TOWN = [
  { jacket: "#e8873a", pants: "#3a3550", boots: "#e2b98c", skin: "#ffffff", hat: "cone", cap: "#e6cc86", buttons: "#e8873a" },
  { jacket: "#5fa85c", pants: "#3a3550", boots: "#e2b98c", skin: "#ffffff", hat: "cone", cap: "#f0d898", buttons: "#5fa85c" },
  { jacket: "#9a5cb8", pants: "#2b2230", boots: "#e2b98c", skin: "#ffffff", hat: "hair", hair: "#2a2230", buttons: "#9a5cb8" },
  { jacket: "#d8503c", pants: "#3a3550", boots: "#e2b98c", skin: "#ffffff", hat: "cone", cap: "#e9cf8a", buttons: "#d8503c" },
] as Outfit[];
export const DOCTOR: Outfit = { jacket: "#2b2a3a", pants: "#2b2a3a", boots: "#1e1a2a", skin: "#ffffff", hat: "fedora", cap: "#2b2a3a", coat: "#f4f1ea", buttons: "#f4e6c4" };

const INK = "#1e1a2a", FUR = "#8e8698", BELLY = "#c9c2d2", PINK = "#f2909e";
export type RatPose = { tail?: boolean; run?: number; dead?: boolean; dir?: 1 | -1; fleas?: boolean; look?: boolean };
/** a rat drawn on a 512 x 256 canvas, facing right (dir -1 mirrors it); run = 0..3 leg phase */
export const drawRat = (o: RatPose) => (p: Pen) => {
  const g = p.g, ph = o.run ?? 0;
  g.save(); if (o.dir === -1) { g.translate(512, 0); g.scale(-1, 1); }
  if (o.dead) { g.translate(256, 128); g.scale(1, -1); g.translate(-256, -128); }
  g.lineJoin = "round"; g.lineCap = "round";
  if (o.tail !== false) {
    // the tail: thick, pink, ringed, curling up behind the rat
    g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.moveTo(196, 160); g.bezierCurveTo(120, 190, 70, 150, 50, 90); g.bezierCurveTo(40, 60, 18, 52, 8, 64); g.stroke();
    g.strokeStyle = PINK; g.lineWidth = 15; g.stroke();
    g.strokeStyle = "rgba(160,60,80,0.55)"; g.lineWidth = 3; for (const t of [0.2, 0.4, 0.6, 0.8]) { const x = 196 - 170 * t, y = 160 - 60 * t * t; g.beginPath(); g.moveTo(x - 5, y - 7); g.lineTo(x + 5, y + 7); g.stroke(); }
  } else {
    // a stub where the tail was, with a small bandage
    g.fillStyle = PINK; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.ellipse(192, 160, 16, 12, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#fffaf0"; g.fillRect(180, 152, 10, 18); g.strokeRect(180, 152, 10, 18);
  }
  // legs (phase swaps front/back)
  const legs = ph % 2 ? [[230, 30], [330, -24]] : [[244, -18], [318, 26]];
  for (const [x, dx] of legs) { g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.moveTo(x, 176); g.lineTo(x + dx * 0.6, 220); g.stroke(); g.strokeStyle = PINK; g.lineWidth = 9; g.stroke(); }
  // body and head
  g.fillStyle = FUR; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.ellipse(280, 150, 100, 62, -0.05, 0, 7); g.fill(); g.stroke();
  g.fillStyle = BELLY; g.beginPath(); g.ellipse(292, 182, 70, 20, 0, 0, Math.PI); g.fill();
  g.fillStyle = FUR; g.beginPath(); g.moveTo(340, 96); g.quadraticCurveTo(430, 96, 478, 146); g.quadraticCurveTo(430, 186, 350, 176); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = PINK; g.beginPath(); g.arc(480, 146, 13, 0, 7); g.fill(); g.stroke();
  for (const [x, y] of [[470, 160], [474, 150]]) { g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 34, y + (y - 155) * 1.5); g.stroke(); }
  // ear
  g.lineWidth = 10; g.fillStyle = PINK; g.beginPath(); g.ellipse(360, 90, 30, 36, -0.3, 0, 7); g.fill(); g.stroke();
  // eye
  if (o.dead) { g.lineWidth = 8; g.beginPath(); g.moveTo(398, 112); g.lineTo(424, 136); g.moveTo(424, 112); g.lineTo(398, 136); g.stroke(); }
  else { g.fillStyle = "#fffaf0"; g.beginPath(); g.ellipse(410, 122, 22, 24, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(o.look ? 404 : 416, 124, 10, 0, 7); g.fill(); }
  if (o.fleas) { g.fillStyle = "#3a2a1a"; for (const [x, y] of [[250, 70], [300, 60], [220, 100], [330, 76], [270, 40]]) { g.beginPath(); g.ellipse(x, y, 7, 5, 0.4, 0, 7); g.fill(); } }
  g.restore();
};
/** put a rat card; w = card width in metres (the body is ~60 % of it) */
export const rat = (out: Stage, x: number, y: number, z: number, w: number, o: RatPose) =>
  card(out, `rat|${o.tail !== false ? 1 : 0}|${(o.run ?? 0) % 2}|${o.dead ? 1 : 0}|${o.dir ?? 1}|${o.fleas ? 1 : 0}|${o.look ? 1 : 0}`, 512, 256, drawRat(o), x, y + w * 0.25, z, w);
/** a cut-off tail lying on its own */
export const drawTail = (p: Pen) => { const g = p.g; g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.moveTo(40, 70); g.bezierCurveTo(140, 20, 260, 120, 470, 60); g.stroke(); g.strokeStyle = PINK; g.lineWidth = 15; g.stroke(); g.fillStyle = "#e0506a"; g.beginPath(); g.arc(40, 70, 10, 0, 7); g.fill(); };
/** pairs of glowing eyes in the dark */
export const drawEyes = (n: number, seed: number) => (p: Pen) => {
  const g = p.g; for (let i = 0; i < n; i++) {
    const r = (k: number) => { const x = Math.sin(seed * 91.7 + i * 37.3 + k * 11.1) * 43758.5; return x - Math.floor(x); };
    const x = 30 + r(1) * 452, y = 30 + r(2) * 196, s = 0.6 + 0.6 * r(3);
    for (const dx of [-9, 9]) { g.fillStyle = "rgba(255,230,90,0.35)"; g.beginPath(); g.arc(x + dx * s, y, 9 * s, 0, 7); g.fill(); g.fillStyle = "#ffe85a"; g.beginPath(); g.arc(x + dx * s, y, 4.5 * s, 0, 7); g.fill(); }
  }
};
export const bubble = (t: string, w = 320, col = "#fffaf0") => (p: Pen) => { const g = p.g; g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.ellipse(w / 2, 80, w / 2 - 12, 66, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(w * 0.3, 130); g.lineTo(w * 0.2, 190); g.lineTo(w * 0.42, 138); g.fill(); g.fillStyle = INK; g.textAlign = "center"; g.font = "900 50px 'Arial Black', Arial, sans-serif"; g.fillText(t, w / 2, 98, w - 60); };
export const coin = (p: Pen) => { const g = p.g; g.fillStyle = "#c98a3a"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); g.strokeStyle = "#8a5a22"; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.stroke(); g.fillStyle = "#8a5a22"; g.textAlign = "center"; g.font = "900 120px 'Arial Black', Arial, sans-serif"; g.fillText("1", 128, 170); };
export const bulb = (p: Pen) => { const g = p.g; const r = g.createRadialGradient(128, 110, 10, 128, 110, 126); r.addColorStop(0, "rgba(255,240,150,0.9)"); r.addColorStop(1, "rgba(255,240,150,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.fillStyle = "#ffe25a"; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(128, 104, 56, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#a8b2c0"; g.fillRect(104, 156, 48, 34); g.strokeRect(104, 156, 48, 34); };
export const stars = (p: Pen) => { const g = p.g; g.fillStyle = "#ffd23c"; g.strokeStyle = INK; g.lineWidth = 6; for (const [x, y, r] of [[60, 60, 34], [190, 40, 26], [140, 120, 20]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } g.closePath(); g.fill(); g.stroke(); } };
/** a plain sign: text on a coloured board with an ink frame */
export const sign = (lines: string[], bg: string, fg = "#fffaf0", cw = 640, ch = 300) => (p: Pen) => {
  const g = p.g; g.fillStyle = INK; g.fillRect(0, 0, cw, ch); g.fillStyle = bg; g.fillRect(12, 12, cw - 24, ch - 24); g.fillStyle = fg; g.textAlign = "center";
  const n = lines.length; lines.forEach((t, i) => { const big = i === 0; g.font = `900 ${big ? Math.round((ch * 0.62) / n) : Math.round((ch * 0.34) / n)}px 'Arial Black', Arial, sans-serif`; g.fillText(t, cw / 2, ch * ((i + 0.72) / n), cw - 50); });
};
/** frame index for a running loop */
export const runPh = (f: number, speed = 3) => Math.floor(f / speed) % 4;
/** deterministic random in [0,1) */
export const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------- figure style: thinner ink, a slightly smaller face, a wide painted shading; small props per role ----------------
export const STYLE = { ow: 0.6, face: 0.9, soft: 0.85 };
type P2 = [number, number];
const inked = (p: Pen, pts: P2[], w: number, col: string, rim: number) => { p.stroke(pts, w + 2 * rim, INK); p.stroke(pts, w, col); };
const sag = (a: P2, b: P2, d: number, n = 10): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + d * 4 * t * (1 - t)] as P2; });
/** breast pocket on the wearer's right (screen left) with a pen or two */
const pocket = (p: Pen, at: DecoAt, col: string, pens: string[]) => {
  const { u, tcx, chin, HH, Ta } = at, x = tcx - 0.45 * Ta, y = chin + 0.3 * HH;
  pens.forEach((pc, i) => inked(p, [[x - 4 * u + i * 6 * u, y + 3 * u], [x - 5 * u + i * 6 * u, y - 9 * u]], 2.6 * u, pc, 0.9 * u));
  p.poly([[x - 10 * u, y], [x + 10 * u, y], [x + 9 * u, y + 12 * u], [x - 9 * u, y + 12 * u]], shade(col, 0.9), 1.4 * u);
  p.stroke([[x - 9.5 * u, y + 3 * u], [x + 9.5 * u, y + 3 * u]], 1.1 * u, shade(col, 0.62));
};
export const DECO: Record<string, (p: Pen, at: DecoAt) => void> = {
  /** the official: pocket with two pens, a gold watch chain from a button into the pocket */
  official: (p, at) => {
    pocket(p, at, "#f6f2e6", ["#2a4a8a", "#b8302a"]);
    const { u, tcx, chin, HH, Ta } = at;
    inked(p, sag([tcx + 1 * u, chin + 0.52 * HH], [tcx - 0.45 * Ta + 8 * u, chin + 0.3 * HH + 10 * u], 7 * u), 1.6 * u, "#d8a83a", 0.5 * u);
  },
  /** the catcher: a stitched patch, a rope belt with a knot */
  catcher: (p, at) => {
    const { u, tcx, chin, HH, Ta, torsoBot } = at, x = tcx + 0.38 * Ta, y = chin + 0.62 * HH;
    p.poly([[x - 8 * u, y - 7 * u], [x + 9 * u, y - 6 * u], [x + 8 * u, y + 8 * u], [x - 9 * u, y + 7 * u]], "#6a5a8a", 1.2 * u);
    for (let i = 0; i < 6; i++) p.stroke([[x - 6 * u + i * 2.6 * u, y - 5.5 * u], [x - 5.6 * u + i * 2.6 * u, y - 3.5 * u]], 0.8 * u, "#e8dcc0");
    const by = torsoBot - 0.28 * HH;
    inked(p, sag([tcx - 0.92 * Ta, by], [tcx + 0.92 * Ta, by], 4 * u), 3.4 * u, "#c8a868", 0.8 * u);
    p.ell(tcx - 0.3 * Ta, by + 3 * u, 3.5 * u, 3 * u, "#c8a868", 0.9 * u);
    inked(p, [[tcx - 0.3 * Ta, by + 5 * u], [tcx - 0.34 * Ta, by + 16 * u]], 2.4 * u, "#c8a868", 0.7 * u);
  },
  /** townsfolk: a knotted neckerchief */
  town: (p, at) => {
    const { u, tcx, chin, HH } = at;
    p.poly([[tcx - 14 * u, chin + 0.02 * HH], [tcx + 14 * u, chin + 0.02 * HH], [tcx + 3 * u, chin + 0.2 * HH], [tcx - 3 * u, chin + 0.2 * HH]], "#e8dcc0", 1.2 * u);
  },
  /** the lady: a pearl necklace and a brooch */
  lady: (p, at) => {
    const { u, tcx, chin, HH } = at;
    for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.15 + 0.7 * (i / 8)); p.dot(tcx + 15 * u * Math.cos(a), chin + 0.02 * HH + 7 * u * Math.sin(a), 2.3 * u, INK); p.dot(tcx + 15 * u * Math.cos(a), chin + 0.02 * HH + 7 * u * Math.sin(a), 1.6 * u, "#f6f0e6"); }
    p.ell(tcx, chin + 0.3 * HH, 4 * u, 4 * u, "#d8a83a", 1 * u);
  },
  /** the French: a pocket square */
  french: (p, at) => {
    const { u, tcx, chin, HH, Ta } = at, x = tcx - 0.45 * Ta, y = chin + 0.3 * HH;
    p.poly([[x - 7 * u, y], [x - 3 * u, y - 6 * u], [x, y - 2 * u], [x + 4 * u, y - 7 * u], [x + 7 * u, y]], "#f6f2e6", 1.1 * u);
  },
};
/** a Puppet / personAt draw callback in the clip's figure style, with the role's props */
export const rsDraw = (o: Outfit, role?: keyof typeof DECO) => (p: Pen, fo: FrontOpts) => bodyFront(p, o, { ...fo, style: STYLE, deco: role ? DECO[role] : undefined });
