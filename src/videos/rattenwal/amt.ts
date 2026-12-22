// The official's office (Bureau d'Hygiène, Hanoi 1902), two flights:
//  amt  "Also hat er eine Idee ... der Schwanz. Die Schwänze kommen eimerweise ... rattenfrei." A bulb on "Idee", the
//       poster slaps on the wall, a queue forms, a man drags in a sack of dead rats (the official holds his nose and
//       shakes his head), one tail on the desk, the stamp, the coin; then buckets of tails pile up, he rubs his hands.
//  ende "Die Prämie wird gestrichen. Doch es ist zu spät." He tears the poster down, a red GESTRICHEN stamp.
// Look (reference rooms): dark and rich, lit by lamps you can see. Late sun through half-closed shutters lays warm
// slats on floor and desk, a green banker's lamp makes the pool on the desk, the corners fall into blue-violet shade.
// Room x -2.6..2.6, back wall z = -2.2; desk x -0.5..1.0, z -0.95..-0.45, top 0.78; the official behind it.
import { beam, Dust } from "../../lib/atmos";
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam, type Kit } from "../pigeon/build";
import { ph } from "./look";
import { ctex } from "../pigeon/paint";
import { NOINK, type InkOptions } from "../pigeon/ink";
import type { Pen } from "../pigeon/toon";
import type { GradeParams } from "../pigeon/grade";
import { RoomWorld, Stage, V3, card, clamp01, contact, floorPool } from "../../lib/room";
import { addLamp } from "../../lib/lamps";
import { flight } from "../../lib/flight";
import { Puppet, S, hit } from "./wpuppet";
import { A, PSHOTS, at, CUT_FRAMES, PLACE_OF } from "./shots";
import { OFFICIAL, TOWN, bubble, bulb, coin, rnd, rsDraw, sign } from "./cast";

export type AmtMode = "amt" | "ende";
const K = {
  idee: at("Idee"), jeder: at("Jeder"), mitjagen: at("mitjagen"), cent: at("Cent"), niemand: at("niemand"), schleppt: at("schleppt"), beweis: at("Beweis"), schwanz: at("Schwanz", 2),
  schwaenze: at("Schwänze"), eimer: at("eimerweise"), reibt: at("reibt"), bald: at("bald", 2), frei: at("rattenfrei"),
  praemie: at("Prämie"), gestrichen: at("gestrichen"), spaet: at("spät"),
};
const TOP = 0.78, OFF: V3 = [0.3, 0, -1.3], POSTER: V3 = [-1.25, 1.65, -2.17], STAMP = K.schwanz + 2;
const WIN = { x0: 1.05, x1: 2.25, y0: 1.0, y1: 2.6 };
const ink = "#1e1a2a";

// lever 2 (TUTORIAL_ANALYSE_2): one camera that flies from beat to beat inside the office, eye low (desk height),
// close, the desk or the buckets in front; no hard cut until the place changes
export const amtFlight = flight([
  { f: A.amt - 14, dur: 0, pos: [1.35, 1.08, 1.35], look: [0.3, 1.18, -1.3], toPos: [1.22, 1.06, 1.1], fov: 46, blur: 6 },
  { f: K.jeder - 6, dur: 12, pos: [0.65, 1.0, 2.45], look: [-0.8, 1.15, -1.1], toPos: [0.55, 1.0, 2.25], fov: 50, blur: 5 },
  { f: K.cent - 6, dur: 12, pos: [0.15, 0.95, 1.95], look: [-0.6, 1.1, -1.0], toPos: [0.1, 0.95, 1.75], fov: 48, blur: 5 },
  { f: K.niemand - 6, dur: 12, pos: [1.05, 1.08, 0.95], look: [0.2, 1.12, -1.1], toPos: [0.98, 1.08, 0.8], fov: 46, blur: 6 },
  { f: K.beweis - 6, dur: 10, pos: [0.95, 1.02, 0.55], look: [0.1, 0.95, -0.9], toPos: [0.9, 1.02, 0.45], fov: 46, blur: 6 },
  { f: K.schwaenze - 6, dur: 12, pos: [-0.6, 0.55, 1.95], look: [0.3, 0.78, -0.8], toPos: [-0.7, 0.58, 2.15], fov: 50, blur: 5 },
  { f: K.reibt - 6, dur: 12, pos: [1.05, 1.12, 0.7], look: [0.3, 1.32, -1.3], toPos: [0.95, 1.12, 0.55], fov: 44, blur: 6 },
], A.strasse + 14, [{ f: STAMP, k: 0.5 }]);
export const endeFlight = flight([
  { f: A.ende - 14, dur: 0, pos: [0.5, 1.45, 1.7], look: [-1.15, 1.5, -2.0], toPos: [0.35, 1.45, 1.45], fov: 46, blur: 5 },
  { f: K.gestrichen - 6, dur: 10, pos: [-1.0, 1.62, 0.2], look: [POSTER[0], POSTER[1], POSTER[2]], toPos: [-1.05, 1.62, 0.0], fov: 42, blur: 3 },
  { f: K.spaet - 10, dur: 12, pos: [-0.3, 1.5, 0.9], look: [-0.7, 1.42, -1.4], toPos: [-0.32, 1.5, 0.75], fov: 42, blur: 4 },
], A.pest + 14, [{ f: K.gestrichen + 2, k: 0.6 }], CUT_FRAMES);

