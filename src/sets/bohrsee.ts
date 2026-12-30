// Ort „bohrsee“: der See aus see.ts mit Bohrturm, Arbeitsdeck, Lastkähnen, Kanal, abrutschendem Ufer, Reiher und einem Krater unter dem Wasser.
// Gebaut für Lake Peigneur (docs/WASSER.md 3): breiter, flacher Wirbel ohne Trichter. Alle Maße sind Bühnenmaße, keine historischen.
import * as THREE from "three";
import { Batch, V, prop } from "../videos/pigeon/build";
import { ctex, rng } from "../videos/pigeon/paint";
import { twoTone } from "../videos/pigeon/shade";
import { V3 } from "../lib/room";
import { schwimmt, stand, wasser, type Verlauf } from "../lib/wasser";
import { Tropfen, Wasserflaeche, linien, setze, type Koerper } from "../lib/wasserflaeche";
import { holz, matt, metall, platte } from "../lib/raumbild";
import { KAHN, SEE_SONNE, STEG, baueSee, kahn, seeBoden } from "./see";
import { Gischt, Reiher, Ringe, Strombahn, deckel, gruppe, k01, kiste, misch, sanft, schild, stab } from "./bauteile";
import { PlaceDef, PlaceWorld } from "./place";

const FPS = 30, MITTE = { x: 0, z: -6 }, KANAL = { z: -6, halb: 3.4, lippe: 33 }, LEER = -15.5;
export const BOHR_WIRBEL = { ...MITTE, radius: 17, kern: 4.4, mulde: 1.25, tempo: 4.6, sog: 0.34, sinn: -1 as const };
const TURM = { x: 1.2, z: -5 }, DECK = { x: -4.2, z: -1 }, KAHN1 = { x: 4.6, z: -1.5, dreh: 0.35 }, KAHN2 = { x: 1.5, z: -13, dreh: -0.5 }, SCHOLLE = { x: -15.5, z: 5.5 }, BOOT = { x: 1.2, z: 9.4 };
export const PAPIER = { x: 2.6, z: 1.5 };
export const REIHER_ORT = { x: -1.35, z: 14.35 };
/** Kraterform: steile Schüssel mit Stufen, zum Kanal hin weiter offen. 0 außen, 1 in der Mitte */
const schuessel = (x: number, z: number) => { const a = Math.atan2(z - MITTE.z, x - MITTE.x), r = Math.hypot(x - MITTE.x, z - MITTE.z) / (17.5 + 16.5 * Math.exp(-((a / 0.34) ** 2)) + 0.9 * Math.sin(5 * a + 1) + 0.5 * Math.sin(11 * a)); if (r >= 1) return 0; const u = 1 - r, s = u * 3.2; return k01(0.82 * sanft(u * 1.35) + 0.18 * (Math.floor(s) + sanft((s % 1) * 2.2)) / 3.2); };
export const bohrBoden = (x: number, z: number) => {
  let y = seeBoden(x, z) - 13 * schuessel(x, z); const dz = Math.abs(z - KANAL.z);
  if (x > KANAL.lippe - 1 && x < 150) { // Kanal mit Dämmen, die in den See ragen
    const an = sanft((x - KANAL.lippe + 1) / 2), damm = 0.75 * an - 4 * k01((dz - 8.5) / 5) * (1 - k01((x - 42) / 6)); if (dz > KANAL.halb && dz < 13) y = Math.max(y, damm - 2.9 * (1 - sanft((dz - KANAL.halb + 0.3) / 1.6)));
    if (dz <= KANAL.halb + 1.2) y = Math.min(y, misch(-2.3, 0.7, sanft((dz - KANAL.halb + 0.4) / 1.6)));
  }
  return y;
};

