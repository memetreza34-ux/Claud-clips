// The French quarter as a doll's-house cut: a street on top, the new sewer underneath, a yellow villa on the right with
// a bathroom upstairs whose pipe runs down into the sewer. Two flights:
//  quer    "Die Sache ist: Hanoi, 1902 ... wie in Paris. Doch in den warmen, dunklen Kanälen ... Pest." Sign, two
//          Frenchmen, the villa, the sewer, the flush; then the eyes in the dark, rats everywhere, a rat out of the toilet,
//          the lady screams, close on the rat with fleas and a red PEST sign.
//  faenger "Ein Beamter schickt Fänger in die Kanäle ... Trotzdem werden es nicht weniger." The official points down the
//          manhole, catchers climb in, sacks come up, the counter runs to 20.114; the sewer is as full as before.
// Street y = 0 for x -4..0.3, sewer y -1.6..-0.3 (front open at z = 0.9), villa x 0.3..3.2 with floors at 0 and 2.2.
import { beam, Dust } from "../../lib/atmos";
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam, type Kit } from "../pigeon/build";
import { ctex, facadeHD, rep, roofHD, brick } from "../pigeon/paint";
import { NOINK, type InkOptions } from "../pigeon/ink";
import type { Pen } from "../pigeon/toon";
import type { GradeParams } from "../pigeon/grade";
import { RoomWorld, Stage, V3, card, clamp01, contact, floorPool, personAt } from "../../lib/room";
import { addLamp } from "../../lib/lamps";
import { flight } from "../../lib/flight";
import { Puppet, S, hit } from "./wpuppet";
import { A, PSHOTS, at, CUT_FRAMES } from "./shots";
import { CATCHER, FRENCH, LADY, OFFICIAL, bubble, rat, rnd, rsDraw, runPh, sign } from "./cast";
const FR2 = { ...FRENCH, jacket: "#f6f2e6", pants: "#f6f2e6", tie: "#2a2230" };
import { BLOOM, DAY, GRADE_OUT, INK, POOL_OUT, ph, sackGeo } from "./look";

export type QuerMode = "quer" | "faenger";
const K = {
  hanoi: at("Hanoi"), franzosen: at("Franzosen"), viertel: at("Viertel"), kanal: at("Kanalisation"), spuel: at("Spültoiletten"), paris: at("Paris"),
  doch: at("Doch"), kanaele: at("Kanälen"), wohnen: at("wohnen"), menschen: at("Menschen"), kriechen: at("kriechen"), toiletten: at("Toiletten"), haeuser: at("Häuser"),
  bringen: at("bringen"), pest: at("Pest"),
  beamter: at("Beamter"), schickt: at("schickt"), faenger: at("Fänger"), tag: at("Tag"), zwanzig: at("zwanzigtausend"), heraus: at("heraus"), trotzdem: at("Trotzdem"), weniger: at("weniger"),
};
const FL = 2.2, TX = 1.7, TZ = -0.45, MH = -1.3, SW = -1.45, PIPE = 2.55;
const TOP: V3 = [TX, FL + 0.46, TZ + 0.05];
/** the rat that comes out of the toilet */
const potRat = (f: number): V3 => { const u = S(K.kriechen - 2, K.kriechen + 6, f), v = S(K.toiletten + 4, K.toiletten + 14, f); return [TX + 0.05 + 0.22 * v, FL + 0.3 + 0.28 * u, TZ + 0.12]; };

export const querFlight = flight([
  { f: A.quer - 14, dur: 0, pos: [-1.3, 1.4, 3.0], look: [-1.95, 1.55, -1.5], toPos: [-1.2, 1.38, 2.7], fov: 48, blur: 3 },
  { f: K.franzosen - 4, dur: 12, pos: [-0.9, 1.5, 3.2], look: [-1.2, 1.2, -0.5], toPos: [-0.7, 1.55, 3.4], fov: 48, blur: 2 },
  { f: K.viertel - 8, dur: 16, pos: [0.4, 1.6, 6.6], look: [0.6, 1.3, -0.5], toPos: [0.5, 1.5, 6.3], fov: 54, blur: 1 },
  { f: K.kanal - 6, dur: 12, pos: [-0.2, -0.5, 4.2], look: [0.2, -1.0, -0.4], toPos: [0.1, -0.55, 4.0], fov: 52, blur: 2 },
  { f: K.spuel - 6, dur: 14, pos: [1.9, FL + 1.1, 2.0], look: [TX - 0.1, FL + 0.7, TZ], toPos: [1.85, FL + 1.05, 1.8], fov: 44, blur: 3 },
  { f: K.doch - 6, dur: 16, pos: [0.0, -0.75, 2.4], look: [-0.4, -1.1, -0.6], toPos: [-0.2, -0.85, 2.0], fov: 48, blur: 3 },
  { f: K.kriechen - 8, dur: 10, pos: [TX - 0.2, FL + 1.15, 2.4], look: [TX - 0.4, FL + 0.85, TZ], toPos: [TX - 0.18, FL + 1.12, 2.2], fov: 46, blur: 3 },
  { f: K.bringen - 6, dur: 10, pos: (f) => { const r = potRat(f); return [r[0] + 0.1, r[1] + 0.12, r[2] + 0.8]; }, look: (f) => { const r = potRat(f); return [r[0] - 0.05, r[1] + 0.05, r[2]]; }, toPos: (f) => { const r = potRat(f); return [r[0] + 0.08, r[1] + 0.1, r[2] + 0.68]; }, fov: 40, blur: 5 },
], A.faenger + 14, [{ f: K.kriechen + 2, k: 0.5 }], CUT_FRAMES);
export const faengerFlight = flight([
  { f: A.faenger - 14, dur: 0, pos: [-0.7, 1.55, 3.0], look: [-1.5, 1.0, -0.4], toPos: [-0.8, 1.5, 2.6], fov: 46, blur: 2 },
  { f: K.faenger - 4, dur: 12, pos: [-0.55, 0.3, 3.1], look: [MH - 0.05, -0.45, -0.3], toPos: [-0.6, 0.2, 2.9], fov: 50, blur: 3 },
  { f: K.tag - 6, dur: 12, pos: [-0.9, 1.35, 3.0], look: [-1.4, 0.85, -0.3], toPos: [-0.95, 1.32, 2.75], fov: 46, blur: 3 },
  { f: K.trotzdem - 6, dur: 14, pos: [-0.5, -0.8, 2.2], look: [-0.9, -1.15, -0.6], toPos: [-0.7, -0.9, 1.9], fov: 48, blur: 3 },
], A.amt + 14, [], CUT_FRAMES);