// ---------------- textures ----------------
const wallpaper = () => ctex("amPaper", 512, 512, (g, r) => {
  g.fillStyle = "#3c524e"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const cx = x * 128 + (y % 2) * 64 + 32, cy = y * 128 + 64;
    g.fillStyle = "rgba(196,170,120,0.16)"; g.beginPath(); g.moveTo(cx, cy - 40); g.quadraticCurveTo(cx + 26, cy, cx, cy + 40); g.quadraticCurveTo(cx - 26, cy, cx, cy - 40); g.fill();
    g.fillStyle = "rgba(196,170,120,0.11)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 20, cy - 6, 10, 18, s * 0.6, 0, 7); g.fill(); }
    
  }
  g.strokeStyle = "rgba(10,40,40,0.35)"; g.lineWidth = 3; for (let x = 0; x < 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "0,20,20" : "255,230,190"},${0.03 + r() * 0.05})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 9, 2 + r() * 9); }
});
const panelWood = () => ctex("amPanel", 512, 256, (g, r) => {
  g.fillStyle = "#4e2c1c"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 2; i++) { const x = 18 + i * 256; g.fillStyle = "#62381f"; g.fillRect(x, 26, 220, 190); g.fillStyle = "rgba(255,200,140,0.18)"; g.fillRect(x, 26, 220, 6); g.fillRect(x, 26, 6, 190); g.fillStyle = "rgba(0,0,0,0.32)"; g.fillRect(x, 210, 220, 6); g.fillRect(x + 214, 26, 6, 190);
    for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(40,18,8,${0.15 + r() * 0.2})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const y = 40 + r() * 160; g.moveTo(x + 10, y); g.bezierCurveTo(x + 80, y + r() * 14 - 7, x + 150, y + r() * 14 - 7, x + 210, y); g.stroke(); } }
});
const planks = () => ctex("amPlanks", 1024, 1024, (g, r) => {
  for (let i = 0; i < 8; i++) { const tone = 0.85 + r() * 0.3; g.fillStyle = `rgb(${Math.round(150 * tone)},${Math.round(92 * tone)},${Math.round(52 * tone)})`; g.fillRect(i * 128, 0, 128, 1024);
    for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(70,36,16,${0.12 + r() * 0.18})`; g.lineWidth = 1 + r() * 3; const x = i * 128 + 8 + r() * 112; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 12 - 6, 340, x + r() * 12 - 6, 680, x, 1024); g.stroke(); }
    const cut = r() * 1024; g.fillStyle = "#2e1a10"; g.fillRect(i * 128, cut, 128, 5); g.fillRect(i * 128, 0, 5, 1024);
    g.fillStyle = "rgba(255,220,170,0.1)"; g.fillRect(i * 128 + 6, 0, 10, 1024); }
});
const rugTex = () => ctex("amRug", 1024, 768, (g) => {
  g.fillStyle = "#5e2a26"; g.fillRect(0, 0, 1024, 768); g.strokeStyle = "#9a7a4a"; g.lineWidth = 18; g.strokeRect(40, 40, 944, 688); g.strokeStyle = "#2e3440"; g.lineWidth = 30; g.strokeRect(80, 80, 864, 608);
  g.fillStyle = "#9a7a4a"; for (let i = 0; i < 22; i++) { g.beginPath(); const x = 60 + i * 43; g.moveTo(x, 60); g.lineTo(x + 12, 72); g.lineTo(x, 84); g.lineTo(x - 12, 72); g.fill(); g.beginPath(); g.moveTo(x, 684); g.lineTo(x + 12, 696); g.lineTo(x, 708); g.lineTo(x - 12, 696); g.fill(); }
  g.fillStyle = "#2e3440"; g.beginPath(); g.ellipse(512, 384, 220, 150, 0, 0, 7); g.fill(); g.fillStyle = "#9a7a4a"; g.beginPath(); g.ellipse(512, 384, 150, 96, 0, 0, 7); g.fill(); g.fillStyle = "#5e2a26"; g.beginPath(); g.ellipse(512, 384, 80, 50, 0, 0, 7); g.fill();
  for (const [x, y] of [[230, 220], [794, 220], [230, 548], [794, 548]]) { g.fillStyle = "#9a7a4a"; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283, R = k % 2 ? 26 : 54; g.lineTo(x + R * Math.cos(a), y + R * Math.sin(a)); } g.fill(); }
});
const leather = () => ctex("amLeather", 512, 256, (g, r) => { g.fillStyle = "#2e4a38"; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,220"},0.05)`; g.fillRect(r() * 512, r() * 256, 3, 3); } g.strokeStyle = "#c9a24a"; g.lineWidth = 4; g.strokeRect(14, 14, 484, 228); });
const mapTex = () => ctex("amMap", 768, 540, (g, r) => {
  g.fillStyle = "#e9d6a6"; g.fillRect(0, 0, 768, 540); g.fillStyle = "rgba(140,90,40,0.18)"; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(r() * 768, r() * 540, 20 + r() * 50, 0, 7); g.fill(); }
  g.strokeStyle = "#5a8aa8"; g.lineWidth = 46; g.beginPath(); g.moveTo(560, -20); g.bezierCurveTo(640, 160, 520, 330, 700, 560); g.stroke();
  g.fillStyle = "#6a9ab8"; g.beginPath(); g.ellipse(300, 240, 54, 34, 0.3, 0, 7); g.fill();
  g.strokeStyle = "#8a5a32"; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(60 + i * 52, 90); g.lineTo(40 + i * 56, 480); g.stroke(); g.beginPath(); g.moveTo(40, 100 + i * 42); g.lineTo(520, 120 + i * 40); g.stroke(); }
  g.fillStyle = "#c9503c"; g.fillRect(380, 300, 90, 60); g.strokeStyle = ink; g.lineWidth = 3; g.strokeRect(380, 300, 90, 60);
  g.fillStyle = "#3a2418"; g.font = "bold 44px Georgia, serif"; g.textAlign = "center"; g.fillText("PLAN DE HANOÏ", 300, 60); g.font = "italic 24px Georgia, serif"; g.fillText("Quartier français · 1902", 300, 520);
});
const ledger = () => ctex("amLedger", 512, 360, (g, r) => {
  g.fillStyle = "#f4ead2"; g.fillRect(0, 0, 512, 360); g.fillStyle = "#c9b48a"; g.fillRect(252, 0, 8, 360);
  for (let y = 40; y < 340; y += 22) { g.strokeStyle = "rgba(60,90,140,0.35)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(16, y); g.lineTo(496, y); g.stroke(); }
  g.strokeStyle = "rgba(180,40,40,0.5)"; for (const x of [70, 200, 330, 450]) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 350); g.stroke(); }
  g.fillStyle = "#2a2440"; g.font = "18px Georgia, serif"; for (let y = 58; y < 340; y += 22) { g.fillText(String(Math.floor(r() * 900 + 100)), 90, y); g.fillText(String(Math.floor(r() * 90 + 10)), 210, y); g.fillText(String(Math.floor(r() * 900 + 100)), 350, y); g.fillText("✓", 460, y); }
});
const viewTex = () => ctex("amView", 1024, 1024, (g) => {
  const s = g.createLinearGradient(0, 0, 0, 1024); s.addColorStop(0, "#f2a35a"); s.addColorStop(0.55, "#ffd79a"); s.addColorStop(1, "#ffefc8"); g.fillStyle = s; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = "#5a3a4a"; for (const [x, w, h] of [[0, 260, 420], [240, 220, 520], [470, 300, 380], [760, 280, 470]]) { g.fillRect(x, 1024 - h, w, h); g.beginPath(); g.moveTo(x - 20, 1024 - h); g.lineTo(x + w / 2, 1024 - h - 90); g.lineTo(x + w + 20, 1024 - h); g.fill(); }
  g.strokeStyle = "#3a2838"; g.lineWidth = 16; g.beginPath(); g.moveTo(700, 1024); g.quadraticCurveTo(690, 500, 740, 300); g.stroke(); g.fillStyle = "#3a2838"; for (let i = 0; i < 7; i++) { const a = -2.8 + i * 0.6; g.beginPath(); g.ellipse(740 + 120 * Math.cos(a), 300 + 50 * Math.sin(a) + 20, 130, 26, a, 0, 7); g.fill(); }
});
const slats = () => ctex("amSlats", 512, 512, (g) => { for (let i = 0; i < 7; i++) { const y = 30 + i * 66, gr = g.createLinearGradient(0, y, 0, y + 38); gr.addColorStop(0, "rgba(255,190,110,0)"); gr.addColorStop(0.5, "rgba(255,196,120,1)"); gr.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = gr; g.fillRect(0, y, 512, 38); } const m = g.createLinearGradient(0, 0, 512, 0); m.addColorStop(0, "rgba(0,0,0,1)"); m.addColorStop(0.15, "rgba(0,0,0,0)"); m.addColorStop(0.85, "rgba(0,0,0,0)"); m.addColorStop(1, "rgba(0,0,0,1)"); g.globalCompositeOperation = "destination-out"; g.fillStyle = m; g.fillRect(0, 0, 512, 512); });
const plate = () => ctex("amPlate", 512, 128, (g) => { g.fillStyle = "#c9a24a"; g.fillRect(0, 0, 512, 128); g.strokeStyle = "#6a4a1a"; g.lineWidth = 8; g.strokeRect(8, 8, 496, 112); g.fillStyle = "#2a1a0a"; g.font = "bold 44px Georgia, serif"; g.textAlign = "center"; g.fillText("HYGIÈNE PUBLIQUE", 256, 80, 470); });
const drawers = () => ctex("amDrawers", 256, 512, (g) => { g.fillStyle = "#5a321e"; g.fillRect(0, 0, 256, 512); for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) { const X = 8 + x * 82, Y = 8 + y * 83; g.fillStyle = "#6e4026"; g.fillRect(X, Y, 76, 77); g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(X, Y + 71, 76, 6); g.fillStyle = "#d8b060"; g.fillRect(X + 22, Y + 20, 32, 18); g.fillStyle = "#f4ead2"; g.fillRect(X + 25, Y + 23, 26, 12); g.fillStyle = "#c9a24a"; g.beginPath(); g.arc(X + 38, Y + 54, 7, 0, 7); g.fill(); } });
const burlap = () => ctex("amBurlap", 512, 512, (g, r) => { g.fillStyle = "#9c7a4c"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "70,48,24" : "200,170,120"},${0.05 + r() * 0.07})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 3 + r() * 6); } for (let i = 0; i < 5; i++) { g.strokeStyle = "rgba(60,40,20,0.25)"; g.lineWidth = 3; g.beginPath(); g.moveTo(r() * 512, 0); g.quadraticCurveTo(r() * 512, 256, r() * 512, 512); g.stroke(); } g.fillStyle = "#6a3a26"; g.font = "bold 70px Georgia, serif"; g.textAlign = "center"; g.fillText("RIZ", 256, 300); });
const poster = (p: Pen) => sign(["1 CENT", "PRO RATTE", "JEDER DARF JAGEN!"], "#e6d8b8", "#8e2a22", 480, 640)(p);
const posterT = () => ctex("amPosterT", 480, 640, (g) => poster({ g } as Pen));
const tearT = (half: number) => ctex(`amTear${half}`, 480, 640, (g) => { g.save(); g.beginPath(); if (half < 0) { g.moveTo(0, 0); g.lineTo(250, 0); g.lineTo(220, 200); g.lineTo(260, 400); g.lineTo(230, 640); g.lineTo(0, 640); } else { g.moveTo(250, 0); g.lineTo(480, 0); g.lineTo(480, 640); g.lineTo(230, 640); g.lineTo(260, 400); g.lineTo(220, 200); } g.closePath(); g.clip(); poster({ g } as Pen); g.restore(); });
const stamp = (t: string) => (p: Pen) => { const g = p.g; g.save(); g.translate(256, 128); g.rotate(-0.25); g.strokeStyle = "#e8322c"; g.lineWidth = 16; g.strokeRect(-230, -70, 460, 140); g.fillStyle = "#e8322c"; g.textAlign = "center"; g.font = "900 84px 'Arial Black', Arial"; g.fillText(t, 0, 30, 430); g.restore(); };
const stink = (p: Pen) => { const g = p.g; g.strokeStyle = "#8ac04a"; g.lineWidth = 10; g.lineCap = "round"; for (let i = 0; i < 3; i++) { g.beginPath(); for (let y = 0; y <= 200; y += 10) g.lineTo(60 + i * 60 + 14 * Math.sin(y / 20 + i), 230 - y); g.stroke(); } };