const turm = () => gruppe((b) => {
  const rot = matt("#e2452f"), weiss = matt("#f6eee0"), stahl = matt("#6a7390"), deck = holz("#cf9450", 6), gelb = matt("#f2b632"), H = 12.5, U = 1.75, O = 0.5, y0 = 1.6, ecke = (i: number, y: number): V3 => { const q = misch(U, O, (y - y0) / H); return [[-1, 1, 1, -1][i] * q, y, [-1, -1, 1, 1][i] * q]; };
  for (const x of [-2.7, 0, 2.7]) for (const z of [-2.7, 2.7]) stab(b, [x, -4, z], [x, 1.4, z], 0.17, stahl);
  kiste(b, [-3.3, 1.25, -3.3], [3.3, 1.6, 3.3], stahl); kiste(b, [-3.3, 1.6, -3.3], [3.3, 1.68, 3.3], deck);
  for (const s of [-1, 1]) { for (const h of [2.15, 2.6]) { stab(b, [-3.2, h, s * 3.2], [3.2, h, s * 3.2], 0.045, gelb); stab(b, [s * 3.2, h, -3.2], [s * 3.2, h, 3.2], 0.045, gelb); } for (let i = -3; i <= 3; i += 1.5) { stab(b, [i * 1.066, 1.6, s * 3.2], [i * 1.066, 2.6, s * 3.2], 0.05, gelb); stab(b, [s * 3.2, 1.6, i * 1.066], [s * 3.2, 2.6, i * 1.066], 0.05, gelb); } }
  const n = 6; for (let k = 0; k < n; k++) { const a = y0 + (H * k) / n, c = y0 + (H * (k + 1)) / n, m = k % 2 ? weiss : rot; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; stab(b, ecke(i, a), ecke(i, c), 0.13, m); stab(b, ecke(i, c), ecke(j, c), 0.085, m); stab(b, ecke(i, a), ecke(j, c), 0.06, m); stab(b, ecke(j, a), ecke(i, c), 0.06, m); } }
  kiste(b, [-0.8, y0 + H, -0.8], [0.8, y0 + H + 0.35, 0.8], gelb); stab(b, [0, y0 + H, 0], [0, y0 + H + 1.6, 0], 0.05, stahl); b.add(new THREE.BoxGeometry(0.9, 0.5, 0.05).translate(0.48, y0 + H + 1.3, 0), rot);
  stab(b, [0, -4, 0], [0, y0 + H, 0], 0.09, stahl); kiste(b, [-0.35, 6.2, -0.35], [0.35, 7.3, 0.35], gelb);
  kiste(b, [-3, 1.68, -2.9], [-1.5, 3.4, -1.4], weiss); kiste(b, [-3.15, 3.4, -3.05], [-1.35, 3.58, -1.25], rot); kiste(b, [-2.65, 2.35, -1.42], [-1.9, 3.0, -1.36], matt("#2f6fa8"));
  for (let i = 0; i < 4; i++) stab(b, [2.05 + i * 0.24, 1.8, -2.4], [2.05 + i * 0.24, 1.8, 2.2], 0.1, metall("#8f9ab0"));
});
const deck = () => gruppe((b) => {
  const stahl = matt("#5d6684"), gelb = matt("#f2b632"), rot = matt("#e2452f"), blau = matt("#3f86c0");
  kiste(b, [-3, 0.05, -2.2], [3, 0.75, 2.2], stahl); kiste(b, [-3.05, 0.75, -2.25], [3.05, 0.86, 2.25], holz("#cf9450", 5)); for (const x of [-2.4, -0.8, 0.8, 2.4]) b.add(new THREE.TorusGeometry(0.26, 0.1, 8, 18).translate(x, 0.45, 2.28), matt("#2e2b3d"));
  kiste(b, [-2.7, 0.86, -1.8], [-1.2, 2.5, -0.2], matt("#f6eee0")); kiste(b, [-2.85, 2.5, -1.95], [-1.05, 2.68, -0.05], blau); kiste(b, [-1.23, 1.5, -1.4], [-1.16, 2.1, -0.6], blau);
  stab(b, [1.4, 0.86, 0], [1.4, 3.6, 0], 0.17, gelb); stab(b, [1.4, 3.4, 0], [-1.4, 5.2, 0.6], 0.11, gelb); stab(b, [1.4, 3.6, 0], [2.5, 2.9, -0.2], 0.09, gelb); kiste(b, [2.1, 2.3, -0.5], [2.9, 2.95, 0.2], rot); stab(b, [-1.4, 5.2, 0.6], [-1.4, 3.4, 0.6], 0.025, stahl); kiste(b, [-1.75, 2.9, 0.25], [-1.05, 3.4, 0.95], rot);
  for (const [x, z, f] of [[0.2, 1.3, "#e2452f"], [-0.5, 1.4, "#3f86c0"], [0.3, -1.3, "#f2b632"]] as const) b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 20).translate(x, 1.26, z), matt(f));
});
const boot = () => gruppe((b) => {
  const s = new THREE.Shape(); s.moveTo(-1.9, -0.85); s.lineTo(1.1, -0.85); s.quadraticCurveTo(2.1, -0.6, 2.6, 0); s.quadraticCurveTo(2.1, 0.6, 1.1, 0.85); s.lineTo(-1.9, 0.85); const inn = s.clone(), loch = new THREE.Path(); loch.moveTo(-1.75, -0.7); loch.lineTo(1.05, -0.7); loch.quadraticCurveTo(1.9, -0.5, 2.3, 0); loch.quadraticCurveTo(1.9, 0.5, 1.05, 0.7); loch.lineTo(-1.75, 0.7); inn.holes.push(loch);
  b.add(platte(inn, 0.62).rotateX(Math.PI / 2).translate(0, 0.72, 0), matt("#f3e3c2")); b.add(platte(s, 0.16).rotateX(Math.PI / 2).scale(0.97, 1, 0.95).translate(0, 0.3, 0), matt("#c98a4a")); for (const r of [inn]) b.add(platte(r, 0.12).rotateX(Math.PI / 2).scale(1.02, 1, 1.05).translate(0, 0.76, 0), matt("#2f86a8"));
  for (const x of [-1.2, 0.9]) kiste(b, [x - 0.14, 0.44, -0.72], [x + 0.14, 0.52, 0.72], matt("#a86a3a")); kiste(b, [-2.2, 0.35, -0.2], [-1.85, 1.05, 0.2], matt("#4a4f66"));
});
const scholle = () => gruppe((b) => {
  b.add(new THREE.CylinderGeometry(4.6, 3.4, 3.2, 40).scale(1, 1, 0.75).translate(0, -1.05, 0), matt("#9a6a44")); b.add(new THREE.CylinderGeometry(4.75, 4.6, 0.34, 40).scale(1, 1, 0.75).translate(0, 0.6, 0), matt("#79b84a"));
  for (const [n, x, z, h] of [["tree_oak", -2.4, -1.2, 6.2], ["tree_default", 2.6, -1.4, 5], ["tree_fat", 3, 1, 3.6], ["plant_bush", -1.2, 1.9, 1.1], ["plant_bush", 1.2, 2, 0.9]] as const) prop(b, {}, n, x, 0.72, z, h, x);
  kiste(b, [-1.1, 0.76, -1.2], [1.1, 2.5, 0.5], matt("#f1dcae")); const d = new THREE.Shape([new THREE.Vector2(-1.4, 2.45), new THREE.Vector2(1.4, 2.45), new THREE.Vector2(0, 3.6)]); b.add(platte(d, 2.1).translate(0, 0, -1.4), matt("#d8503c")); kiste(b, [-0.35, 0.76, 0.48], [0.35, 1.95, 0.56], matt("#8a5b3c")); kiste(b, [0.55, 1.35, 0.48], [0.95, 1.85, 0.55], matt("#3f86c0"));
});
const blatt = () => twoTone(new THREE.MeshLambertMaterial({ map: ctex("bsBlatt", 512, 694, (g) => { g.fillStyle = "#fff6df"; g.fillRect(0, 0, 512, 694); g.fillStyle = "#d8402c"; g.fillRect(36, 40, 440, 96); g.fillStyle = "#fff6df"; g.font = '900 58px "Arial Rounded MT Bold", Arial, sans-serif'; g.textAlign = "center"; g.fillText("PROTOKOLL", 256, 110); g.fillStyle = "#8c86a6"; for (let k = 0; k < 9; k++) g.fillRect(44, 180 + k * 52, k % 3 === 2 ? 270 : 424, 17); }) }));
const papier = () => gruppe((b) => { const m = blatt(); for (let i = 0; i < 7; i++) { const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.12 * Math.sin(i * 3), Math.PI + 0.75 * Math.sin(i * 2.3), 0.12 * Math.cos(i * 2))).setPosition(Math.sin(i * 2.4) * 0.95, 0.06 + i * 0.03, Math.cos(i * 1.7) * 0.7); b.add(new THREE.BoxGeometry(0.62, 0.015, 0.84), matt("#fff6df"), M); b.add(new THREE.PlaneGeometry(0.61, 0.83).rotateX(-Math.PI / 2).translate(0, 0.012, 0), m, M); } });

