// Place 5, Robert Matthews' study: a nameplate, a coin he shrugs at ("glaubt erst an Zufall"), then he nudges a book
// with a face on its cover over the desk edge: face down on "Gesicht", and again on "gleich wieder" (the tally on the
// board counts). "Die Sache ist" lights a bulb; then slow motion from the side: it does not drop straight (a dashed
// arrow, crossed out), it tips over the edge on "kippt" and turns on "drehen", ghost copies trailing.
// Room x -2.6..2.6, back wall z = -2.2; desk x -0.95..0.5 (right edge x = 0.5), z -0.45..0.35, top at 0.76.
import * as THREE from "three";
import { Batch, V, boxGeo, quad, lam } from "../pigeon/build";
import { ctex } from "../pigeon/paint";
import { NOINK } from "../pigeon/ink";
import type { Outfit, Pen } from "../pigeon/toon";
import type { GradeParams } from "../pigeon/grade";
import { LiveCanvas, RoomWorld, Stage, V3, card, clamp01, contact, floorPool } from "../../lib/room";
import { addLamp } from "../../lib/lamps";
import { flight } from "../../lib/flight";
import { A, PSHOTS, at } from "./shots";
import { Puppet, S, hit, path } from "./puppet";

const K = { physiker: at("Physiker"), matthews: at("Matthews"), glaubt: at("glaubt"), zufall: at("Zufall", 2), buch: at("Buch"), ueber: at("über", 2), schiebt: at("schiebt"),
  landet: at("landet", 2), gesicht: at("Gesicht"), naechsten: at("nächsten"), wieder: at("wieder"), sache: at("Sache"), faellt: at("fällt"), nicht: at("nicht", 2), runter: at("runter"),
  kippt: at("kippt"), dreht: at("drehen") };
const TOP = 0.76, EDGE = 0.5, BW = 0.24, BH = 0.036, BD = 0.17, ME: V3 = [-0.32, -0.26, -0.78], BZ = 0.02;
type Drop = { r: number; p0: number; p1: number; tip: number; s: number };
const D: Drop[] = [
  { r: A.study - 20, p0: K.ueber, p1: K.schiebt + 2, tip: 16, s: 1 },
  { r: K.landet + 30, p0: K.naechsten - 4, p1: K.naechsten + 6, tip: 6, s: 1 },
  { r: K.sache + 6, p0: K.sache + 14, p1: K.kippt - 2, tip: 24, s: 0.12 },
];
const TH1 = -0.8, LAND_T = 0.338, OMEGA = (Math.PI + TH1) / LAND_T;
/** book centre and roll (about z) at frame f */
const bookAt = (f: number): { p: V3; th: number; drop: number; landed: boolean } => {
  let i = 0; while (i + 1 < D.length && f >= D[i + 1].r) i++;
  const d = D[i], x0 = 0.18, x1 = EDGE + 0.016;
  if (f < d.p1) { const u = S(d.p0, d.p1, f); return { p: [x0 + (x1 - x0) * u, TOP + BH / 2, BZ], th: 0, drop: i, landed: false }; }
  const pv = (th: number): V3 => { const rx = x1 - EDGE, ry = BH / 2, c = Math.cos(th), s = Math.sin(th); return [EDGE + rx * c - ry * s, TOP + rx * s + ry * c, BZ]; };
  if (f < d.p1 + d.tip) { const u = (f - d.p1) / d.tip, th = TH1 * u * u; return { p: pv(th), th, drop: i, landed: false }; }
  const c1 = pv(TH1), t = Math.min(LAND_T, ((f - d.p1 - d.tip) / 30) * d.s), landed = ((f - d.p1 - d.tip) / 30) * d.s >= LAND_T;
  const y = c1[1] - 0.5 * t - 4.9 * t * t;
  return { p: [c1[0] + 0.42 * t, landed ? BH / 2 : Math.max(BH / 2, y), BZ], th: landed ? -Math.PI : TH1 - OMEGA * t, drop: i, landed };
};
const landF = (i: number) => D[i].p1 + D[i].tip + Math.ceil((LAND_T / D[i].s) * 30);