/** a pink rat tail as a thin tube along a lazy curve, from the origin */
const tailGeo = (len: number, seed: number, up = 1, r = 0.008) => {
  const pts: THREE.Vector3[] = []; const a = rnd(seed, 1) * 6.283, bend = 0.5 + rnd(seed, 2);
  for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(new THREE.Vector3(Math.cos(a) * len * t * 0.55 + 0.05 * Math.sin(t * 4 + seed) * bend, up * len * (t - 0.6 * t * t) + 0.02 * t, Math.sin(a) * len * t * 0.55)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, r, 6);
};

export class AmtWorld extends RoomWorld {
  // measured against the reference (38 frames): their rooms are soft and filmic: lifted blacks (p2 0.08), gentle
  // contrast (std 0.21), muted colour (sat 0.47). Ours were hard and loud (0.04 / 0.28 / 0.64).
  grade: GradeParams = { ky: [0.075, 0.14, 0.285, 0.535, 0.79, 0.925, 0.975], sat: [0.74, 0.8, 0.82], tintS: [0.012, -0.004], tintM: [0.004, 0.006], tintH: [-0.016, 0.004], vig: [0.32, 0.4] };
  ink: InkOptions = { widthNear: 2.8, widthFar: 2.0, creaseScale: 0.55, strength: 0.88, concaveGain: 0.35 };
  bloom = 0.22;
  poolLook = { strength: 0.36, radius: 0.6, shade: [0.5, 0.52, 0.86] as V3, warm: [1.08, 0.98, 0.9] as V3 };
  private off: Puppet; private q: Puppet[] = []; private dragger: Puppet;
  private fan = new THREE.Group(); private buckets: THREE.Group[] = []; private sack = new THREE.Group(); private tail = new THREE.Group(); private coinM: THREE.Mesh;
  private poster: THREE.Mesh; private tearL: THREE.Mesh; private tearR: THREE.Mesh; private flagM: THREE.Mesh;
  private motes: Dust;
  constructor(private mode: AmtMode, kit: Kit) {
    super((_id, f) => (mode === "amt" ? amtFlight : endeFlight).cam(f), PSHOTS);
    // lever 1: a low evening sun from front-right through a (unseen) blind: warm on the sun side, slat shadows across
    // the official and the desk, cards darken hard in shadow
    const SUN: V3 = [0.75, 0.5, 0.55];
    this.fixSun(PSHOTS.filter((sh) => PLACE_OF[sh.id - 1] === (mode === "amt" ? 4 : 7)).map((sh) => sh.id), SUN);
    this.charLook = { shade: 0.52, grad: 1.6, body: 1.8, side: [0.62, 0.66, 0.95] };
    {
      const bl = new THREE.Group(), inv = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
      for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.07, 0.02), inv); m.position.y = (i - 4) * 0.16; m.castShadow = true; bl.add(m); }
      const at = new THREE.Vector3(OFF[0], 1.2, OFF[2]).addScaledVector(new THREE.Vector3(...SUN).normalize(), 1.6);
      bl.position.copy(at); bl.lookAt(OFF[0], 1.2, OFF[2]); this.root.add(bl);
    }
    // whale look: room light presets instead of ownLight
    const b = new Batch(), n = new Batch(), R = this.root, c = (k: string, hex: string) => lam("am" + k, () => ({ color: hex }));
    const bx = (m: THREE.Material, lo: V3, hi: V3, to = b) => to.add(boxGeo(V(...lo), V(...hi), 0, true), m);
    const cyl = (m: THREE.Material, x: number, y: number, z: number, r: number, h: number, r2 = r, to = b, seg = 22) => to.add(new THREE.CylinderGeometry(r2, r, h, seg).translate(x, y + h / 2, z), m);
    const M = { paper: lam("amPaperM", () => ({ map: wallpaper() })), panel: lam("amPanelM", () => ({ map: panelWood() })), planks: lam("amPlanksM", () => ({ map: planks() })), rug: lam("amRugM", () => ({ map: rugTex() })),
      leather: lam("amLeatherM", () => ({ map: leather() })), wood: c("Wood", "#5a2f1a"), woodM: c("WoodM", "#7a4426"), woodL: c("WoodL", "#6e4228"), brass: c("Brass", "#d0a048"), cream: c("Cream", "#efe2c0"), manila: c("Manila", "#d9b878"),
      green: c("Green", "#3e6a4a"), greenD: c("GreenD", "#2a4a36"), red: c("Red", "#6e2a26"), redL: c("RedL", "#c24a3a"), dark: c("Dark", "#2a2230"), white: c("White", "#f6efe0"), ceil: c("Ceil", "#d9c8a4"), metal: c("Metal", "#8e9aa6"), pink: c("Pink", "#f2909e"),
      blue: c("Blue", "#2f5a9c"), leaf: c("Leaf", "#3f8a48"), leafD: c("LeafD", "#2c6a38"), terra: c("Terra", "#b8603e"), black: c("Black", "#1e1a24") };
    // ---- shell: plank floor, panelled lower wall, damask wallpaper, a window with shutters on the back wall
    n.add(quad(V(-2.6, 0, 3), V(2.6, 0, 3), V(2.6, 0, -2.2), V(-2.6, 0, -2.2), 3, 3), M.planks);
    const wallZ = (x0: number, x1: number, y0: number, y1: number, m: THREE.Material) => n.add(quad(V(x0, y0, -2.2), V(x1, y0, -2.2), V(x1, y1, -2.2), V(x0, y1, -2.2), x1 / 1.1, y1 / 1.1, x0 / 1.1, y0 / 1.1), m);
    wallZ(-2.6, 2.6, 0, 1.0, M.panel); wallZ(-2.6, WIN.x0, 1.0, 3.4, M.paper); wallZ(WIN.x1, 2.6, 1.0, 3.4, M.paper); wallZ(WIN.x0, WIN.x1, WIN.y1, 3.4, M.paper);
    n.add(quad(V(-2.6, 0, 3), V(-2.6, 0, -2.2), V(-2.6, 1.0, -2.2), V(-2.6, 1.0, 3), 5, 1), M.panel); n.add(quad(V(-2.6, 1.0, 3), V(-2.6, 1.0, -2.2), V(-2.6, 3.4, -2.2), V(-2.6, 3.4, 3), 5, 2.2), M.paper);
    n.add(quad(V(2.6, 0, -2.2), V(2.6, 0, 3), V(2.6, 1.0, 3), V(2.6, 1.0, -2.2), 5, 1), M.panel); n.add(quad(V(2.6, 1.0, -2.2), V(2.6, 1.0, 3), V(2.6, 3.4, 3), V(2.6, 3.4, -2.2), 5, 2.2), M.paper);
    n.add(quad(V(-2.6, 3.4, 3), V(-2.6, 3.4, -2.2), V(2.6, 3.4, -2.2), V(2.6, 3.4, 3), 3, 3), M.ceil);
    bx(M.woodM, [-2.6, 0.98, -2.2], [2.6, 1.05, -2.15]); bx(M.wood, [-2.6, 0, -2.2], [2.6, 0.12, -2.16]); bx(M.woodM, [-2.6, 3.28, -2.2], [2.6, 3.4, -2.12]);
    bx(M.woodM, [-2.6, 0.98, -2.2], [-2.55, 1.05, 3]); bx(M.woodM, [2.55, 0.98, -2.2], [2.6, 1.05, 3]);
    // window: the warm evening outside, a frame, two half-closed louvred shutters
    const vw = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: viewTex(), color: new THREE.Color(1.25, 1.15, 1.0) })); vw.position.set((WIN.x0 + WIN.x1) / 2, 1.9, -2.9); vw.layers.set(NOINK); R.add(vw);
    for (const [lo, hi] of [[[WIN.x0 - 0.08, WIN.y0 - 0.1, -2.24], [WIN.x1 + 0.08, WIN.y0, -2.02]], [[WIN.x0 - 0.08, WIN.y1, -2.24], [WIN.x1 + 0.08, WIN.y1 + 0.08, -2.12]], [[WIN.x0 - 0.08, WIN.y0, -2.24], [WIN.x0, WIN.y1, -2.12]], [[WIN.x1, WIN.y0, -2.24], [WIN.x1 + 0.08, WIN.y1, -2.12]], [[(WIN.x0 + WIN.x1) / 2 - 0.025, WIN.y0, -2.26], [(WIN.x0 + WIN.x1) / 2 + 0.025, WIN.y1, -2.22]]] as [V3, V3][]) bx(M.white, lo, hi);
    for (const s of [-1, 1]) { const G = new THREE.Group(), sb = new Batch(), w = (WIN.x1 - WIN.x0) / 2; sb.add(boxGeo(V(0, 0, -0.02), V(s * w, 0.05, 0.02)), M.green); sb.add(boxGeo(V(0, WIN.y1 - WIN.y0 - 0.05, -0.02), V(s * w, WIN.y1 - WIN.y0, 0.02)), M.green); sb.add(boxGeo(V(0, 0, -0.02), V(s * 0.05, WIN.y1 - WIN.y0, 0.02)), M.green); sb.add(boxGeo(V(s * (w - 0.05), 0, -0.02), V(s * w, WIN.y1 - WIN.y0, 0.02)), M.green);
      for (let y = 0.1; y < WIN.y1 - WIN.y0 - 0.06; y += 0.075) sb.add(boxGeo(V(s * 0.05, y, -0.012), V(s * (w - 0.05), y + 0.045, 0.012)), M.greenD);
      sb.build(G); G.position.set(s < 0 ? WIN.x0 : WIN.x1, WIN.y0, -2.18); G.rotation.y = s * 1.15; R.add(G); }
    // polish: a real beam of evening sun from the window to the floor, slat beams inside it, dust in the light,
    // warm dusty haze in the depth and rays from the window opening
    beam(R, [(WIN.x0 + WIN.x1) / 2, 1.85, -2.14], [1.55, 0.0, 0.35], 0.6, 0.95, [1.0, 0.72, 0.42], 1.4, { square: true, stripes: 7, seed: 1 });
    for (let i = 0; i < 3; i++) beam(R, [WIN.x0 + 0.3 + i * 0.32, 1.4 + i * 0.35, -2.14], [1.3 + i * 0.25, 0.0, 0.3 + i * 0.1], 0.07, 0.14, [1.0, 0.78, 0.5], 0.8, { seed: i * 3 });
    this.motes = new Dust(R, [0, 0, 0], [0, 0, 0], 0, [1, 1, 1], 0, 0);
    this.atmos = { haze: [0.32, 0.22, 0.17], near: 2.2, far: 9, max: 0.22, grain: 0.03 };
    // sun shafts through the window and the slatted light they lay on the floor and the desk
    for (const [x, w, o] of [[1.35, 0.32, 0.035], [1.8, 0.4, 0.03], [1.6, 0.9, 0.015]] as const) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.8), new THREE.MeshBasicMaterial({ color: "#ffc88a", transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.set(x - 0.45, 1.25, -1.2); m.rotation.set(-1.0, 0.35, 0.2, "YXZ"); m.layers.set(NOINK); m.renderOrder = 3; R.add(m); }
    const decal = (w: number, h: number, p: V3, rx: number, rz: number, o: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: slats(), color: new THREE.Color(o, o * 0.82, o * 0.6), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(...p); m.rotation.set(rx, 0, rz); m.layers.set(NOINK); m.renderOrder = 2; R.add(m); };
    decal(1.7, 1.4, [1.0, 0.008, -0.6], -Math.PI / 2, 0.5, 0.3); decal(0.5, 0.36, [0.72, TOP + 0.012, -0.74], -Math.PI / 2, 0.5, 0.16);
    // ---- rug and the desk (dark wood, green leather top, two pedestals with brass knobs, a front panel)
    n.add(quad(V(-1.3, 0.004, 0.7), V(1.9, 0.004, 0.7), V(1.9, 0.004, -1.95), V(-1.3, 0.004, -1.95)), M.rug);
    bx(M.wood, [-0.56, TOP - 0.05, -1.0], [1.06, TOP, -0.4]); n.add(quad(V(-0.48, TOP + 0.002, -0.46), V(0.98, TOP + 0.002, -0.46), V(0.98, TOP + 0.002, -0.94), V(-0.48, TOP + 0.002, -0.94)), M.leather);
    bx(M.woodM, [-0.5, 0, -0.96], [-0.08, TOP - 0.05, -0.44]); bx(M.woodM, [0.58, 0, -0.96], [1.0, TOP - 0.05, -0.44]); bx(M.wood, [-0.08, 0.3, -0.5], [0.58, TOP - 0.05, -0.44]);
    for (const x0 of [-0.5, 0.58]) for (let i = 0; i < 3; i++) { const y = 0.06 + i * 0.22; bx(M.woodL, [x0 + 0.03, y, -0.445], [x0 + 0.39, y + 0.19, -0.425]); b.add(new THREE.SphereGeometry(0.018, 10, 8).translate(x0 + 0.21, y + 0.1, -0.415), M.brass); }
    const np = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.03), [M.wood, M.wood, M.wood, M.wood, lam("amPlateM", () => ({ map: plate() })), M.wood]); np.position.set(-0.28, TOP + 0.05, -0.47); np.rotation.x = -0.35; np.castShadow = true; R.add(np);
    // banker's lamp: brass foot and stem, green glass shade, a glowing bulb underneath
    cyl(M.brass, 0.86, TOP, -0.82, 0.08, 0.025, 0.07); cyl(M.brass, 0.86, TOP + 0.02, -0.82, 0.012, 0.26); bx(M.brass, [0.73, TOP + 0.27, -0.83], [0.99, TOP + 0.285, -0.81]);
    b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.3, 24, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).translate(0.86, TOP + 0.31, -0.79), lam("amShade", () => ({ color: "#2a6a44", side: THREE.DoubleSide, emissive: "#06180e" })));
    const bulbM = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 12).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.1, 1.3) })); bulbM.position.set(0.86, TOP + 0.27, -0.79); bulbM.layers.set(NOINK); R.add(bulbM);
    addLamp(R, [0.86, TOP + 0.2, -0.74], { power: 1.5, reach: 2.4, bulb: 0, halo: 0.35, color: "#ffd08a" });
    // ledger, inkwell and pen, file stack, stamp rack, bell
    const lg = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.31), lam("amLedgerM", () => ({ map: ledger() }))); lg.rotation.set(-Math.PI / 2, 0, 0.12); lg.position.set(-0.2, TOP + 0.014, -0.72); R.add(lg); bx(M.red, [-0.43, TOP, -0.89], [0.03, TOP + 0.012, -0.55]);
    cyl(M.black, 0.42, TOP, -0.86, 0.035, 0.05, 0.03); cyl(M.brass, 0.42, TOP + 0.05, -0.86, 0.018, 0.012); b.add(new THREE.ConeGeometry(0.008, 0.24, 6).rotateZ(-0.5).translate(0.46, TOP + 0.14, -0.86), M.white);
    for (let i = 0; i < 6; i++) bx(i % 2 ? M.manila : M.cream, [0.66 + 0.01 * (i % 3), TOP + i * 0.035, -0.62 - 0.01 * (i % 2)], [0.98 - 0.01 * (i % 2), TOP + i * 0.035 + 0.032, -0.48]); bx(M.red, [0.8, TOP, -0.63], [0.81, TOP + 0.215, -0.47]);
    bx(M.wood, [0.36, TOP, -0.66], [0.56, TOP + 0.03, -0.58]); for (let i = 0; i < 3; i++) { cyl(M.dark, 0.39 + i * 0.07, TOP + 0.03, -0.62, 0.012, 0.07); b.add(new THREE.SphereGeometry(0.02, 10, 8).translate(0.39 + i * 0.07, TOP + 0.11, -0.62), [M.red, M.woodL, M.black][i]); }
    b.add(new THREE.SphereGeometry(0.045, 16, 10, 0, 6.283, 0, Math.PI / 2).translate(-0.4, TOP, -0.52), M.brass); cyl(M.brass, -0.4, TOP + 0.04, -0.52, 0.008, 0.02);
    // the official's high-backed leather chair
    bx(M.red, [0.02, 0.45, -1.78], [0.58, 0.55, -1.36]); bx(M.red, [0.0, 0.5, -1.82], [0.6, 1.62, -1.72]); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) b.add(new THREE.SphereGeometry(0.012, 8, 6).translate(0.12 + i * 0.18, 0.75 + k * 0.22, -1.715), M.brass);
    for (const [x, z] of [[0.05, -1.78], [0.52, -1.78], [0.05, -1.4], [0.52, -1.4]]) bx(M.wood, [x, 0, z], [x + 0.04, 0.45, z + 0.04]);
    // wall: the plan of Hanoi above him, a clock, a framed certificate, the poster spot, the flag
    const pl = (t: THREE.Texture, w: number, h: number, p: V3, key: string) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam(key, () => ({ map: t }))); m.position.set(...p); R.add(m); return m; };
    bx(M.brass, [-0.24, 1.98, -2.19], [0.84, 2.74, -2.15]); pl(mapTex(), 1.0, 0.7, [0.3, 2.36, -2.145], "amMapM");
    ph(b, kit, "wall_clock", -0.62, 2.45, -2.17, { h: 0.36 });
    bx(M.brass, [-2.08, 1.9, -2.19], [-1.66, 2.36, -2.16]); bx(M.cream, [-2.05, 1.93, -2.16], [-1.69, 2.33, -2.155]);
    cyl(M.brass, 2.42, 0, -1.9, 0.02, 2.4); this.flagM = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.34, 8, 1), lam("amFlagM", () => ({ map: ctex("amFlagT", 300, 200, (g) => { for (const [i, col] of ["#2a4a9c", "#f6f2e6", "#c8302c"].entries()) { g.fillStyle = col; g.fillRect(i * 100, 0, 100, 200); } }), side: THREE.DoubleSide }))); this.flagM.position.set(2.17, 2.2, -1.9); R.add(this.flagM);
    // filing cabinet with many small labelled drawers, boxes and a jar on top
    const fc = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.5, 0.4), [M.wood, M.wood, M.woodM, M.wood, lam("amDrawersM", () => ({ map: drawers() })), M.wood]); fc.position.set(-2.22, 0.75, -1.98); fc.castShadow = true; R.add(fc);
    bx(M.manila, [-2.48, 1.5, -2.12], [-2.1, 1.62, -1.86]); bx(M.cream, [-2.45, 1.62, -2.1], [-2.15, 1.72, -1.88]); cyl(M.green, -2.0, 1.5, -2.0, 0.06, 0.16, 0.05);
    // bench for the queue, a potted palm in the corner, a coat stand with a sun helmet and an umbrella
    bx(M.woodM, [-2.55, 0.4, -1.5], [-2.1, 0.45, 1.2]); for (const z of [-1.45, -0.2, 1.1]) bx(M.wood, [-2.5, 0, z], [-2.15, 0.4, z + 0.06]); bx(M.woodM, [-2.58, 0.45, -1.5], [-2.53, 0.95, 1.2]);
    ph(b, kit, "potted_plant_02", 2.15, 0, -1.25, { h: 1.35 }, 0.6);
    cyl(M.wood, 2.25, 0, 0.9, 0.012, 1.8); cyl(M.wood, 2.25, 0, 0.9, 0.18, 0.03, 0.18); for (let i = 0; i < 4; i++) b.add(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6).rotateZ(1.0).rotateY(i * 1.57).translate(2.25, 1.75, 0.9), M.wood);
    b.add(new THREE.SphereGeometry(0.15, 18, 10, 0, 6.283, 0, Math.PI / 2).scale(1, 0.85, 1.15).translate(2.33, 1.66, 0.9), M.white); b.add(new THREE.TorusGeometry(0.16, 0.025, 6, 20).rotateX(Math.PI / 2).scale(1, 1, 1.15).translate(2.33, 1.66, 0.9), M.white);
    b.add(new THREE.CylinderGeometry(0.01, 0.01, 0.9, 6).rotateZ(0.18).translate(2.08, 0.45, 1.0), M.black); b.add(new THREE.ConeGeometry(0.07, 0.5, 8).rotateZ(0.18).translate(2.06, 0.5, 1.0), M.black);
    // real furniture and small things (CC0 scans): a lacquered cabinet with a mantel clock and vases, a console with a tea set,
    // a stool by the bench, stationery and notepads on the desk, a basket of papers
    const cab = ph(b, kit, "chinese_cabinet", 2.36, 0, -0.15, { h: 1.75 }, -Math.PI / 2);
    if (cab) { ph(b, kit, "mantel_clock_01", 2.36, cab.max.y, -0.35, { h: 0.3 }, -Math.PI / 2); ph(b, kit, "ceramic_vase_02", 2.36, cab.max.y, 0.12, { h: 0.34 }); }
    const con = ph(b, kit, "chinese_console_table", -1.15, 0, -2.0, { h: 0.85 });
    if (con) { ph(b, kit, "tea_set_01", -1.3, con.max.y, -2.0, { w: 0.34 }); ph(b, kit, "ceramic_vase_01", -0.85, con.max.y, -2.02, { h: 0.3 }); }
    ph(b, kit, "chinese_stool", -1.95, 0, 0.55, { h: 0.42 }, 0.4);
    ph(b, kit, "office_notepads", -0.05, TOP + 0.012, -0.9, { w: 0.18 }, -0.2);
    ph(b, kit, "wicker_basket_01", 1.25, 0, -0.95, { h: 0.32 }, 0.8);
    // two wall sconces either side of the plan: warm pools on the wallpaper
    for (const x of [-0.45, 1.05]) { const sx = x === 1.05 ? 0.92 : x; bx(M.brass, [sx - 0.03, 2.05, -2.2], [sx + 0.03, 2.2, -2.14]); b.add(new THREE.CylinderGeometry(0.05, 0.085, 0.12, 16, 1, true).translate(sx, 2.3, -2.08), lam("amSconce", () => ({ color: "#f2d9a8", side: THREE.DoubleSide, emissive: "#4a3218" }))); addLamp(R, [sx, 2.28, -2.05], { power: 1.1, reach: 1.9, bulb: 0.03, halo: 0.45, color: "#ffc070" }); }
    // the clutter of a bounty office: receipts all over the floor, crumpled sheets, coin stacks and a cash box on the desk
    const slip = lam("amSlip", () => ({ map: ctex("amSlipT", 128, 96, (g) => { g.fillStyle = "#e9dfc6"; g.fillRect(0, 0, 128, 96); g.fillStyle = "rgba(60,50,80,0.5)"; for (let y = 18; y < 90; y += 14) g.fillRect(12, y, 60 + (y % 3) * 14, 4); g.fillStyle = "rgba(160,40,40,0.6)"; g.beginPath(); g.arc(100, 66, 14, 0, 7); g.fill(); }), side: THREE.DoubleSide }));
    for (let i = 0; i < 70; i++) { const x = -1.6 + 3.2 * rnd(i, 21), z = -0.3 + 2.2 * rnd(i, 22); if (x > -0.6 && x < 1.1 && z < -0.35) continue; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.09), slip); m.rotation.set(-Math.PI / 2 + 0.15 * (rnd(i, 23) - 0.5), 0, rnd(i, 24) * 6); m.position.set(x, 0.006 + 0.002 * (i % 3), z); m.layers.set(NOINK); m.receiveShadow = true; R.add(m); }
    for (let i = 0; i < 9; i++) b.add(new THREE.IcosahedronGeometry(0.035 + 0.01 * rnd(i, 31), 0).translate(-1.4 + 2.8 * rnd(i, 32), 0.03, -0.2 + 1.8 * rnd(i, 33)), M.cream);
    for (let k = 0; k < 4; k++) { const n0 = 3 + ((k * 5) % 6); for (let i = 0; i < n0; i++) cyl(lam("amCoinS", () => ({ color: "#b8823a" })), 0.18 + k * 0.07 + 0.003 * (i % 2), TOP + i * 0.007, -0.88 + 0.02 * (k % 2), 0.024, 0.006, 0.024, b, 16); }
    bx(M.metal, [-0.47, TOP, -0.94], [-0.25, TOP + 0.08, -0.8]); bx(lam("amCoinS", () => ({ color: "#b8823a" })), [-0.46, TOP + 0.06, -0.93], [-0.26, TOP + 0.075, -0.81]); bx(M.metal, [-0.47, TOP + 0.08, -0.96], [-0.25, TOP + 0.2, -0.94]);
    // notices pinned beside the poster
    for (const [x, y, r] of [[-1.85, 1.55, 0.05], [-0.62, 1.68, -0.06], [-0.7, 1.35, 0.08]] as const) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.26), slip); m.position.set(x, y, -2.185); m.rotation.z = r; R.add(m); }
    // ceiling fan
    const fb = new Batch(); fb.add(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 8).translate(0, -0.18, 0), M.brass); fb.add(new THREE.CylinderGeometry(0.07, 0.06, 0.1, 16).translate(0, -0.4, 0), M.brass);
    for (let i = 0; i < 4; i++) fb.add(new THREE.BoxGeometry(0.62, 0.012, 0.13).translate(0.36, -0.41, 0).rotateY(i * Math.PI / 2), M.woodL); fb.build(this.fan); this.fan.position.set(0.3, 3.4, -0.55); R.add(this.fan);
    // ---- props that move: buckets of tails, the sack of dead rats, one tail and the coin on the desk, the poster
    for (let i = 0; i < 9; i++) { const G = new THREE.Group(), gb = new Batch(); ph(gb, kit, i % 3 ? "wooden_bucket_01" : "wooden_bucket_02", 0, 0, 0, { w: 0.36 }, rnd(i, 4) * 3);
      const tl = new Batch(), TG = new THREE.Group(); for (let k = 0; k < 9; k++) tl.add(tailGeo(0.22 + 0.08 * rnd(i * 9 + k, 3), i * 9 + k, 1, 0.013).translate(0.06 * (rnd(i * 9 + k, 5) - 0.5), 0.08, 0.06 * (rnd(i * 9 + k, 6) - 0.5)), M.pink);
      gb.build(G); tl.build(TG); TG.traverse((o) => o.layers.set(NOINK)); G.add(TG); G.position.set(-0.55 + (i % 5) * 0.3 + (i >= 5 ? 0.15 : 0), 0, (i >= 5 ? -0.12 : 0.2) + 0.08 * rnd(i, 1)); G.rotation.y = rnd(i, 2) * 6; G.visible = false; R.add(G); this.buckets.push(G); }
    const sb = new Batch(), sg = new THREE.SphereGeometry(0.3, 22, 16), pa = sg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), k = 1 + 0.08 * Math.sin(x * 19) * Math.cos(z * 17) - (y > 0.15 ? 0.25 * (y - 0.15) / 0.15 : 0); pa.setXYZ(i, x * k, Math.max(y, -0.22) * 0.85 * k, z * k); } sg.computeVertexNormals();
    sb.add(sg.translate(0, 0.2, 0), lam("amBurlapM", () => ({ map: burlap() }))); sb.add(new THREE.CylinderGeometry(0.035, 0.07, 0.14, 12).translate(0, 0.46, 0), lam("amBurlapM", () => ({ map: burlap() }))); sb.add(new THREE.CylinderGeometry(0.06, 0.03, 0.06, 12).translate(0, 0.55, 0), lam("amBurlapM", () => ({ map: burlap() }))); sb.add(new THREE.TorusGeometry(0.05, 0.012, 6, 14).rotateX(Math.PI / 2).translate(0, 0.44, 0), M.black);
    for (let k = 0; k < 5; k++) sb.add(tailGeo(0.28, 40 + k, 0.4, 0.014).translate(0.18 * Math.cos(k * 1.3), 0.32, 0.18 * Math.sin(k * 1.3)), M.pink); sb.build(this.sack); this.sack.visible = false; R.add(this.sack);
    const tb = new Batch(); tb.add(tailGeo(0.44, 77, 0, 0.012), M.pink); tb.build(this.tail); this.tail.rotation.y = 0.4; this.tail.visible = false; R.add(this.tail);
    this.coinM = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.008, 28), [lam("amCoinE", () => ({ color: "#b8782e" })), lam("amCoinF", () => ({ map: ctex("amCoinT", 256, 256, (g) => coin({ g } as Pen)) })), lam("amCoinF", () => ({}))]); this.coinM.castShadow = true; this.coinM.visible = false; R.add(this.coinM);
    const pm = (t: () => THREE.Texture, key: string) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), lam(key, () => ({ map: t(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }))); m.visible = false; R.add(m); return m; };
    this.poster = pm(posterT, "amPosterM"); this.tearL = pm(() => tearT(-1), "amTearL"); this.tearR = pm(() => tearT(1), "amTearR");
    n.build(R, false); b.build(R);
    this.off = new Puppet(R, "official", OFFICIAL, 23, 1, "#2a2230", rsDraw(OFFICIAL, "official"), 0.62, true);
    for (let i = 0; i < 4; i++) this.q.push(new Puppet(R, `q${i}`, TOWN[i], 50 + i, 1, "#2a2230", rsDraw(TOWN[i], i % 2 ? "town" : undefined), 0.62, true));
    this.dragger = new Puppet(R, "dragger", TOWN[3], 61, 1, "#2a2230", rsDraw(TOWN[3], "town"), 0.62, true);
  }
  /** the man with the sack: where he is and how far he has come */
  private drag(f: number) { const u = S(K.niemand - 30, K.schleppt, f); return { u, x: -0.55, z: 1.1 - 0.95 * u }; }
  protected tick(_id: number, f: number) {
    this.motes.tick(f);
    this.fan.rotation.y = f * 0.09;
    const fp = this.flagM.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < fp.count; i++) { const x = fp.getX(i) + 0.25; fp.setZ(i, 0.03 * x * Math.sin(f / 9 + x * 9)); } fp.needsUpdate = true;
    const amt = this.mode === "amt";
    // poster: slaps onto the wall on "Jeder" (or hangs there already); torn in two on "gestrichen"
    if (amt) { const k = clamp01((f - K.jeder + 2) / 4); this.poster.visible = f >= K.jeder - 2; this.poster.position.set(POSTER[0], POSTER[1], POSTER[2] + 0.02 + 0.6 * (1 - k)); this.poster.scale.setScalar(1.4 - 0.4 * k); this.poster.rotation.z = 0.06 * (1 - k); }
    else { const torn = f >= K.gestrichen, u = clamp01((f - K.gestrichen) / 12); this.poster.visible = !torn; this.poster.position.set(POSTER[0], POSTER[1], POSTER[2] + 0.02); this.poster.scale.setScalar(1);
      this.tearL.visible = this.tearR.visible = torn; this.tearL.position.set(POSTER[0] - 0.05 * u, POSTER[1] - 1.2 * u * u, POSTER[2] + 0.03 + 0.25 * u); this.tearL.rotation.z = 0.5 * u; this.tearR.position.set(POSTER[0] + 0.03 * u, POSTER[1], POSTER[2] + 0.025); this.tearR.rotation.z = -0.08 * u; }
    // the sack is dragged in; buckets pile up; the tail and the coin on the desk
    const d = this.drag(f); this.sack.visible = amt && f >= K.niemand - 30 && f < K.beweis; this.sack.position.set(d.x + 0.36, 0, d.z + 0.06); this.sack.rotation.set(0, 0.3, 0.06 * Math.sin(f / 3) * (1 - d.u));
    const nb = amt && f >= K.schwaenze - 2 ? Math.min(9, 1 + Math.floor((f - K.schwaenze + 2) / 5)) : 0; this.buckets.forEach((g, i) => { g.visible = i < nb; const t0 = K.schwaenze - 2 + i * 5; g.position.y = i < nb ? 0.25 * Math.max(0, 1 - (f - t0) / 4) : 0; });
    const onDesk = amt && f >= K.beweis - 4 && f < K.schwaenze + 4; this.tail.visible = onDesk; const drop = clamp01((f - K.beweis + 4) / 4); this.tail.position.set(0.18, TOP + 0.012 + 0.2 * (1 - drop), -0.66);
    this.coinM.visible = onDesk && f >= STAMP + 2; const u = clamp01((f - STAMP - 4) / 8); this.coinM.position.set(0.7 - 0.3 * u, TOP + 0.006, -0.6);
  }
  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, cam = (this.mode === "amt" ? amtFlight : endeFlight).cam(f).pos;
    if (this.mode === "amt") this.amt(out, cam, f, light); else this.ende(out, cam, f, light);
    floorPool(out, 0.5, 0, -0.7, 2.2, "255,214,150", 0.3);
    return out;
  }
  private amt(out: Stage, cam: V3, f: number, light: number) {
    const nose = f >= K.niemand && f < K.beweis - 6, rub = f >= K.reibt - 2;
    const shake = nose ? 0.25 * Math.sin(f / 2.5) : 0, rubX = rub ? 0.05 * Math.sin(f / 2) : 0;
    const hl: V3 | null = nose ? [OFF[0] - 0.05, 1.5, OFF[2] + 0.2] : rub ? [OFF[0] - 0.05 + rubX, 1.12, OFF[2] + 0.3] : f >= K.beweis - 6 && f < K.schwaenze ? [OFF[0] - 0.2, TOP + 0.05, -0.7] : null;
    const hr: V3 | null = rub ? [OFF[0] + 0.07 - rubX, 1.12, OFF[2] + 0.3] : f >= STAMP - 6 && f < STAMP + 10 ? [OFF[0] + 0.15, TOP + 0.1 + 0.25 * clamp01((STAMP - f) / 6), -0.68] : null;
    this.off.put(out, cam, f, light, OFF, { expr: nose ? "pained" : rub ? "grin" : f >= K.idee ? "laugh" : "neutral", look: shake, facing: 0, tilt: 2 * Math.sin(f / 14) }, hl, hr);
    contact(out, OFF[0], 0, OFF[2], 0.7);
    if (f >= K.idee - 2 && f < K.jeder + 10) card(out, "bulb", 256, 256, bulb, OFF[0], 2.1 + 0.03 * Math.sin(f / 3), OFF[2], 0.45, true);
    if (f >= K.cent - 2 && f < K.niemand) { const k = clamp01((f - K.cent + 2) / 5); card(out, "coinBig", 256, 256, coin, -0.6, 1.95, -1.2, 0.4 * k, false, 0.3 * Math.sin(f / 3)); }
    // the queue walks in on "mitjagen"
    const qin = S(K.mitjagen - 6, K.mitjagen + 18, f), happy = f >= K.schwaenze;
    this.q.forEach((p, i) => { const x = -1.15 - 0.12 * i, z = -0.5 + 0.5 * i + 2.5 * (1 - qin); if (z < 2.8) { p.put(out, cam, f, light, [x, 0, z], { expr: happy ? "laugh" : "smile", facing: 1, look: 0.6, mode: qin < 1 ? "stroll" : "stand", phase: f / 8 + i }); contact(out, x, 0, z, 0.6); } });
    // the man with the sack of dead rats; the official says no
    if (f >= K.niemand - 30 && f < K.beweis) { const d = this.drag(f); this.dragger.put(out, cam, f, light, [d.x, 0, d.z], { expr: "grin", facing: 1, look: 0.5, mode: d.u < 1 ? "stroll" : "stand", phase: f / 7 }, [d.x + 0.36, 0.56, d.z + 0.08], null); card(out, "stink", 256, 256, stink, d.x + 0.55, 0.85, d.z + 0.05, 0.45, true); contact(out, d.x + 0.55, 0, d.z, 0.9); if (f >= K.schleppt) card(out, "neinX", 512, 256, stamp("NEIN!"), OFF[0], 1.95, OFF[2] + 0.4, 0.7); }
    if (f >= STAMP && f < K.schwaenze + 4) card(out, "beweisStamp", 512, 256, stamp("BEZAHLT"), 0.32, TOP + 0.16 + 0.03 * hit(f, STAMP, 3, 1), -0.6, 0.26);
    for (let i = 0; i < 9; i++) if (this.buckets[i].visible) { const p = this.buckets[i].position; contact(out, p.x, 0, p.z, 0.34); }
    if (f >= K.bald - 2) card(out, "frei", 560, 200, bubble("Bald rattenfrei!", 560), OFF[0] + 0.12, 1.78, OFF[2] + 0.55, 0.5);
  }
  private ende(out: Stage, cam: V3, f: number, light: number) {
    const torn = f >= K.gestrichen, u = clamp01((f - K.gestrichen) / 12), at: V3 = [POSTER[0] + 0.55, 0, -1.6];
    this.off.put(out, cam, f, light, at, { expr: f >= K.spaet - 6 ? "nervous" : "stern", facing: f >= K.spaet - 6 ? 0 : -1, look: f >= K.spaet - 6 ? 0 : -0.6 }, torn ? [at[0] - 0.55, 1.2 - 0.4 * u, at[2] + 0.2] : [POSTER[0] + 0.2, 1.75, POSTER[2] + 0.1], null);
    contact(out, at[0], 0, at[2], 0.7);
    if (torn) card(out, "gestrichen", 512, 256, stamp("GESTRICHEN"), POSTER[0], POSTER[1] + 0.05, POSTER[2] + 0.1, 0.95);
    for (let i = 0; i < 3; i++) { const p = this.q[i]; p.put(out, cam, f, light, [-1.9, 0, 0.6 + i * 0.5], { expr: torn ? "shock" : "neutral", facing: 1, look: 0.4, mode: "stand" }); }
  }
}