const parisPic = (p: Pen) => { const g = p.g; g.fillStyle = "#9a7a3a"; g.fillRect(0, 0, 256, 320); g.fillStyle = "#c8d4d0"; g.fillRect(16, 16, 224, 288); g.fillStyle = "#e6c8a0"; g.fillRect(16, 200, 224, 104); g.strokeStyle = "#2a2230"; g.lineWidth = 8; g.beginPath(); g.moveTo(128, 40); g.lineTo(70, 290); g.moveTo(128, 40); g.lineTo(186, 290); g.moveTo(90, 200); g.lineTo(166, 200); g.moveTo(104, 130); g.lineTo(152, 130); g.stroke(); g.fillStyle = "#2a2230"; g.font = "bold 34px Georgia, serif"; g.textAlign = "center"; g.fillText("PARIS", 128, 296); };
const swirl = (k: number) => (p: Pen) => { const g = p.g; g.strokeStyle = "rgba(120,170,190,0.9)"; g.lineWidth = 10; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(128, 128, 30 + i * 28, k + i, k + i + 4); g.stroke(); } };
const counter = (n: number) => (p: Pen) => { const g = p.g; g.fillStyle = "#5a3a22"; g.fillRect(0, 0, 640, 300); g.fillStyle = "#2a3430"; g.fillRect(16, 16, 608, 268); for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(255,255,255,0.03)"; g.fillRect((i * 97) % 600 + 20, (i * 53) % 250 + 20, 60, 8); } g.fillStyle = "#e8e2d0"; g.textAlign = "center"; g.font = "bold 50px Georgia, serif"; g.fillText("Ratten heute", 320, 80); g.font = "bold 128px Georgia, serif"; g.fillText(n.toLocaleString("de-DE"), 320, 236); g.strokeStyle = "rgba(232,226,208,0.7)"; g.lineWidth = 4; g.beginPath(); g.moveTo(150, 100); g.lineTo(490, 100); g.stroke(); };
const enamel = (lines: string[], cw = 640, ch = 200) => (p: Pen) => { const g = p.g; g.fillStyle = "#e6e0d0"; g.fillRect(0, 0, cw, ch); g.fillStyle = "#24406a"; g.fillRect(10, 10, cw - 20, ch - 20); g.strokeStyle = "#e6e0d0"; g.lineWidth = 6; g.strokeRect(24, 24, cw - 48, ch - 48); g.fillStyle = "#e6e0d0"; g.textAlign = "center"; lines.forEach((t, i) => { g.font = `bold ${i === 0 ? Math.round(ch * 0.36 / lines.length * 1.5) : Math.round(ch * 0.2)}px Georgia, serif`; g.fillText(t, cw / 2, ch * (lines.length === 1 ? 0.62 : i === 0 ? 0.48 : 0.78), cw - 70); }); };
// ---------------- textures ----------------
const soilT = () => ctex("qrSoil", 1024, 512, (g, r) => {
  const bands = ["#6a5440", "#5a4634", "#7a6046", "#4e3c2c"]; for (let i = 0; i < 4; i++) { g.fillStyle = bands[i]; g.beginPath(); g.moveTo(0, i * 128); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, i * 128 + 10 * Math.sin(x / 90 + i)); g.lineTo(1024, 512); g.lineTo(0, 512); g.fill(); }
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 512, s = 3 + r() * 12; g.fillStyle = ["#8a7a68", "#5a5048", "#9a8a72"][i % 3]; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill(); g.strokeStyle = "rgba(30,20,10,0.35)"; g.lineWidth = 1.5; g.stroke(); }
  for (let i = 0; i < 14; i++) { g.strokeStyle = "rgba(90,60,40,0.55)"; g.lineWidth = 2 + r() * 3; g.beginPath(); let x = r() * 1024, y = 0; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += r() * 40 - 20; y += 20 + r() * 30; g.lineTo(x, y); } g.stroke(); }
});
const vaultT = () => ctex("qrVault", 1024, 512, (g, r) => {
  g.fillStyle = "#2e2422"; g.fillRect(0, 0, 1024, 512); const bw = 26, bh = 64;
  for (let x = 0, col = 0; x < 1024; x += bw, col++) for (let y = -(col % 2) * bh / 2; y < 512; y += bh) { const t = 0.8 + r() * 0.3; g.fillStyle = `rgb(${Math.round(140 * t)},${Math.round(84 * t)},${Math.round(62 * t)})`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4); }
  for (let i = 0; i < 30; i++) { const x = r() * 1024; const gr = g.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, "rgba(40,60,30,0)"); gr.addColorStop(0.6, "rgba(50,70,30,0.35)"); gr.addColorStop(1, "rgba(60,80,30,0.6)"); g.fillStyle = gr; g.fillRect(0, r() * 512, 1024, 6 + r() * 20); }
  const dk = g.createLinearGradient(0, 0, 1024, 0); dk.addColorStop(0, "rgba(10,10,20,0.3)"); dk.addColorStop(0.5, "rgba(10,10,20,0.0)"); dk.addColorStop(1, "rgba(40,50,20,0.35)"); g.fillStyle = dk; g.fillRect(0, 0, 1024, 512);
});
const tileT = () => ctex("qrTile", 512, 512, (g, r) => { g.fillStyle = "#9ab0a8"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 32) for (let x = 0; x < 512; x += 32) { const t = 0.92 + r() * 0.1; g.fillStyle = `rgb(${Math.round(214 * t)},${Math.round(224 * t)},${Math.round(214 * t)})`; g.fillRect(x + 2, y + 2, 28, 28); } g.fillStyle = "#3e6a5a"; for (let x = 0; x < 512; x += 32) g.fillRect(x + 2, 66, 28, 28); });
const wallpaperT = () => ctex("qrPaper", 512, 512, (g, r) => { g.fillStyle = "#c8b490"; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(140,90,70,0.18)"; g.fillRect(x, 0, 22, 512); } for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = "rgba(120,70,60,0.22)"; g.beginPath(); g.arc(x * 64 + 43, y * 64 + 32, 7, 0, 7); g.fill(); } for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(80,60,40,${r() * 0.05})`; g.fillRect(r() * 512, r() * 512, 8, 8); } });
const parquetT = () => ctex("qrParq", 512, 512, (g, r) => { for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 64) { const v = ((x + y) / 64) % 2; for (let k = 0; k < 4; k++) { const t = 0.85 + r() * 0.25; g.fillStyle = `rgb(${Math.round(150 * t)},${Math.round(96 * t)},${Math.round(56 * t)})`; if (v) g.fillRect(x + k * 16, y, 15, 63); else g.fillRect(x, y + k * 16, 63, 15); } } });
const cobT = () => ctex("qrCob3", 1024, 512, (g, r) => {
  // square granite setts, slightly irregular, low contrast: grey-beige stones, narrow darker joints, a little wear
  g.fillStyle = "#6e665c"; g.fillRect(0, 0, 1024, 512);
  for (let y = 0, row = 0; y < 512; y += 64, row++) for (let x = -(row % 2) * 36; x < 1024; x += 72) {
    const t = 0.88 + r() * 0.2, dx = (r() - 0.5) * 4, dy = (r() - 0.5) * 4, rr = 10;
    g.fillStyle = `rgb(${Math.round(150 * t)},${Math.round(142 * t)},${Math.round(128 * t)})`;
    g.beginPath(); g.roundRect(x + 4 + dx, y + 4 + dy, 64, 56, rr); g.fill();
    g.fillStyle = "rgba(255,250,235,0.06)"; g.beginPath(); g.roundRect(x + 8 + dx, y + 7 + dy, 50, 20, 8); g.fill();
  }
  for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.07)" : "rgba(255,240,220,0.05)"; g.fillRect(r() * 1024, r() * 512, 4, 4); }
});
const villaT = () => ctex("qrVillaT", 512, 768, (g, r) => { g.fillStyle = "#dcb258"; g.fillRect(0, 0, 512, 768); for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,245,220,0.07)" : "rgba(90,60,30,0.07)"; g.beginPath(); g.ellipse(r() * 512, r() * 768, 30 + r() * 60, 20 + r() * 50, 0, 0, 7); g.fill(); } g.fillStyle = "rgba(255,245,225,0.5)"; for (const y of [380, 740]) g.fillRect(0, y, 512, 16); for (const y of [0, 384]) { g.fillStyle = "rgba(60,40,20,0.12)"; for (let x = 0; x < 512; x += 128) g.fillRect(x + 60, y + 60, 6, 280); } });

export class QuerWorld extends RoomWorld {
  grade: GradeParams = GRADE_OUT; ink: InkOptions = INK; bloom = BLOOM; poolLook = POOL_OUT;
  private lady: Puppet; private off: Puppet; private c1: Puppet; private c2: Puppet;
  private eyes: THREE.Mesh[] = []; private sacks: THREE.Mesh[] = []; private signG = new THREE.Group(); private drip: THREE.Mesh[] = [];
  private motes!: Dust;
  constructor(private mode: QuerMode, kit: Kit) {
    super((_id, f) => (mode === "quer" ? querFlight : faengerFlight).cam(f), PSHOTS);
    // whale look: room light presets instead of ownLight
    this.addSkyDome({ showSun: false, clouds: true, fogNear: 12, fogFar: 50 });
    this.seedSun(mode === "quer" ? 2 : 3, -70, 40);
    const b = new Batch(), R = this.root, c = (k: string, hex: string, o: THREE.MeshLambertMaterialParameters = {}) => lam("qr" + k, () => ({ color: hex, ...o })), bx = (m: THREE.Material, lo: V3, hi: V3) => b.add(boxGeo(V(...lo), V(...hi)), m);
    const cyl = (m: THREE.Material, x: number, y: number, z: number, r: number, h: number, r2 = r, seg = 16) => b.add(new THREE.CylinderGeometry(r2, r, h, seg).translate(x, y + h / 2, z), m);
    const M = { cob: lam("qrCobM", () => ({ map: rep(cobT(), 3, 1) })), soil: lam("qrSoilM", () => ({ map: rep(soilT(), 4, 1) })), vault: lam("qrVaultM", () => ({ map: rep(vaultT(), 0.5, 4), side: THREE.DoubleSide })), brick: lam("qrBrickM", () => ({ map: rep(brick(), 6, 1) })),
      water: lam("qrWater", () => ({ color: "#2e4a36", emissive: "#0c1a10" })), slime: c("Slime", "#4a5a2e"), ledge: c("Ledge", "#5a4a44"), iron: c("Iron", "#2a2c30"), rust: c("Rust", "#6a4a32"),
      villa: lam("qrVillaM", () => ({ map: villaT() })), tile: lam("qrTileM", () => ({ map: rep(tileT(), 3, 1) })), paper: lam("qrPaperM", () => ({ map: rep(wallpaperT(), 3, 2) })), parq: lam("qrParqM", () => ({ map: rep(parquetT(), 3, 2) })),
      white: c("White", "#ece6d8"), brass: c("Brass", "#b89048"), pipe: c("Pipe", "#5a6068"), roof: lam("qrRoof", () => ({ map: rep(roofHD("#8a4a38"), 2, 1) })), rose: c("Rose", "#a8606a"), roseD: c("RoseD", "#7a4048"), wood: c("Wood", "#5a3422"), woodL: c("WoodL", "#8a5a36"),
      leaf: c("Leaf", "#4a6a3a"), leafL: c("LeafL", "#6a8a44"), bark: c("Bark", "#4a3a2e"), gold: c("Gold", "#a8843a"), rugR: c("RugR", "#6a2a26"), shade: c("LampSh", "#e8d0a0", { emissive: "#6a4a1a" }), eye: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 0.6) }) };
    // ---- the street on top: cobbles, kerb, a lamp post, a bench, a tree
    b.add(quad(V(-4.5, 0, 0.9), V(0.3, 0, 0.9), V(0.3, 0, -3.2), V(-4.5, 0, -3.2), 3, 5), M.cob);
    bx(c("Kerb", "#8a8072"), [-4.5, 0, -1.55], [0.3, 0.08, -1.4]); bx(c("Pave", "#a89a82"), [-4.5, 0, -3.2], [0.3, 0.06, -1.55]);
    cyl(M.iron, -3.6, 0.06, -1.9, 0.05, 2.6, 0.03); bx(M.iron, [-3.62, 2.6, -1.92], [-3.25, 2.63, -1.88]); bx(c("Glass", "#e8d8a8"), [-3.35, 2.32, -1.98], [-3.17, 2.58, -1.8]); b.add(new THREE.ConeGeometry(0.14, 0.12, 4).rotateY(Math.PI / 4).translate(-3.26, 2.64, -1.89), M.iron);
    bx(M.woodL, [-2.9, 0.38, -2.6], [-1.9, 0.43, -2.25]); bx(M.woodL, [-2.9, 0.45, -2.62], [-1.9, 0.75, -2.58]); for (const x of [-2.85, -1.95]) bx(M.iron, [x - 0.02, 0.06, -2.6], [x + 0.02, 0.4, -2.3]);
    cyl(M.bark, -0.6, 0.06, -2.5, 0.14, 2.4, 0.09, 10); for (const [dx, dy, dz, r0] of [[0, 2.9, 0, 0.8], [0.5, 2.6, 0.2, 0.6], [-0.5, 2.7, -0.1, 0.6], [0.1, 3.3, -0.2, 0.55]] as const) b.add(new THREE.IcosahedronGeometry(r0, 1).translate(-0.6 + dx, dy, -2.5 + dz), r0 > 0.7 ? M.leaf : M.leafL);
    // ---- the cut: soil block with a brick sewer vault inside, open toward the camera (z = 0.9)
    const CY = -0.95, CR = 0.62, CZ = -0.45;
    bx(M.soil, [-4.5, -2.4, -3.2], [3.2, 0, -1.07]); bx(M.soil, [-4.5, -2.4, -1.07], [3.2, CY - CR - 0.1, 0.9]); bx(M.soil, [-4.5, -0.22, -1.07], [3.2, -0.006, 0.9]);
    const vault = new THREE.CylinderGeometry(CR, CR, 7.7, 28, 1, true, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).translate(-0.65, CY, CZ); b.add(vault, M.vault);
    const ring = new THREE.CylinderGeometry(CR + 0.1, CR + 0.1, 7.7, 28, 1, true, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).translate(-0.65, CY, CZ); b.add(ring, M.brick);
    b.add(quad(V(-4.5, CY - CR + 0.12, CZ + 0.6), V(3.2, CY - CR + 0.12, CZ + 0.6), V(3.2, CY - CR + 0.12, CZ - 0.25), V(-4.5, CY - CR + 0.12, CZ - 0.25), 8, 1), M.water);
    bx(M.ledge, [-4.5, SW - 0.06, CZ - 0.62], [3.2, SW, CZ - 0.25]); bx(M.slime, [-4.5, SW - 0.2, CZ - 0.26], [3.2, SW - 0.05, CZ - 0.22]);
    // pipes from the houses into the vault, dripping
    for (const x of [-3.1, -1.9, 0.4, 1.6]) { b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.7, 12).rotateX(Math.PI / 2).translate(x, CY + 0.25, CZ - 0.75), M.rust); b.add(new THREE.TorusGeometry(0.08, 0.02, 6, 14).translate(x, CY + 0.25, CZ - 0.42), M.rust); }
    for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5).scale(1, 1.6, 1), lam("qrDrip", () => ({ color: "#6a8a6a", emissive: "#203020" }))); d.layers.set(NOINK); R.add(d); this.drip.push(d); }
    // grates in the street with a soft green shaft below
    for (const x of [-2.4, 0.0]) { for (let i = 0; i < 6; i++) bx(M.iron, [x - 0.2 + i * 0.08, -0.01, CZ - 0.2], [x - 0.18 + i * 0.08, 0.012, CZ + 0.2]);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.5, CR + 0.4, 20, 1, true).translate(x, CY + 0.1, CZ - 0.1), new THREE.MeshBasicMaterial({ map: ctex("qrShaft", 64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); }), color: new THREE.Color(0.55, 0.62, 0.42), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); sh.layers.set(NOINK); R.add(sh); }
    for (const x of [-2.4, 0.0]) addLamp(R, [x, CY + 0.15, CZ + 0.1], { power: 0.7, reach: 1.7, bulb: 0, halo: 0, color: "#b8d0b0" });
    // polish: damp motes in the green light under the grates, haze in the street's depth, film grain
    this.motes = new Dust(R, [0, 0, 0], [0, 0, 0], 0, [1, 1, 1], 0, 0);
    this.atmos = { haze: [0.64, 0.68, 0.76], near: 8, far: 40, max: 0.2, grain: 0.025 };
    // brick ribs every metre
    for (let x = -4.0; x < 3.2; x += 1.1) b.add(new THREE.TorusGeometry(CR - 0.03, 0.05, 6, 20, Math.PI).rotateY(Math.PI / 2).rotateX(-Math.PI / 2).translate(x, CY, CZ), c("Rib", "#6a3e2e"));
    // eyes in the dark: pairs of tiny glowing dots along the vault, switched on one by one
    for (let i = 0; i < 40; i++) { const x = -4.2 + 7.2 * rnd(i, 61), a = Math.PI * (0.55 + 0.35 * rnd(i, 62)), y = CY + CR * 0.92 * Math.cos(a - Math.PI / 2) * 0 + CY * 0 - 0.62 + 0.45 * rnd(i, 63), z = CZ - 0.5 + 0.1 * rnd(i, 64);
      for (const dx of [-0.022, 0.022]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 5), M.eye); e.position.set(x + dx, y, z); e.layers.set(NOINK); e.visible = false; R.add(e); this.eyes.push(e); } }
    // manhole shaft and lid
    for (const dz of [-0.36, 0.3]) bx(M.brick, [MH - 0.36, -0.3, CZ + dz - 0.03], [MH + 0.36, 0.0, CZ + dz + 0.03]);
    for (let i = 0; i < 5; i++) bx(M.iron, [MH - 0.2, -0.3 + i * 0.11, CZ - 0.32], [MH + 0.2, -0.28 + i * 0.11, CZ - 0.3]);
    { const lid = lam("qrLid", () => ({ map: ctex("qrLidT", 256, 256, (g) => { g.fillStyle = "#3a3c40"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#5a5e64"; g.lineWidth = 7; for (const r0 of [118, 92, 58]) { g.beginPath(); g.arc(128, 128, r0, 0, 7); g.stroke(); } for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.beginPath(); g.moveTo(128 + 58 * Math.cos(a), 128 + 58 * Math.sin(a)); g.lineTo(128 + 92 * Math.cos(a), 128 + 92 * Math.sin(a)); g.stroke(); } g.fillStyle = "#6a6e74"; g.font = "bold 30px serif"; g.textAlign = "center"; g.fillText("EGOUT", 128, 138); g.fillStyle = "rgba(160,90,50,0.25)"; g.beginPath(); g.arc(90, 170, 30, 0, 7); g.fill(); }) }));
      b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 32).translate(MH + 0.55, 0.015, 0.35), M.iron); b.add(new THREE.CircleGeometry(0.335, 32).rotateX(-Math.PI / 2).translate(MH + 0.55, 0.031, 0.35), lid); }
    // ---- the villa: open doll's house, salon below, bathroom above
    bx(M.villa, [0.3, 0, -1.45], [0.4, 4.4, 0.6]); bx(M.villa, [3.1, 0, -1.45], [3.2, 4.4, 0.6]); bx(M.villa, [0.3, 0, -1.5], [3.2, 4.4, -1.4]);
    bx(c("Cut", "#a88a5a"), [0.3, 4.4, -1.55], [3.2, 4.5, 0.65]); b.add(new THREE.ConeGeometry(2.3, 1.1, 4, 1).rotateY(Math.PI / 4).scale(0.9, 1, 0.65).translate(1.75, 5.0, -0.45), M.roof);
    bx(M.parq, [0.4, -0.02, -1.4], [3.1, 0.02, 0.6]); bx(M.wood, [0.3, FL - 0.14, -1.45], [3.2, FL, 0.62]); bx(lam("qrCheck", () => ({ map: rep(ctex("qrCheckT", 256, 256, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#5a5262" : "#e6dece"; g.fillRect(x * 32, y * 32, 32, 32); } g.strokeStyle = "rgba(120,110,100,0.5)"; g.lineWidth = 1.5; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }), 3, 2) })), [0.4, FL, -1.4], [3.1, FL + 0.01, 0.6]);
    bx(M.tile, [0.4, FL, -1.4], [3.1, FL + 1.1, -1.38]); bx(c("WallU", "#c8d0c0"), [0.4, FL + 1.1, -1.4], [3.1, 4.4, -1.38]); bx(M.paper, [0.4, 0.02, -1.4], [3.1, FL - 0.14, -1.38]);
    bx(M.wood, [0.4, 0.02, -1.38], [3.1, 0.14, -1.34]); bx(M.wood, [0.4, FL - 0.32, -1.38], [3.1, FL - 0.26, -1.35]);
    // salon: sofa, rug, side table with a lamp, a palm, a framed picture
    b.add(new THREE.PlaneGeometry(1.8, 1.0).rotateX(-Math.PI / 2).translate(1.5, 0.025, -0.6), lam("qrRugM", () => ({ map: ctex("qrRugT", 512, 288, (g) => { g.fillStyle = "#6a2a26"; g.fillRect(0, 0, 512, 288); g.strokeStyle = "#a8843a"; g.lineWidth = 14; g.strokeRect(20, 20, 472, 248); g.fillStyle = "#2e3440"; g.beginPath(); g.ellipse(256, 144, 120, 70, 0, 0, 7); g.fill(); }) })));
    ph(b, kit, "Sofa_01", 1.4, 0.02, -1.0, { w: 1.3 });
    const st = ph(b, kit, "side_table_01", 2.4, 0.02, -1.0, { h: 0.6 }); ph(b, kit, "vintage_oil_lamp", 2.4, st ? st.max.y : 0.62, -1.0, { h: 0.42 });
    ph(b, kit, "ArmChair_01", 2.55, 0.02, -0.2, { h: 0.85 }, -0.9); ph(b, kit, "vintage_grandfather_clock_01", 0.62, 0.02, -1.2, { h: 1.75 });
    addLamp(R, [2.4, 1.1, -0.9], { power: 0.9, reach: 2.2, bulb: 0, halo: 0.3, color: "#ffc070" });
    ph(b, kit, "potted_plant_02", 2.88, 0.02, -1.12, { h: 1.1 }, 0.4);
    bx(M.gold, [1.0, 1.15, -1.38], [1.8, 1.75, -1.35]); bx(lam("qrOil", () => ({ map: ctex("qrOilT", 256, 192, (g) => { g.fillStyle = "#6a8a9a"; g.fillRect(0, 0, 256, 192); g.fillStyle = "#c8a870"; g.fillRect(0, 120, 256, 72); g.fillStyle = "#4a6a3a"; g.beginPath(); g.ellipse(80, 120, 60, 30, 0, 0, 7); g.fill(); }) })), [1.05, 1.2, -1.348], [1.75, 1.7, -1.34]);
    // a chandelier
    ph(b, kit, "Chandelier_01", 1.5, FL - 0.75, -0.5, { h: 0.6 });
    // bathroom: toilet with high tank and chain, a clawfoot tub, a mirror, a towel
    { // a 1900s porcelain toilet turned on a lathe: flared foot, waisted pedestal, round bowl with a rolled rim; a polished wooden seat and lid
      const P = (pts: number[][]) => pts.map(([x, y]) => new THREE.Vector2(x, y)), por = c("Porc", "#f2ece0"), por2 = c("PorcIn", "#dcd4c4", { side: THREE.BackSide }), seat = c("Seat", "#6a3a22");
      b.add(new THREE.LatheGeometry(P([[0, 0], [0.17, 0], [0.17, 0.02], [0.13, 0.05], [0.095, 0.12], [0.09, 0.2], [0.11, 0.25], [0.16, 0.3], [0.2, 0.36], [0.215, 0.4], [0.205, 0.43], [0.18, 0.435]]), 32).scale(1, 1, 1.22).translate(TX, FL, TZ), por);
      b.add(new THREE.LatheGeometry(P([[0.02, 0.27], [0.1, 0.3], [0.16, 0.36], [0.18, 0.43]]), 32).scale(1, 1, 1.22).translate(TX, FL, TZ), por2);
      b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.005, 20).translate(TX, FL + 0.29, TZ), c("Water", "#b8d0d8"));
      b.add(new THREE.TorusGeometry(0.17, 0.028, 10, 32).rotateX(Math.PI / 2).scale(1, 0.55, 1.22).translate(TX, FL + 0.45, TZ), seat);
      b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 32).scale(1, 1, 1.18).rotateX(-1.45).translate(TX, FL + 0.66, TZ - 0.27), seat);
      for (const s2 of [-1, 1]) b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8).rotateZ(Math.PI / 2).translate(TX + s2 * 0.1, FL + 0.46, TZ - 0.24), M.brass);
    }
    { // a mahogany high cistern: panelled front, moulded lid, cast brass brackets, a brass flush pipe down to the bowl
      const tk = c("Tank", "#5a3220"), tkL = c("TankL", "#7a4a2c"), z0 = TZ - 0.85, z1 = TZ - 0.7;
      bx(tk, [TX - 0.25, FL + 1.55, z0], [TX + 0.25, FL + 1.85, z1]); bx(tkL, [TX - 0.28, FL + 1.85, z0 - 0.01], [TX + 0.28, FL + 1.89, z1 + 0.03]); bx(tkL, [TX - 0.26, FL + 1.52, z0], [TX + 0.26, FL + 1.555, z1 + 0.015]);
      for (const sx of [-1, 1]) { bx(tkL, [TX + sx * 0.03, FL + 1.6, z1], [TX + sx * 0.21, FL + 1.8, z1 + 0.012]); bx(tk, [TX + sx * 0.05, FL + 1.62, z1 + 0.012], [TX + sx * 0.19, FL + 1.78, z1 + 0.016]); }
      for (const sx of [-0.18, 0.18]) { b.add(new THREE.TorusGeometry(0.07, 0.012, 6, 12, Math.PI / 2).rotateY(Math.PI / 2).translate(TX + sx, FL + 1.48, z0 + 0.0), M.brass); bx(M.brass, [TX + sx - 0.012, FL + 1.4, z0 - 0.02], [TX + sx + 0.012, FL + 1.55, z0]); }
      b.add(new THREE.CylinderGeometry(0.018, 0.018, 1.15, 10).translate(TX, FL + 0.97, TZ - 0.78), M.brass); b.add(new THREE.TorusGeometry(0.06, 0.018, 8, 12, Math.PI / 2).rotateZ(Math.PI).rotateY(-Math.PI / 2).translate(TX, FL + 0.46, TZ - 0.72), M.brass); } cyl(M.brass, TX + 0.2, FL + 1.1, TZ - 0.68, 0.006, 0.45); b.add(new THREE.SphereGeometry(0.03, 8, 6).translate(TX + 0.2, FL + 1.08, TZ - 0.68), c("Knob", "#ece6d8"));
    bx(M.pipe, [PIPE - 0.07, 0, -1.34], [PIPE + 0.07, FL + 0.2, -1.2]); bx(M.pipe, [TX, FL + 0.06, -1.34], [PIPE, FL + 0.18, -1.2]); bx(M.pipe, [PIPE - 0.07, -0.6, -0.97], [PIPE + 0.07, 0, -0.83]);
    { const P = (pts: number[][]) => pts.map(([x, y]) => new THREE.Vector2(x, y));
      b.add(new THREE.LatheGeometry(P([[0, 0.12], [0.22, 0.13], [0.3, 0.22], [0.33, 0.4], [0.35, 0.55], [0.37, 0.58], [0.355, 0.6], [0.33, 0.58], [0.31, 0.45], [0.28, 0.27], [0.2, 0.2], [0, 0.19]]), 32).scale(1.65, 1, 1).translate(0.95, FL, -0.95), c("Tub", "#f0ebe0", { side: THREE.DoubleSide }));
      b.add(new THREE.CylinderGeometry(0.29, 0.29, 0.01, 28).scale(1.6, 1, 1).translate(0.95, FL + 0.42, -0.95), c("Water", "#b8d0d8"));
      cyl(M.brass, 0.45, FL + 0.55, -0.95, 0.015, 0.22); b.add(new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI).rotateY(Math.PI / 2).translate(0.45, FL + 0.77, -0.9), M.brass); } for (const [x, z] of [[0.55, -1.1], [1.35, -1.1], [0.55, -0.8], [1.35, -0.8]]) b.add(new THREE.SphereGeometry(0.04, 8, 6).translate(x, FL + 0.06, z), M.brass);
    bx(lam("qrMirror", () => ({ color: "#a8c0c8", emissive: "#203038" })), [2.48, FL + 1.26, -1.38], [2.82, FL + 1.7, -1.36]); ph(b, kit, "ornate_mirror_01", 2.65, FL + 1.12, -1.36, { h: 0.7 });
    bx(c("Towel", "#d8c8a8"), [2.25, FL + 0.6, -1.37], [2.45, FL + 1.05, -1.33]);
    // a glass shelf under the mirror with a jug and small vases, a brass sconce, a stool with a folded towel
    bx(lam("qrShelf", () => ({ color: "#d8e4e4", emissive: "#203030" })), [2.42, FL + 1.06, -1.38], [2.88, FL + 1.075, -1.26]); for (const sx of [2.46, 2.84]) bx(M.brass, [sx - 0.01, FL + 1.0, -1.38], [sx + 0.01, FL + 1.06, -1.3]);
    ph(b, kit, "jug_01", 2.52, FL + 1.075, -1.32, { h: 0.16 }); ph(b, kit, "ceramic_vase_01", 2.7, FL + 1.075, -1.32, { h: 0.12 }); ph(b, kit, "ceramic_vase_02", 2.8, FL + 1.075, -1.32, { h: 0.1 });
    addLamp(R, [1.6, FL + 1.75, -0.6], { power: 0.8, reach: 2.6, bulb: 0, halo: 0, color: "#fff0d8" });
    // far houses behind the street
    for (let i = 0; i < 6; i++) { const h = 3.2 + rnd(i, 4) * 1.6; b.add(boxGeo(V(-4.8 + i * 0.85, 0, -4.0), V(-4.0 + i * 0.85, h, -3.3)), lam(`qrFar${i % 3}`, () => ({ map: facadeHD(`qrFar${i % 3}`, 1, 4, { wall: ["#a8b08a", "#d0906a", "#e0c890"][i % 3], shutter: "#3e5a44" }) }))); bx(c("Roof", "#7a4436"), [-4.85 + i * 0.85, h, -4.05], [-3.95 + i * 0.85, h + 0.1, -3.25]); }
    addLamp(R, [MH, -0.55, CZ + 0.2], { power: 0.8, reach: 2.6, bulb: 0, halo: 0, color: "#c8e0a0" });
    // the Hanoi signboard on two posts (grows out of the ground on "Hanoi")
    const sg = new Batch(); for (const x of [-0.5, 0.5]) sg.add(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 8).translate(x, 1.2, 0), M.iron);
    sg.add(boxGeo(V(-0.62, 1.92, -0.03), V(0.62, 2.5, 0.03)), lam("qrSignM", () => ({ map: ctex("qrSignT", 640, 300, (g) => enamel(["HANOI 1902", "Quartier français"], 640, 300)({ g } as Pen)) }))); sg.build(this.signG);
    this.signG.position.set(-1.75, 0, -1.25); this.signG.visible = false; R.add(this.signG);
    const pl = (t: THREE.Texture, w: number, h: number, p: V3) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); m.position.set(...p); m.layers.set(NOINK); R.add(m); };
    pl(ctex("qrParis", 256, 320, (g) => parisPic({ g } as Pen)), 0.4, 0.5, [1.9, FL + 1.55, -1.37]);
    // sacks of rats piling at the manhole (faenger)
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(sackGeo(0.85), lam("qrSack", () => ({ color: "#a88a5a" }))); m.position.set(MH - 0.75 + (i % 3) * 0.32 - (Math.floor(i / 3) % 2) * 0.16, Math.floor(i / 3) * 0.26, 0.4 - 0.05 * (i % 2)); m.rotation.y = rnd(i, 7) * 3; m.castShadow = true; m.visible = false; R.add(m); this.sacks.push(m); }
    if (mode === "faenger") { for (const [dx, dz, rz] of [[-0.35, 0, 0.12], [0.35, 0, -0.12], [0, -0.3, 0]] as const) b.add(new THREE.CylinderGeometry(0.018, 0.018, 1.6, 6).rotateX(dz ? 0.2 : 0).rotateZ(rz).translate(-0.95 + dx, 0.8, -0.95 + dz), M.woodL); bx(M.woodL, [-1.4, 0.85, -0.93], [-0.5, 0.88, -0.86]); }
    b.build(R);
    { const L = { ...LADY, jacket: "#b8607a", pants: "#b8607a", dress: "#b8607a" }; this.lady = new Puppet(R, "lady", L, 31, 1, "#2a2230", rsDraw(L, "lady"), 0.62, true); } this.off = new Puppet(R, "official", OFFICIAL, 23, 1, "#2a2230", rsDraw(OFFICIAL, "official"), 0.62, true);
    this.c1 = new Puppet(R, "c1", CATCHER, 11, 1, "#2a2230", rsDraw(CATCHER, "catcher"), 0.62, true); { const C2 = { ...CATCHER, jacket: "#c87a3a", buttons: "#c87a3a" }; this.c2 = new Puppet(R, "c2", C2, 13, 1, "#2a2230", rsDraw(C2, "catcher"), 0.62, true); }
  }
  protected tick(_id: number, f: number) {
    this.motes.tick(f);
    const busy = this.mode === "quer" ? clamp01((f - K.doch + 10) / 50) : 1, n = Math.round(this.eyes.length / 2 * busy);
    this.eyes.forEach((e, i) => { const pair = Math.floor(i / 2); e.visible = pair < n && (f + pair * 7) % 53 > 3; });
    this.drip.forEach((d, i) => { const x = [-3.1, -1.9, 0.4, 1.6][i], t = ((f + i * 13) % 26) / 26; d.position.set(x, -0.7 - 0.5 * t * t, -0.48); });
    const k = this.mode === "quer" ? clamp01((f - K.hanoi + 4) / 7) : 1; this.signG.visible = this.mode === "quer" && f >= K.hanoi - 4; this.signG.scale.set(1, 0.2 + 0.8 * k * (1 + 0.15 * Math.sin(k * Math.PI)), 1);
    const ns = this.mode === "faenger" ? Math.floor(clamp01((f - K.tag) / (K.heraus - K.tag + 10)) * 9) : 0; this.sacks.forEach((s, i) => { s.visible = i < ns; });
  }
  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, cam = (this.mode === "quer" ? querFlight : faengerFlight).cam(f).pos;
    // sewer life: eyes in the dark and rats on the walkway; more and more
        const nr = this.mode === "quer" ? Math.round(30 * clamp01((f - K.wohnen + 10) / 30)) : 30;
    for (let i = 0; i < nr; i++) { const dir = i % 2 ? 1 : -1, x = ((rnd(i, 1) * 7.5 + dir * 0.06 * f) % 7.5 + 7.5) % 7.5 - 4.4, z = -0.95 + 0.4 * rnd(i, 2); rat(out, x, SW, z, 0.44, { run: runPh(f + i, 2), dir: dir as 1 | -1 }); }
    if (this.mode === "quer") this.quer(out, cam, f, light); else this.faenger(out, cam, f, light);
    
    return out;
  }
  private quer(out: Stage, cam: V3, f: number, light: number) {
    const walk = (f - A.quer) * 0.012;
    out.places.push(personAt("fr1", FRENCH, -2.4 + walk, -0.5, { expr: "smile_closed", mode: "stroll", phase: f / 8, light, facing: 1, look: 0.3 }, rsDraw(FRENCH, "french")));
    out.places.push(personAt("fr2", FR2, -3.0 + walk, -0.2, { expr: "smile", mode: "stroll", phase: f / 8 + 2, light, facing: 1, look: 0.3 }, rsDraw(FR2, "official")));
    contact(out, -2.4 + walk, 0, -0.5, 0.6); contact(out, -3.0 + walk, 0, -0.2, 0.6);
    if (f >= K.kanal - 2 && f < K.spuel - 4) card(out, "kanalSign", 640, 200, enamel(["KANALISATION"]), 0.1, -0.08, 0.95, 0.95);
    // flush: swirl in the bowl, a blob runs down the pipe
    if (f >= K.spuel && f < K.spuel + 40) { card(out, `swirl${Math.floor((f - K.spuel) / 2) % 6}`, 256, 256, swirl((f - K.spuel) * 0.4), TX, FL + 0.5, TZ + 0.05, 0.36, true); const u = clamp01((f - K.spuel - 6) / 30); card(out, "blob", 128, 128, (p) => { const g = p.g; g.fillStyle = "rgba(120,160,150,0.9)"; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.fill(); }, PIPE, FL + 0.1 - (FL + 1.5) * u, -1.05, 0.18); }
    // the lady in the bathroom, the rat out of the toilet
    const scared = f >= K.toiletten;
    this.lady.put(out, cam, f, light, [TX - 0.75, FL + 0.18 * hit(f, K.toiletten, 6, 0.5) * 0 + (scared ? 0.12 * Math.abs(Math.sin((f - K.toiletten) / 3)) : 0), TZ + 0.1], { expr: scared ? "shock" : "smile_closed", facing: 1, look: 0.5, noShadow: true, tilt: scared ? -6 : 0 },
      scared ? [TX - 1.0, FL + 1.75, TZ + 0.2] : [TX - 0.55, FL + 1.1, TZ + 0.2], scared ? [TX - 0.5, FL + 1.75, TZ + 0.2] : null);
    contact(out, TX - 0.75, FL, TZ + 0.1, 0.6);
    if (scared && f < K.bringen) card(out, "scream", 320, 200, bubble("IIIH!"), TX - 1.2, FL + 2.0, TZ + 0.2, 0.55);
    if (f >= K.kriechen - 2) { const r = potRat(f); rat(out, r[0], r[1], r[2], 0.4, { dir: -1, fleas: f >= K.bringen - 4, look: f >= K.bringen }); }
    if (f >= K.pest - 2) { const k = clamp01((f - K.pest + 2) / 5), r = potRat(f); card(out, "pest", 640, 300, sign(["PEST!"], "#b8302a", "#f2ead8"), r[0] - 0.02, r[1] + 0.2, r[2] + 0.12, 0.16 * (0.5 + 0.5 * k)); }
  }
  private faenger(out: Stage, cam: V3, f: number, light: number) {
    const pointing = f >= K.schickt - 4 && f < K.tag;
    this.off.put(out, cam, f, light, [MH - 0.9, 0, -0.3], { expr: f >= K.trotzdem ? "nervous" : pointing ? "stern" : "smile_closed", facing: 1, look: 0.5 }, null, pointing ? [MH - 0.35, 0.8, -0.1] : null);
    contact(out, MH - 0.9, 0, -0.3, 0.7);
    // two catchers climb down the shaft one after the other
    const down = (t0: number) => -1.6 * S(t0, t0 + 24, f);
    if (f > K.faenger + 26) this.c1.hide(); else this.c1.put(out, cam, f, light, [MH + 0.05, down(K.faenger), 0.0], { expr: "neutral", facing: 0, noShadow: true }, [MH - 0.25, Math.max(0.03, down(K.faenger) + 0.72), 0.05], [MH + 0.35, Math.max(0.03, down(K.faenger) + 0.72), 0.05]); // hands hang, then hold the rim as he goes down
    if (f > K.faenger + 40) this.c2.hide(); else this.c2.put(out, cam, f, light, [MH + 0.5, Math.min(0, down(K.faenger + 14) + 0.0), 0.25], { expr: "neutral", facing: -1, noShadow: f > K.faenger + 14 }, null, null);
    // sacks come up and pile; the counter runs
    const cnt = Math.round(20114 * clamp01((f - K.zwanzig + 10) / 26) ** 1.5), shown = f < K.zwanzig + 16 ? Math.round(cnt / 137) * 137 : cnt;
    if (f >= K.tag - 4) card(out, `cnt${shown}`, 640, 300, counter(Math.min(20114, shown)), -0.95, 1.32, -0.85, 0.85);
  }
}