export const studyFlight = flight([
  { f: A.study - 12, dur: 0, pos: [1.7, 1.55, 2.5], look: [-0.1, 1.0, -0.6], toPos: [1.3, 1.45, 2.1], fov: 50, blur: 2 },
  { f: K.physiker + 2, dur: 14, pos: [0.12, 1.08, 1.3], look: [-0.34, 1.0, -0.45], toPos: [0.04, 1.08, 1.1], fov: 44, blur: 3 },
  { f: K.glaubt - 4, dur: 12, pos: [0.18, 1.32, 0.95], look: [-0.3, 1.24, -0.6], toPos: [0.12, 1.3, 0.8], fov: 42, blur: 3 },
  { f: K.buch - 6, dur: 12, pos: [1.05, 1.0, 0.75], look: (f) => { const b = bookAt(f).p; return [b[0] - 0.04, b[1] + 0.02, b[2]]; }, toPos: [1.1, 0.92, 0.7], fov: 40, blur: 4 },
  { f: D[0].p1 + D[0].tip - 3, dur: 7, pos: [1.12, 0.36, 0.7], look: (f) => { const b = bookAt(f).p; return [b[0], Math.max(0.04, b[1]), b[2]]; }, fov: 42, blur: 4 },
  { f: K.gesicht - 4, dur: 10, pos: [0.98, 0.2, 0.42], look: [0.7, 0.02, BZ], toPos: [0.94, 0.17, 0.34], fov: 40, blur: 5 },
  { f: K.naechsten - 8, dur: 10, pos: [1.65, 1.42, 1.75], look: [0.05, 0.9, -0.6], toPos: [1.5, 1.38, 1.55], fov: 48, blur: 2 },
  { f: K.sache - 6, dur: 11, pos: [0.1, 1.34, 0.75], look: [-0.32, 1.34, -0.7], toPos: [0.06, 1.34, 0.62], fov: 44, blur: 3 },
  { f: K.faellt - 10, dur: 12, pos: [0.72, 0.86, 1.6], look: [0.52, 0.56, BZ], toPos: [0.7, 0.84, 1.45], fov: 50, blur: 4 },
  { f: K.kippt - 6, dur: 24, pos: [0.7, 1.02, 1.05], look: (f) => { const b = bookAt(f).p; return [b[0] - 0.02, b[1] - 0.04, BZ]; }, toPos: [0.76, 0.86, 0.92], fov: 44, roll: -3, blur: 5 },
], A.pool + 12, [{ f: landF(0), k: 0.6 }, { f: landF(1), k: 0.5 }]);