type Teile = { wasser: Wasserflaeche; kanal: Wasserflaeche; tropfen: Tropfen; turm: THREE.Group; deck: THREE.Group; kahn: THREE.Group; kahn2: THREE.Group; boot: THREE.Group; scholle: THREE.Group; reiher: Reiher; ringe: Ringe; fall: Strombahn; gischt: Gischt; brodel: Gischt; papier: THREE.Group };
const build = (w: PlaceWorld) => {
  const schlamm = new THREE.Color("#8f6a4c"), tief = new THREE.Color("#5f4338"), hell = new THREE.Color("#b08a62");
  baueSee(w, { boden: bohrBoden, grund: (x, z, y, c) => { if (y > -0.22) return; const r = Math.hypot(x - MITTE.x, z - MITTE.z), a = Math.atan2(z - MITTE.z, x - MITTE.x), rinne = Math.sin(a * 23 + 2 * Math.sin(r * 0.5)) > 0.72; c.copy(y > -0.7 ? hell : schlamm).lerp(tief, k01((-y - 3) / 9)); if (rinne) c.multiplyScalar(0.82); else if (Math.sin(r * 1.7 + 2 * Math.sin(a * 3)) > 0.75) c.lerp(hell, 0.35); } });
  const R = w.root, P = w.parts; R.remove(P.tropfen); R.add((P.tropfen = new Tropfen(360))); const add = <K extends keyof Teile>(k: K, o: Teile[K]) => { P[k] = o; R.add(o); return o; };
  R.add(deckel(P.wasser as THREE.Mesh));
  const k = add("kanal", new Wasserflaeche({ X: linien(KANAL.lippe, 150, KANAL.lippe, 0.5, 0.03), Z: linien(KANAL.z - 4.4, KANAL.z + 4.4, KANAL.z, 0.35, 0), boden: bohrBoden, zeichnung: { stufen: [0.8, 2.6], spiegelung: 0.3 } })); R.add(deckel(k));
  add("turm", turm()); add("deck", deck()); add("kahn2", kahn("#2f86c8")); add("boot", boot()); add("scholle", scholle()); add("reiher", new Reiher()); add("ringe", new Ringe()); add("fall", new Strombahn(26, "Fall", ["#3fbccb", "#e8f8f6", "#1b8fae"], [2.6, 6])); add("gischt", new Gischt(150)); add("brodel", new Gischt(26)); add("papier", papier());
  const b = new Batch(); schild(b, "Meer", ["ZUM", "MEER ➜"], 38.6, 2.5, KANAL.z - 5.4, 2.9, 1.7, "#2f6fa8", -0.62);
  // Vorderes Ufer: Grasbüschel und Blumen, sonst liegt im Hochformat unten eine leere grüne Fläche
  const gr = [matt("#4fa83c"), matt("#3b8f3a"), matt("#7cc64a")], bl = [matt("#ffffff"), matt("#f7c531"), matt("#e2574a")], r = rng(19);
  for (let i = 0; i < 230; i++) { const x = -7.5 + r() * 15, z = 18.4 + r() * 8.2, y = bohrBoden(x, z), g = 0.6 + r() * 0.7; if (y < 0.3) continue; for (let k = 0; k < 5; k++) { const w = (k - 2) * 0.32 + r() * 0.15, h = g * (0.2 + 0.1 * r()); b.add(new THREE.ConeGeometry(0.028 * g, h, 5).translate(0, h / 2, 0).rotateZ(-w).translate(x + 0.03 * (k - 2), y - 0.01, z + 0.03 * (r() - 0.5)), gr[(i + k) % 3]); }
    if (i % 4 === 0) { const h = 0.2 + 0.12 * r(), m = bl[(i / 4) % 3]; stab(b, [x + 0.1, y, z], [x + 0.12, y + h, z], 0.01, gr[1], 5); for (let k = 0; k < 5; k++) b.add(new THREE.SphereGeometry(0.03, 8, 6).translate(x + 0.12 + 0.04 * Math.cos(k * 1.257), y + h + 0.04 * Math.sin(k * 1.257), z), m); b.add(new THREE.SphereGeometry(0.024, 8, 6).translate(x + 0.12, y + h, z + 0.02), bl[(i / 4) % 3 === 1 ? 2 : 1]); } }
  b.build(R);
};

type Zug = { x: number; z: number; dreh: number; ab: number; nick: number };
/** Weg eines Dings in den Wirbel: Spirale um die Mitte, am Ende kippt es und geht unter. u = 0..1 */
const strudel = (s: { x: number; z: number; dreh?: number }, u: number, runden: number): Zug => { const a0 = Math.atan2(s.z - MITTE.z, s.x - MITTE.x), r0 = Math.hypot(s.x - MITTE.x, s.z - MITTE.z), q = k01(u), a = a0 - runden * Math.PI * 2 * q ** 1.4, r = misch(r0, 1.1, sanft(q) * 0.6 + 0.4 * q), t = k01((q - 0.52) / 0.48); return { x: MITTE.x + Math.cos(a) * r, z: MITTE.z + Math.sin(a) * r, dreh: (s.dreh ?? 0) + (a0 - a) * 1.15, ab: 9 * t * t, nick: 0.75 * sanft(t * 1.4) }; };
const lies = (w: PlaceWorld, id: number) => (n: string) => { const e = w.effectAt(id, n); return e === null ? null : e / FPS; };
export const bohrWasser = (w: PlaceWorld, id: number) => {
  const ab = lies(w, id), wi = ab("wirbel"), an = ab("wirbel_voll"), leert = ab("leert"), leer = ab("leer"), voll = ab("fuellt"), fast = ab("fast_voll");
  const staerke: Verlauf = an !== null ? 1 : wi !== null ? [[wi, 0], [wi + 0.8, 0.4], [wi + 2.2, 1]] : 0;
  const pegel: Verlauf = leert !== null ? [[leert, -2], [leert + 1.5, LEER]] : voll !== null ? [[voll, LEER], [voll + 1.7, -0.6], [voll + 2.1, 0]] : fast !== null ? [[fast, -4], [fast + 1, 0]] : leer !== null ? LEER : 0;
  return wasser("see", { pegel, wellen: { hoehe: leer !== null && voll === null ? 0.02 : 0.055 }, wirbel: an !== null || wi !== null ? [{ ...BOHR_WIRBEL, staerke }] : [] });
};
const bootHub = (w: PlaceWorld, id: number, t: number) => stand(bohrWasser(w, id), t).flaeche(BOOT.x, BOOT.z).y + 0.06 * Math.sin(t * 2.1);
let jetzt = { id: 1, f: 0 };