const shelfBooks = ["#d8503c", "#3f78c8", "#ffd23c", "#5fa85c", "#9a5cb8", "#e8873a", "#2c9a9a", "#f2f0e6"];
const wallTex = () => ctex("stWall", 512, 512, (g) => { g.fillStyle = "#2f8a86"; g.fillRect(0, 0, 512, 512); g.fillStyle = "rgba(255,255,255,0.06)"; for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 28, 512); });
const floorTex = () => ctex("stFloor", 1024, 1024, (g) => { g.fillStyle = "#b8743e"; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#ad6b38" : "#c27e45"; g.fillRect(0, i * 64, 1024, 62); g.fillStyle = "rgba(60,30,10,0.35)"; g.fillRect(0, i * 64 + 62, 1024, 2); g.fillRect(((i * 397) % 900) + 40, i * 64, 2, 64); } });
const rugTex = () => ctex("stRug", 512, 512, (g) => { g.fillStyle = "#b8324a"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#ffd23c"; g.lineWidth = 16; g.strokeRect(30, 30, 452, 452); g.strokeStyle = "#f4e6c4"; g.lineWidth = 6; g.strokeRect(60, 60, 392, 392); });
const coverTex = () => ctex("stCover", 512, 384, (g) => {
  g.fillStyle = "#3f78c8"; g.fillRect(0, 0, 512, 384); g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(256, 200, 140, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = "#1e1a2a"; g.stroke();
  g.fillStyle = "#1e1a2a"; for (const x of [206, 306]) { g.beginPath(); g.arc(x, 180, 20, 0, 7); g.fill(); } g.lineWidth = 12; g.beginPath(); g.arc(256, 230, 58, 0.2, Math.PI - 0.2); g.stroke();
  
});
const backTex = () => ctex("stBack", 512, 384, (g) => { g.fillStyle = "#d8503c"; g.fillRect(0, 0, 512, 384); g.translate(0, 384); g.scale(1, -1); g.fillStyle = "#fffaf0"; g.textAlign = "center"; g.font = "900 96px 'Arial Black', Arial, sans-serif"; g.fillText("PHYSIK", 256, 220, 460); g.font = "bold 40px Arial, sans-serif"; g.fillText("Rückseite", 256, 290); });
const plateTex = () => ctex("stPlate", 640, 140, (g) => { g.fillStyle = "#2a2230"; g.fillRect(0, 0, 640, 140); g.strokeStyle = "#f2b632"; g.lineWidth = 8; g.strokeRect(8, 8, 624, 124); g.fillStyle = "#f2b632"; g.textAlign = "center"; g.font = "900 62px 'Arial Black', Arial, sans-serif"; g.fillText("R. MATTHEWS", 320, 72, 600); g.font = "bold 36px Arial, sans-serif"; g.fillText("PHYSIKER", 320, 116); });
const coinTex = () => ctex("tvCoin", 256, 256, (g) => { g.fillStyle = "#f2b632"; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = "#b9771c"; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.fillStyle = "#b9771c"; g.textAlign = "center"; g.font = "900 140px 'Arial Black', Arial, sans-serif"; g.fillText("1", 128, 178); });
export const PROF: Outfit = { jacket: "#3f5a9c", pants: "#3a3550", boots: "#2b2230", skin: "#ffffff", hat: "bald", coat: "#f4f1ea", glasses: "#2a2230", moustache: "#8a6a5a", tie: "#d8503c", buttons: "#f4e6c4" };
const bubble = (t: string, col = "#fffaf0") => (p: Pen) => { const g = p.g; g.fillStyle = col; g.strokeStyle = "#1e1a2a"; g.lineWidth = 8; g.beginPath(); g.ellipse(160, 80, 148, 66, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(90, 130); g.lineTo(60, 190); g.lineTo(130, 138); g.fill(); g.fillStyle = "#1e1a2a"; g.textAlign = "center"; g.font = "900 60px 'Arial Black', Arial, sans-serif"; g.fillText(t, 160, 102, 270); };
const bulb = (p: Pen) => { const g = p.g; const r = g.createRadialGradient(128, 110, 10, 128, 110, 126); r.addColorStop(0, "rgba(255,240,150,0.9)"); r.addColorStop(1, "rgba(255,240,150,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.fillStyle = "#ffe25a"; g.strokeStyle = "#1e1a2a"; g.lineWidth = 8; g.beginPath(); g.arc(128, 104, 56, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#a8b2c0"; g.fillRect(104, 156, 48, 34); g.strokeRect(104, 156, 48, 34); };
const straight = (p: Pen) => { const g = p.g; g.setLineDash([22, 18]); g.lineWidth = 14; g.strokeStyle = "#fffaf0"; g.beginPath(); g.moveTo(128, 20); g.lineTo(128, 400); g.stroke(); g.setLineDash([]); g.fillStyle = "#fffaf0"; g.beginPath(); g.moveTo(88, 400); g.lineTo(168, 400); g.lineTo(128, 470); g.fill(); g.lineWidth = 26; g.strokeStyle = "#e8322c"; g.lineCap = "round"; g.beginPath(); g.moveTo(40, 180); g.lineTo(216, 340); g.moveTo(216, 180); g.lineTo(40, 340); g.stroke(); };
const turn = (p: Pen) => { const g = p.g; g.lineWidth = 16; g.strokeStyle = "#ffd23c"; g.lineCap = "round"; g.beginPath(); g.arc(256, 256, 200, -2.6, 0.9); g.stroke(); const a = 0.9, x = 256 + 200 * Math.cos(a), y = 256 + 200 * Math.sin(a); g.fillStyle = "#ffd23c"; g.beginPath(); g.moveTo(x + 40 * Math.cos(a), y + 40 * Math.sin(a)); g.lineTo(x - 40 * Math.cos(a), y - 40 * Math.sin(a)); g.lineTo(x - 46 * Math.sin(a), y + 46 * Math.cos(a)); g.fill(); };

export class StudyWorld extends RoomWorld {
  grade: GradeParams = { ky: [0.035, 0.12, 0.29, 0.565, 0.83, 0.955, 1], sat: [1.0, 1.06, 1.0], tintS: [0.02, -0.004], tintM: [0, 0.004], tintH: [-0.01, 0.008], vig: [0.28, 0.36] };
  poolLook = { strength: 0.34, radius: 0.64, shade: [0.5, 0.56, 0.86] as V3, warm: [1.06, 1.0, 0.93] as V3 };
  private book = new THREE.Group(); private ghosts: THREE.Mesh[] = []; private coin = new THREE.Group(); private board: LiveCanvas; private me: Puppet; private lampHead = new THREE.Group();
  constructor() {
    super((_id, f) => studyFlight.cam(f), PSHOTS);
    this.ownLight = { lit: [1.5, 1.34, 1.1], shade: [0.46, 0.5, 0.76], lift: [0.03, 0.035, 0.08], charTint: [1, 1, 1], charShade: 1, charGrad: 0.03, sideTint: [0.94, 0.96, 1.03] };
    this.seedSun(5, -50, 40);
    const b = new Batch(), n = new Batch(), R = this.root, c = (k: string, hex: string) => lam("st" + k, () => ({ color: hex }));
    const M = { floor: lam("stFloorM", () => ({ map: floorTex() })), wall: lam("stWallM", () => ({ map: wallTex() })), wood: c("Wood", "#8a4e2c"), woodL: c("WoodL", "#b8743e"), dark: c("Dark", "#2a2230"), green: c("Green", "#2f8a4a"), gold: c("Gold", "#f2b632"), cream: c("Cream", "#f4ead2"), white: c("White", "#fbf7ee"), red: c("Red", "#d8503c"), sky: c("Sky", "#8fd0ff") };
    const bx = (m: THREE.Material, lo: V3, hi: V3, to = b) => to.add(boxGeo(V(...lo), V(...hi), 0, true), m);
    n.add(quad(V(-2.6, 0, 2.6), V(2.6, 0, 2.6), V(2.6, 0, -2.2), V(-2.6, 0, -2.2), 3, 3), M.floor);
    n.add(quad(V(-2.6, 0, -2.2), V(2.6, 0, -2.2), V(2.6, 3.0, -2.2), V(-2.6, 3.0, -2.2), 6, 3.5), M.wall);
    n.add(quad(V(-2.6, 0, 2.6), V(-2.6, 0, -2.2), V(-2.6, 3.0, -2.2), V(-2.6, 3.0, 2.6), 6, 3.5), M.wall); n.add(quad(V(2.6, 0, -2.2), V(2.6, 0, 2.6), V(2.6, 3.0, 2.6), V(2.6, 3.0, -2.2), 6, 3.5), M.wall);
    bx(M.wood, [-2.6, 0, -2.2], [2.6, 0.12, -2.16]); const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.7), lam("stRugM", () => ({ map: rugTex() }))); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.2, 0.004, -0.2); rug.receiveShadow = true; R.add(rug);
    // bookshelf wall with colourful spines
    for (const x0 of [-2.4, 0.9]) { bx(M.wood, [x0, 0, -2.16], [x0 + 1.4, 2.3, -1.86]); for (let s = 0; s < 5; s++) { const y = 0.12 + s * 0.44; bx(M.woodL, [x0 + 0.04, y, -2.12], [x0 + 1.36, y + 0.03, -1.86]); let x = x0 + 0.06; let i = s * 7 + x0 * 3; while (x < x0 + 1.3) { const w = 0.04 + 0.03 * ((i * 7) % 3) / 2, h = 0.26 + 0.1 * ((i * 5) % 4) / 3; if (x + w > x0 + 1.34) break; bx(c("Bk" + (Math.abs(Math.round(i)) % 8), shelfBooks[Math.abs(Math.round(i)) % 8]), [x, y + 0.03, -2.08], [x + w, y + 0.03 + h, -1.9]); x += w + 0.005; i++; } } }
    // window between the shelves
    bx(M.white, [-0.95, 1.0, -2.2], [0.75, 2.5, -2.16]); n.add(quad(V(-0.88, 1.06, -2.15), V(0.68, 1.06, -2.15), V(0.68, 2.44, -2.15), V(-0.88, 2.44, -2.15)), M.sky); bx(M.white, [-0.12, 1.06, -2.15], [-0.08, 2.44, -2.13]); bx(M.white, [-0.88, 1.72, -2.15], [0.68, 1.76, -2.13]);
    // the tally board hangs in the window bay on the right wall
    this.board = new LiveCanvas(R, 800, 560, 1.0, 0.7, [2.58, 1.6, -0.9]); this.board.mesh.rotation.y = -Math.PI / 2;
    bx(M.wood, [2.56, 1.22, -1.43], [2.6, 1.98, -0.37]);
    // desk
    bx(M.wood, [-0.95, TOP - 0.04, -0.45], [EDGE, TOP, 0.35]); for (const [x, z] of [[-0.9, -0.4], [0.42, -0.4], [-0.9, 0.27], [0.42, 0.27]]) bx(M.wood, [x, 0, z], [x + 0.06, TOP - 0.04, z + 0.06]); bx(M.woodL, [-0.85, 0.3, 0.27], [-0.1, TOP - 0.06, 0.3]);
    // things on the desk: lamp, books, mug, papers, nameplate
    bx(M.green, [-0.85, TOP, -0.36], [-0.69, TOP + 0.03, -0.2]); b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8).translate(-0.77, TOP + 0.2, -0.28), M.gold);
    const lb = new Batch(); lb.add(new THREE.CylinderGeometry(0.03, 0.12, 0.12, 20, 1, true).rotateZ(-0.3), M.green); lb.build(this.lampHead); this.lampHead.position.set(-0.72, TOP + 0.38, -0.25); R.add(this.lampHead);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.3, 1.6) })); glow.rotation.x = Math.PI / 2; glow.rotation.y = 0.3; glow.position.set(0.02, -0.06, 0); glow.layers.set(NOINK); this.lampHead.add(glow);
    for (let i = 0; i < 4; i++) bx(c("Bk" + i, shelfBooks[i]), [-0.62 + 0.01 * i, TOP + i * 0.05, -0.3 + 0.008 * i], [-0.36 - 0.01 * i, TOP + i * 0.05 + 0.048, -0.1 - 0.01 * i]);
    b.add(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 20).translate(0.25, TOP + 0.05, -0.3), M.red); bx(M.white, [-0.2, TOP, -0.2], [0.08, TOP + 0.004, 0.02]); bx(M.cream, [-0.18, TOP + 0.004, -0.14], [0.1, TOP + 0.008, 0.06]);
    const np = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.075), new THREE.MeshBasicMaterial({ map: plateTex() })); np.position.set(-0.45, TOP + 0.05, 0.3); np.rotation.x = -0.35; np.layers.set(NOINK); R.add(np); bx(M.dark, [-0.62, TOP, 0.27], [-0.28, TOP + 0.02, 0.31]);
    // chair back behind him
    bx(M.red, [-0.6, 0.45, -1.05], [-0.04, 1.25, -0.97]);
    // the book: face on the top cover
    const pages = c("Pages", "#f8f0dc"), spine = c("Spine", "#3f78c8");
    const bm = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, BD), [pages, spine, lam("stCoverM", () => ({ map: coverTex() })), lam("stBackM", () => ({ map: backTex() })), pages, pages]); bm.castShadow = true; this.book.add(bm); R.add(this.book);
    const gm = new THREE.MeshBasicMaterial({ color: "#fff2c0", transparent: true, opacity: 0.28, depthWrite: false });
    for (let i = 0; i < 3; i++) { const g = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, BD), gm); g.layers.set(NOINK); g.renderOrder = 2; R.add(g); this.ghosts.push(g); }
    const co = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.006, 28), [M.gold, lam("stCoinM", () => ({ map: coinTex() })), lam("stCoinM", () => ({ map: coinTex() }))]); co.castShadow = true; this.coin.add(co); R.add(this.coin);
    this.me = new Puppet(R, "matthews", PROF, 31, 1, "#e8e2d4");
    addLamp(R, [-0.72, TOP + 0.3, -0.2], { power: 0.6, reach: 1.6, bulb: 0, halo: 0, color: "#ffe2a8" }); addLamp(R, [0.5, 2.5, 0.8], { power: 1.0, reach: 4, bulb: 0, halo: 0, color: "#fff2dc" });
    n.build(R, false); b.build(R);
  }
  protected tick(_id: number, f: number) {
    const bk = bookAt(f), set = (o: THREE.Object3D, q: ReturnType<typeof bookAt>) => { o.position.set(...q.p); o.rotation.set(0, 0.04, q.th); };
    set(this.book, bk); const sq = bk.landed ? Math.exp(-(f - landF(bk.drop)) / 3) : 0; this.book.scale.set(1 + 0.08 * sq, 1 - 0.3 * sq, 1 + 0.08 * sq);
    this.ghosts.forEach((g, i) => { const q = bookAt(f - (i + 1) * 7); g.visible = bk.drop === 2 && f > D[2].p1 + 6 && !bk.landed && q.drop === 2; set(g, q); });
    const cu = clamp01((f - K.glaubt - 2) / 18), h = 4 * cu * (1 - cu); this.coin.visible = f > K.glaubt - 6 && f < K.buch - 4;
    this.coin.position.set(ME[0] + 0.28, 1.0 + 0.42 * h, ME[2] + 0.34); this.coin.rotation.set(Math.PI * 7 * cu + 0.5, 0.5, 0.2);
    this.lampHead.rotation.z = 0.02 * Math.sin(f / 23);
    const n = f >= landF(1) ? 2 : f >= landF(0) ? 1 : 0;
    this.board.redraw("b" + n, (g) => {
      g.fillStyle = "#22403a"; g.fillRect(0, 0, 800, 560); g.fillStyle = "#f4f1ea"; g.textAlign = "center"; g.font = "900 78px 'Arial Black', Arial, sans-serif"; g.fillText("BUCH-TEST", 400, 100, 740);
      g.font = "bold 56px Arial, sans-serif"; g.textAlign = "left"; g.fillText("Gesicht oben:", 50, 240); g.fillText("Gesicht unten:", 50, 380);
      g.strokeStyle = "#ffd23c"; g.lineWidth = 12; g.lineCap = "round"; for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(560 + i * 50, 330); g.lineTo(570 + i * 50, 410); g.stroke(); }
      g.fillStyle = "#ffd23c"; g.font = "bold 64px Arial, sans-serif"; g.fillText("0", 560, 244);
    });
  }
  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, c = studyFlight.cam(f).pos, bk = bookAt(f), d = D[bk.drop];
    const shrug = f > K.zufall - 6 && f < K.buch - 6, eureka = f > K.sache - 2 && f < K.faellt - 8, slow = bk.drop === 2 && f > D[2].p0;
    const ex = f < K.glaubt ? "grin" : shrug ? "smile_closed" : f < K.buch ? "grin" : bk.landed && f < d.p1 + 40 + d.tip ? "shock" : eureka ? "laugh" : slow ? "nervous" : f > D[0].p1 && !bk.landed ? "nervous" : "neutral";
    const push = f > d.p0 - 8 && f < d.p1 + 3, bl: V3 = [bk.p[0] - BW / 2 - 0.03, TOP + 0.03, BZ - 0.02];
    const hr: V3 = push ? bl : shrug ? [ME[0] + 0.42, 1.22, ME[2] + 0.3] : f > K.glaubt - 6 && f < K.zufall ? [ME[0] + 0.28, 1.0, ME[2] + 0.34] : eureka ? [ME[0] + 0.3, 1.5, ME[2] + 0.2] : [ME[0] + 0.3, TOP + 0.03, -0.15];
    const hl: V3 = shrug ? [ME[0] - 0.42, 1.22, ME[2] + 0.3] : [ME[0] - 0.3, TOP + 0.03, -0.12];
    const lean = push ? 0.18 * S(d.p0 - 8, d.p0, f) : 0;
    this.me.put(out, c, f, light, [ME[0] + lean, ME[1] + 0.02 * Math.abs(hit(f, landF(0), 4, 1.3)), ME[2]], { expr: ex, tilt: shrug ? 6 * Math.sin(f / 5) : push ? -6 : 2 * Math.sin(f / 13), look: push || (f > D[0].p1 && f < K.sache) || slow ? 0.8 : 0, facing: push || slow ? 1 : 0, noShadow: true }, hl, hr);
    if (eureka) card(out, "bulb", 256, 256, bulb, ME[0], 1.72 + 0.02 * Math.sin(f / 3), ME[2] + 0.1, 0.32 * Math.min(1, (f - K.sache + 2) / 4), true);
    if (shrug) card(out, "zufall", 320, 200, bubble("ZUFALL?"), ME[0] + 0.42, 1.62, ME[2] + 0.1, 0.42);
    for (const i of [0, 1]) if (f >= landF(i) && f < landF(i) + 16 && bk.drop === i) card(out, "mmpf" + i, 320, 200, bubble("mmpf!"), 0.6, 0.22, BZ + 0.1, 0.22);
    if (f > K.nicht - 6 && f < K.kippt - 4) { const a = Math.min(1, (f - K.nicht + 6) / 6); card(out, "straight", 256, 480, straight, EDGE + 0.12, 0.36, BZ + 0.1, 0.22 * a); }
    if (f > K.dreht - 22) card(out, "turn", 512, 512, turn, bk.p[0], bk.p[1], BZ + 0.12, 0.34 * Math.min(1, (f - K.dreht + 22) / 6), false, -0.02 * (f - K.dreht));
    contact(out, ME[0], 0, ME[2], 0.6); contact(out, -0.22, 0, -0.05, 1.7); if (bk.p[1] < 0.6) contact(out, bk.p[0], 0.002, BZ, 0.12 + 0.18 * (1 - bk.p[1] / 0.6));
    floorPool(out, -0.2, 0, -0.1, 2.6, "255,220,160", 0.3);
    void path;
    return out;
  }
}