export const bohrsee: PlaceDef = {
  key: "bohrsee",
  about: "See mit Bohrturm, Arbeitsdeck, zwei Lastkähnen, Ruderboot, Reiher, Kanal mit Wasserfall und Krater unter dem Wasser. Kann leer laufen und sich wieder füllen. Gebaut für Lake Peigneur.",
  build, sonne: SEE_SONNE, sun: [-105, 38], cam: { box: false, beats: false },
  angles: {
    turm: { pos: [0.9, 1.5, 21], look: [0.1, 4.6, -4], fov: 44, focus: [-1.5, 1, 14.3], blur: 1, note: "vom flachen Ufer: Reiher vorn, Bohrturm dahinter" },
    wirbel: { pos: [0, 19, 25], look: [0, -0.6, -5.5], fov: 44, focus: [0, 0, -6], blur: 0, note: "von oben auf den Wirbel" },
    krater: { pos: [-0.5, 8.5, 22], look: [0, -5.2, -5], fov: 50, focus: [0, -5, -5], blur: 0, note: "über die Kante in den leeren See" },
    kanal: { pos: [17, 1.4, 5.5], look: [33, -2.6, -6], fov: 46, focus: [33, -3, -6], blur: 0, note: "aus dem Krater auf den Kanal, der hineinfällt" },
    ufer: { pos: [0.2, 2.35, 24.4], look: [-0.4, 1.75, 17], fov: 38, focus: [-0.5, 1.5, 18.2], blur: 3, note: "Leute am Ufer, See dahinter" },
  },
  marks: {
    boot_l: { x: BOOT.x - 0.75, z: BOOT.z, y: 0.3, note: "im Boot links" }, boot_r: { x: BOOT.x + 0.65, z: BOOT.z - 0.05, y: 0.3, note: "im Boot rechts" },
    ...Object.fromEntries([[-2.6, 17.1], [-1.75, 17.9], [-0.85, 17.2], [0.05, 17.9], [0.95, 17.2], [1.75, 18.0], [-0.55, 18.7]].map(([x, z], i) => [`ufer_${i + 1}`, { x, z, y: seeBoden(x, z), note: "am Ufer im Gras" }])),
    vorn_1: { x: 1.35, z: 20.4, y: seeBoden(1.35, 20.4), note: "am Ufer, näher" }, vorn_2: { x: -0.1, z: 20.9, y: seeBoden(-0.1, 20.9), note: "am Ufer, näher" },
  },
  effects: { turm: "Bohrturm kippt und versinkt in zwei Sekunden", turm_steht: "Bohrturm steht", turm_wackelt: "Bohrturm ruckt und neigt sich", blasen: "Blasen und Ringe, wo der Turm war", boot: "Ruderboot liegt im Wasser", flotte: "Arbeitsdeck und zwei Lastkähne", ufer: "Uferstück mit Haus ist da", wirbel: "Wirbel wächst", wirbel_voll: "Wirbel ist von Anfang an da", deck_weg: "Arbeitsdeck strudelt hinein", kahn_weg: "Lastkähne strudeln hinein", ufer_weg: "Uferstück rutscht hinein", leert: "der See läuft leer", leer: "leerer Krater", kanal: "Kanal stürzt in den Krater", fuellt: "der See füllt sich", taucht_auf: "Kahn schießt hoch", kahn_da: "Kahn mit rotem Streifen schwimmt", treibt: "Kahn treibt vorbei", reiher: "Reiher steht im flachen Wasser", schaut: "Reiher schaut zur leeren Stelle", beine: "Reiher schaut auf seine Beine", landet: "Reiher landet auf dem Kahn", papier: "Bohrprotokolle liegen im Krater" , tropfen: "ein Tropfen fällt ins Wasser" },
  floor: (w, x, z) => (Math.abs(z - BOOT.z) < 0.6 && Math.abs(x - BOOT.x) < 2 ? bootHub(w, jetzt.id, jetzt.f / FPS) : 0),
  tick: (w, id, f) => {
    jetzt = { id, f }; const t = f / FPS, P = w.parts as unknown as Teile, ab = lies(w, id), seit = (n: string) => { const a = ab(n); return a === null ? null : t - a; }, W = bohrWasser(w, id), S0 = stand(W, t), sp: Parameters<Tropfen["zeige"]>[0] = [], koerper: Koerper[] = [];
    for (const k of ["turm", "deck", "kahn", "kahn2", "boot", "scholle", "reiher", "fall", "gischt", "brodel", "papier"] as const) P[k].visible = false;
    let ringOrt: V3 | null = null, ringT = 0;
    // ---- Bohrturm
    const tu = seit("turm"), wa = seit("turm_wackelt"), bl = seit("blasen");
    if (tu !== null || wa !== null || ab("turm_steht") !== null) {
      const u = tu ?? 0, kipp = tu !== null ? 0.1 + 0.34 * sanft(u / 1.5) : wa !== null && wa > 0 ? 0.2 * sanft(wa / 0.9) + 0.03 * Math.exp(-wa * 1.6) * Math.sin(wa * 22) : 0, ab0 = tu !== null ? 0.4 + 19 * k01((u - 0.25) / 1.55) ** 1.9 : 0.9 * sanft((wa ?? 0) / 1);
      P.turm.visible = ab0 < 19; P.turm.position.set(TURM.x, -ab0, TURM.z); P.turm.rotation.set(0.05 * kipp, 0.35, -kipp, "YXZ");
      if (P.turm.visible) koerper.push({ x: TURM.x, z: TURM.z, laenge: 6, breite: 6, dreh: 0.35, schaum: tu !== null ? 0.55 : 0.2 });
      if (tu !== null) { for (const [a, n, h] of [[0.35, 40, 5], [0.95, 46, 7], [1.5, 60, 9]]) sp.push({ ort: [TURM.x, 0.1, TURM.z], ab: t - u + a, zahl: n, hoch: h, weit: 4.2, groesse: 0.17, saat: n }); if (u > 1.5) { ringOrt = [TURM.x, 0, TURM.z]; ringT = u - 1.5; } }
      P.brodel.zeige([TURM.x, 0.05, TURM.z], [3.4, 3.4], 0.5, t, tu !== null ? sanft((u - 0.3) / 0.4) * (1 - 0.75 * sanft((u - 2) / 1.6)) : 0);
    }
    if (bl !== null) { ringOrt = [TURM.x, 0, TURM.z]; ringT = (bl % 2.6) + 0.3; P.brodel.zeige([TURM.x, 0.05, TURM.z], [1.6, 1.6], 0.34, t, 0.9); }
    P.ringe.zeige(ringOrt, ringT, 8);
    // ---- was im Wirbel verschwindet
    const schwimmend = (g: THREE.Group, s: { x: number; z: number; dreh: number }, weg: number | null, D: number, runden: number, tiefgang: number, l: number, b: number, vor = 0) => {
      const m = weg !== null ? strudel(s, (weg + vor) / D, runden) : { ...s, ab: 0, nick: 0 }; if (m.ab > 8.5) return m; g.visible = true; const L = schwimmt(S0, m.x, m.z, m.dreh, { laenge: l, breite: b, tiefgang }); setze(g, { ...L, pos: [L.pos[0], L.pos[1] - m.ab, L.pos[2]], nick: L.nick + m.nick }); if (m.ab < 1.5) koerper.push({ x: m.x, z: m.z, dreh: m.dreh, laenge: l * 0.86, breite: b, schaum: 0.24 }); return m;
    };
    const platsch = (m: Zug, wann: number | null, saat: number) => { if (wann !== null && wann > 0) sp.push({ ort: [m.x, S0.flaeche(m.x, m.z).y, m.z], ab: t - wann, zahl: 50, hoch: 6, weit: 3, groesse: 0.15, saat }); };
    if (ab("flotte") !== null) {
      const dw = seit("deck_weg"), kw = seit("kahn_weg"); schwimmend(P.deck, { ...DECK, dreh: 0.2 }, dw !== null && dw > 0 ? dw : null, 1.5, 0.55, 0.35, 6, 4.4); if (dw !== null) platsch(strudel(DECK, 0.75, 0.55), dw - 0.95, 5);
      const k = kw !== null && kw > 0 ? kw : null; schwimmend(P.kahn, KAHN1, k, 1.75, 0.7, KAHN.tiefgang, KAHN.laenge, KAHN.breite); schwimmend(P.kahn2, KAHN2, k, 1.95, 0.6, KAHN.tiefgang, KAHN.laenge, KAHN.breite); if (kw !== null) { platsch(strudel(KAHN1, 0.75, 0.7), kw - 1.2, 6); platsch(strudel(KAHN2, 0.75, 0.6), kw - 1.4, 7); }
    }
    if (ab("ufer") !== null) { const u = k01((seit("ufer_weg") ?? -1) / 1.7), q = u * u; P.scholle.visible = true; P.scholle.position.set(SCHOLLE.x + 7.5 * q, -7.5 * q ** 1.6 + 0.1 * Math.sin(t * 40) * (u > 0 && u < 0.5 ? 1 : 0), SCHOLLE.z - 4.5 * q); P.scholle.rotation.set(-0.25 * q, 0.3 + 0.5 * q, -0.5 * sanft(u)); koerper.push({ x: P.scholle.position.x, z: P.scholle.position.z, laenge: 8.6, breite: 6.4, dreh: 0.3, schaum: 0.3 + u }); if (u > 0.25) sp.push({ ort: [SCHOLLE.x + 5, 0, SCHOLLE.z - 1], ab: t - (seit("ufer_weg")! - 0.45), zahl: 60, hoch: 7, weit: 5, groesse: 0.19, saat: 9 }); }
    // ---- Kahn: taucht auf, schwimmt, treibt vorbei
    let K = { x: 0, z: 0, y: 0, dreh: 0 }; const ta = seit("taucht_auf"), tr = seit("treibt");
    if (ta !== null || tr !== null || ab("kahn_da") !== null) {
      const o = tr !== null ? { x: 5.4 - 0.95 * tr, z: 7.2, dreh: 0.1 + 0.03 * tr } : ab("kahn_da") !== null ? { x: -5.5, z: -7, dreh: 0.3 } : { x: 0.3, z: 1.5, dreh: 0.42 }, h = ta === null ? 0 : ta < 0 ? -9 : ta < 0.3 ? misch(-7, 2.3, 1 - (1 - ta / 0.3) ** 2) : 2.3 * Math.exp(-(ta - 0.3) * 2.6) * Math.cos((ta - 0.3) * 6.4), L = schwimmt(S0, o.x, o.z, o.dreh, KAHN);
      P.kahn.visible = h > -6.9; setze(P.kahn, { ...L, pos: [L.pos[0], L.pos[1] + h, L.pos[2]], nick: L.nick + (ta === null || ta < 0 ? 0 : 0.5 * Math.exp(-ta * 2) * Math.cos(ta * 6)), roll: L.roll + (ta === null || ta < 0 ? 0 : 0.18 * Math.exp(-ta * 1.3) * Math.sin(ta * 7)) }); K = { ...o, y: L.pos[1] + h };
      if (h < 1 && h > -2) koerper.push({ x: o.x, z: o.z, dreh: o.dreh, laenge: 5.6, breite: KAHN.breite, schaum: ta !== null && ta > 0 && ta < 2 ? 0.6 : 0.2 }); if (ta !== null && ta > 0) { sp.push({ ort: [o.x, 0, o.z], ab: t - ta, zahl: 90, hoch: 9, weit: 4.6, groesse: 0.15, saat: 11 }); P.ringe.zeige([o.x, 0, o.z], ta - 0.25, 9); }
    }
    if (ab("boot") !== null) { P.boot.visible = true; P.boot.position.set(BOOT.x, bootHub(w, id, t) - 0.02, BOOT.z); P.boot.rotation.set(0, 0.06, 0.03 * Math.sin(t * 1.8)); koerper.push({ x: BOOT.x, z: BOOT.z, dreh: 0, laenge: 4, breite: 1.6, schaum: 0.2 }); }
    // ---- Kanal und Wasserfall
    const fu = seit("fuellt"), kn = seit("kanal"), F = P.wasser; F.stimmung(w.lightOf(id)); P.kanal.stimmung(w.lightOf(id));
    const rueck = kn !== null || fu !== null; P.kanal.zeige(wasser("fluss", { pegel: -0.28, stroemung: { richtung: rueck ? 180 : 0, tempo: rueck ? 5 : 0.7 }, wellen: { richtung: rueck ? 180 : 0, hoehe: 0.05 } }), t, { sonne: V(...SEE_SONNE) }); const Y = S0.pegel; P.kanal.visible = Y < -0.5 || rueck;
    if (rueck && Y < -0.6) { P.fall.visible = true; const ziel = Math.max(Y, bohrBoden(28, KANAL.z)), weit = 4.6; P.fall.setze((u) => { const v = u * 1.12 - 0.12, x = v < 0 ? KANAL.lippe - v * 8 : KANAL.lippe + 0.1 - weit * v ** 0.62, y = v < 0 ? -0.2 : -0.2 + (ziel + 0.2) * v ** 1.5, h = KANAL.halb * (v < 0 ? 0.96 : 0.96 - 0.12 * v) + 0.12 * Math.sin(u * 9 + t * 5); return [[x, y, KANAL.z - h], [x, y, KANAL.z + h]]; }, t * 9); P.gischt.zeige([KANAL.lippe - weit, ziel + 0.2, KANAL.z], [2.2, 3.4], 0.5, t, 1); }
    // ---- Reiher
    const re = seit("reiher"), la = seit("landet");
    if (re !== null || la !== null) {
      const R = P.reiher; R.visible = true; R.scale.setScalar(1.12); const zu = f % 97 < 4;
      if (la !== null && la >= -1.1) { const u = sanft((la + 1.1) / 1.1), dach: V3 = [K.x - 2.05 * Math.cos(K.dreh), K.y + 2.5, K.z + 2.05 * Math.sin(K.dreh)]; R.position.set(misch(9, dach[0], u), dach[1] + 6.5 * (1 - u) ** 1.4, misch(4, dach[2], u)); R.rotation.set(0, misch(Math.PI * 0.95, -0.35, sanft((la + 0.5) / 0.7)), 0); const fl = 1 - sanft((la - 0.02) / 0.4); R.zeige({ flug: fl, schlag: t * 17, kopf: -0.5 * (1 - fl), zu }); }
      else if (re !== null) { const s = seit("schaut"), b = seit("beine"), hin = s === null ? 0.55 : misch(0.15, 1.35, sanft(s / 0.3)), tief = b === null ? 0 : sanft(b / 0.35) * (1 - 0.35 * sanft((b - 1.35) / 0.3)); R.position.set(REIHER_ORT.x, bohrBoden(REIHER_ORT.x, REIHER_ORT.z), REIHER_ORT.z); R.rotation.set(0, -0.35, 0); R.zeige({ kopf: misch(hin, -0.15, k01(tief * 1.4)), tief, zu: zu || (b !== null && Math.abs(b - 1.5) < 0.07) }); if (Y > -0.5) for (const d of [-0.07, 0.07]) koerper.push({ x: REIHER_ORT.x + d * 0.4, z: REIHER_ORT.z + d, laenge: 0.05, breite: 0.05, dreh: 0, schaum: 0.07 }); }
      else R.visible = false;
    }
    if (ab("papier") !== null) { P.papier.visible = true; const x = PAPIER.x, z = PAPIER.z; P.papier.position.set(x, bohrBoden(x, z) + 0.12, z); P.papier.rotation.set(-0.55, 0.15, 0); P.papier.scale.setScalar(1.7); }
    const tp = seit("tropfen"); if (tp !== null && tp > 0) { P.ringe.zeige([1.3, 0, 12.6], tp, 1.6); sp.push({ ort: [1.3, 0, 12.6], ab: t - tp, zahl: 7, hoch: 2.4, weit: 0.6, groesse: 0.07, saat: 2 }); }
    if (Y > -1) for (const z of [8, 10.8, 13.6]) for (const x of [STEG.x0, STEG.x1]) if (koerper.length < 12) koerper.push({ x, z, laenge: 0.3, breite: 0.3, dreh: 0, schaum: 0.09 });
    F.zeige(W, t, { sonne: V(...SEE_SONNE), koerper: koerper.slice(0, 12) }); P.tropfen.zeige(sp, t);
  },
};
