// Library place "see": a lake with wooded banks, a jetty, reeds and a flat barge with a red stripe. Water: src/lib/wasser.ts, docs/WASSER.md.
// Der Wirbel ist eine flache, breite Mulde. Für Lake Peigneur ist seine genaue Form nicht belegt, nur ein Durchmesser von etwa 400 m und dass
// kein Trichter festgestellt wurde. Der See ist eine Bühne im Kleinen: Größen hier sind keine historischen Maße.
import * as THREE from "three";
import { Batch, boxGeo, house, lam, prop, V } from "../videos/pigeon/build";
import { NOINK } from "../videos/pigeon/ink";
import { rng } from "../videos/pigeon/paint";
import { twoTone } from "../videos/pigeon/shade";
import { V3 } from "../lib/room";
import { schwimmt, treibt, wasser, Wirbel } from "../lib/wasser";
import { Koerper, Tropfen, Uferbild, Wasserflaeche, linien, netz, setze } from "../lib/wasserflaeche";
import { PlaceDef, PlaceWorld } from "./place";

const UFER = { x: 0, z: -19, rx: 48, rz: 35 };
/** Richtung zur Sonne: von links, halb hoch */ export const SEE_SONNE: V3 = [-0.74, 0.62, 0.24];
/** Meter vom Ufer ins Wasser, draußen negativ */
const abstand = (x: number, z: number) => { const a = (x - UFER.x) / UFER.rx, b = (z - UFER.z) / UFER.rz, w = Math.atan2(b, a); return (1 - Math.hypot(a, b) + 0.022 * Math.sin(3 * w + 1) + 0.014 * Math.sin(7 * w + 2)) * 38; };
/** Höhe des Bodens, ruhiges Wasser liegt auf 0 */
export const seeBoden = (x: number, z: number) => { const d = abstand(x, z); return d > 0 ? -3.3 * (1 - Math.exp(-((d / 8) ** 1.3))) : 1.1 * (1 - Math.exp(d / 3.2)) - 0.012 * d + 0.1 * Math.sin(x * 0.7) * Math.sin(z * 0.6) * Math.min(1, -d / 4); };
export const SEE_WIRBEL: Omit<Wirbel, "staerke"> = { x: 0, z: 0, radius: 13, kern: 3.4, mulde: 0.85, tempo: 3.2, sog: 0.32, sinn: -1 };
export const KAHN = { laenge: 6.4, breite: 2.6, tiefgang: 0.38 };
const KAHN_START = { x: 5.2, z: -6.5, dreh: 0.35 };
export const STEG = { x0: -6.3, x1: -4.7, z0: 7.6, z1: 18.4, y: 0.6 }, PFAEHLE: [number, number][] = [8, 10.8, 13.6].flatMap((z) => [[STEG.x0, z], [STEG.x1, z]] as [number, number][]);
const FPS = 30;

export const kahn = (streif = "#e0382c") => {
  const g = new THREE.Group(), b = new Batch(), h = KAHN.breite / 2, rumpf = lam("seeRumpf", () => ({ color: "#f3e3c2" })), rot = lam("seeRot" + (streif === "#e0382c" ? "" : streif), () => ({ color: streif })), deck = lam("seeDeck", () => ({ color: "#cf9450" })), dunkel = lam("seeLuke", () => ({ color: "#5a3a34" })), blau = lam("seeBlau", () => ({ color: "#2f6fa8" })), eisen = lam("seeEisen", () => ({ color: "#4a4f66" }));
  // Seitenriss: Bug und Heck schräg wie bei einem Schubkahn
  const riss = (y0: number, y1: number, br: number, m: THREE.Material) => { const x = (y: number) => 2.45 + 0.75 * Math.min(1, y / 0.75), s = new THREE.Shape([new THREE.Vector2(-x(y0), y0), new THREE.Vector2(x(y0), y0), new THREE.Vector2(x(y1), y1), new THREE.Vector2(-x(y1), y1)]);
    b.add(new THREE.ExtrudeGeometry(s, { depth: br, bevelEnabled: false }).translate(0, 0, -br / 2), m); };
  riss(0.24, 1.0, KAHN.breite, rumpf); /* unten offen gelassen: tiefer im Wasser zeichnet die Tusche den Rumpf sonst durch */ riss(0.6, 0.86, KAHN.breite + 0.07, rot);
  const kiste = (a: V3, c: V3, m: THREE.Material) => b.add(boxGeo(V(...a), V(...c)), m);
  kiste([-3.15, 1.0, -h], [3.15, 1.09, h], deck);
  kiste([-1.1, 1.09, -0.95], [2.2, 1.34, 0.95], rumpf); kiste([-0.95, 1.3, -0.8], [2.05, 1.36, 0.8], dunkel); // Luke
  kiste([-0.7, 1.34, -0.6], [0.2, 1.95, 0.25], lam("seeKiste1", () => ({ color: "#e9a93c" }))); kiste([0.45, 1.34, -0.35], [1.25, 1.85, 0.55], lam("seeKiste2", () => ({ color: "#c9763a" }))); kiste([1.35, 1.34, -0.6], [1.95, 1.8, 0.05], lam("seeKiste1", () => ({ color: "#e9a93c" })));
  kiste([-2.75, 1.09, -0.8], [-1.45, 2.35, 0.8], rumpf); kiste([-2.9, 2.35, -0.95], [-1.3, 2.5, 0.95], rot); for (const s of [-1, 1]) kiste([-2.45, 1.7, s * 0.8 - 0.03], [-1.75, 2.12, s * 0.8 + 0.03], blau); kiste([-1.48, 1.7, -0.5], [-1.42, 2.12, 0.5], blau); // Hütte
  for (const x of [-2.95, 2.8]) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.32, 10).translate(x, 1.25, s * 1.05), eisen);
  b.build(g); return g;
};

/** Ufer, Wald, Steg, Schilf und Wasserfläche. Ein anderer Ort am See gibt eigenen Boden, eigene Bodenfarbe und Farben des Wassers mit */
export const baueSee = (w: PlaceWorld, o: { boden?: typeof seeBoden; grund?: (x: number, z: number, y: number, c: THREE.Color) => void } = {}) => {
  const grundriss = o.boden ?? seeBoden;
  const R = w.root, r = rng(4711); w.sky({ fogNear: 80, fogFar: 560 });
  // ---- Boden: Sand am Wasser, Wiese darüber
  const g = netz(linien(-150, 150, 0, 0.5, 0.012), linien(-190, 60, 8, 0.5, 0.009)), p = g.attributes.position, far = new Float32Array(p.count * 3), sand = new THREE.Color("#efd49a"), wiese = new THREE.Color("#79b84a"), satt = new THREE.Color("#5fa544"), nass = new THREE.Color("#c9ae78"), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = grundriss(x, z); p.setY(i, y); c.copy(y < 0.08 ? nass : sand); if (y > 0.4) c.copy(Math.sin(x * 0.45 + 2 * Math.sin(z * 0.21)) * Math.sin(z * 0.5) > 0.25 ? satt : wiese); o.grund?.(x, z, y, c); c.toArray(far, i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(far, 3)); g.computeVertexNormals();
  const boden = new THREE.Mesh(g, twoTone(new THREE.MeshLambertMaterial({ vertexColors: true }))); boden.receiveShadow = true; R.add(boden);
  // ---- Hügel, je weiter desto blauer
  const fern = new Batch(), kugel = new THREE.SphereGeometry(1, 48, 20);
  for (const [x, z, rx, ry, f] of [[-62, -168, 78, 19, "#79b46a"], [38, -178, 84, 15, "#84ba74"], [-10, -250, 120, 27, "#86b79a"], [120, -240, 100, 30, "#8dbba6"], [-150, -230, 110, 33, "#8dbba6"]] as const) fern.add(kugel, lam("seeHuegel" + f, () => ({ color: f })), new THREE.Matrix4().makeScale(rx, ry, 40).setPosition(x, -1, z));
  // ---- Wald am anderen Ufer. Dieselben Bäume stehen in der Spiegelung (Uferbild)
  const N = 1024, linie = Array.from({ length: N }, () => ({ h: 6.5, farbe: "#86b592" })), wald = new Batch(), GRUEN = "#3f8a45";
  const spiegle = (x: number, z: number, halb: number, h: number, farbe: string) => { const a = Math.atan2((z - UFER.z) / UFER.rz, (x - UFER.x) / UFER.rx), d = halb / Math.hypot(UFER.rx * Math.sin(a), UFER.rz * Math.cos(a)), m = (a / (2 * Math.PI) + 0.5) * N, n = (d / (2 * Math.PI)) * N;
    for (let i = Math.ceil(m - n); i <= m + n; i++) { const u = (i - m) / n, y = h * (0.45 + 0.55 * Math.sqrt(Math.max(0, 1 - u * u))), k = ((i % N) + N) % N; if (y > linie[k].h) linie[k] = { h: y, farbe }; } };
  for (const [n, vor, h0, h1, arten] of [[60, 13, 9, 14, ["tree_oak", "tree_fat", "tree_default", "tree"]], [46, 6.5, 6, 10, ["tree_oak", "tree_cone", "tree_detailed", "tree_default"]], [40, 2.6, 1.3, 2.3, ["plant_bushLarge", "plant_bush"]]] as const) for (let i = 0; i < n; i++) {
    const a = -Math.PI * (-0.08 + (1.16 * (i + 0.7 * r())) / n), d = vor + r() * 4, x = UFER.x + (UFER.rx + d) * Math.cos(a), z = UFER.z + (UFER.rz + d) * Math.sin(a), h = h0 + (h1 - h0) * r();
    if (z < -40 && ((x > 4 && x < 15.5 && vor < 10) || (vor < 10 && vor > 5 && r() < 0.3))) continue; // Platz fürs Haus, dazu Lücken
    prop(wald, {}, arten[Math.floor(r() * arten.length)], x, seeBoden(x, z) - 0.1, z, h, r() * 6); spiegle(x, z, h * (vor < 5 ? 0.8 : 0.4), h + 0.8, i % 3 ? GRUEN : "#4f9a48");
  }
  house(wald, 9.5, -60.5, 0, 7, 6, 3.1, 0, seeBoden(9.5, -60.5)); spiegle(9.5, -60.5, 4, 6.4, "#cf8a70");
  fern.build(R, false); wald.build(R);
  // ---- Steg, Schilf und Steine am nahen Ufer
  const nah = new Batch(), schilf = new Batch(), kiste = (a: V3, b: V3, m: THREE.Material) => nah.add(boxGeo(V(...a), V(...b)), m), holz = ["#dba25e", "#cf9450", "#e2ae6c"].map((f, i) => lam("seeHolz" + i, () => ({ color: f }))), pfahl = lam("seePfahl", () => ({ color: "#8a5b3c" }));
  for (let z = STEG.z0, i = 0; z < STEG.z1; z += 0.44, i++) kiste([STEG.x0 - 0.05 - 0.05 * r(), STEG.y - 0.09, z], [STEG.x1 + 0.05 + 0.05 * r(), STEG.y, z + 0.4], holz[(i * 2) % 3]);
  for (const x of [STEG.x0 + 0.12, STEG.x1 - 0.12]) kiste([x - 0.08, STEG.y - 0.3, STEG.z0 + 0.05], [x + 0.08, STEG.y - 0.09, STEG.z1], pfahl);
  for (const [x, z] of PFAEHLE) nah.add(new THREE.CylinderGeometry(0.15, 0.17, 3.6, 12).translate(x, -0.75, z), pfahl);
  const halm = [lam("seeHalm0", () => ({ color: "#6fae3c", side: THREE.DoubleSide })), lam("seeHalm1", () => ({ color: "#93c24a", side: THREE.DoubleSide }))], kolben = lam("seeKolben", () => ({ color: "#8a4f2c" }));
  for (const [mx, mz, n, br] of [[6.6, 14.2, 34, 1.5], [3.6, 16.2, 14, 0.8], [-8.6, 13.6, 20, 1.1], [15, 9.5, 30, 2], [-15, 8, 30, 2]]) for (let i = 0; i < n; i++) {
    const x = mx + (r() - 0.5) * 2 * br, z = mz + (r() - 0.5) * 1.6 * br, h = 1.3 + r() * 1.1, y = Math.min(0.3, seeBoden(x, z)), m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.4)).setPosition(x, y, z);
    schilf.add(new THREE.ConeGeometry(0.1, h - y, 5).scale(1, 1, 0.4).translate(0, (h - y) / 2, 0), halm[i % 2], m); if (i % 5 === 0) schilf.add(new THREE.CapsuleGeometry(0.08, 0.3, 4, 10).translate(0, h - y - 0.1, 0), kolben, m);
  }
  const stein = [lam("seeStein0", () => ({ color: "#b3a9b0" })), lam("seeStein1", () => ({ color: "#978f9c" }))];
  for (const [x, z, s] of [[1.6, 15.6, 0.55], [2.5, 16.3, 0.35], [-2.6, 16.1, 0.45], [8.6, 12.6, 0.7], [-9.8, 12.2, 0.6], [0.6, 17.4, 0.25]]) nah.add(new THREE.SphereGeometry(1, 18, 12), stein[s > 0.5 ? 0 : 1], new THREE.Matrix4().compose(V(x, seeBoden(x, z) + s * 0.25, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, x * 3, 0.15)), V(s * 1.3, s * 0.75, s)));
  nah.build(R);
  // ohne Tusche: Die Halme sind kaum breiter als ein Strich und würden schwarz
  const halme = new THREE.Group(); schilf.build(halme); halme.traverse((o) => o.layers.set(NOINK)); R.add(halme);
  // ---- Wasser und was darauf liegt
  const ufer: Uferbild = { ...UFER, linie };
  R.add((w.parts.wasser = new Wasserflaeche({ X: linien(-56, 56, 0, 0.3, 0.05), Z: linien(-60, 20, 4, 0.28, 0.035), boden: grundriss, ufer, zeichnung: { glanzRichtung: [0.1, 0.36, -0.93] } })));
  R.add((w.parts.kahn = kahn())); R.add((w.parts.tropfen = new Tropfen()));
};
const build = (w: PlaceWorld) => baueSee(w);

/** Wasser des Sees in Einstellung id, mit den Effekten des Plans */
export const seeWasser = (w: PlaceWorld, id: number) => {
  const ab = (n: string) => { const e = w.effectAt(id, n); return e === null ? null : e / FPS; }, wi = ab("wirbel"), sinkt = ab("sinkt"), steigt = ab("steigt");
  return { wi, W: wasser("see", { wirbel: wi === null ? [] : [{ ...SEE_WIRBEL, staerke: [[wi, 0], [wi + 1.5, 0.35], [wi + 4, 1]] }],
    pegel: sinkt !== null ? [[sinkt, 0], [sinkt + 8, -2.6]] : steigt !== null ? [[steigt, -2.6], [steigt + 8, 0]] : 0 }) };
};
/** Ort des Kahns: treibt langsam, im Wirbel mit ihm. Vor dem Wirbel liegt er fest */
export const seeKahn = (w: PlaceWorld, id: number, t: number) => { const { W, wi } = seeWasser(w, id); return wi === null ? KAHN_START : treibt({ ...W, stroemung: { ...W.stroemung, tempo: 0 } }, KAHN_START, wi, t, 0.55); };

export const see: PlaceDef = {
  key: "see",
  about: "See mit Wald, Steg, Schilf und einem flachen Lastkahn mit rotem Streifen. Wasser mit Wellen, Schaum und Spiegelung, auf Wunsch breiter, flacher Wirbel oder wechselnder Pegel. Für Geschichten an Seen und ruhigen Ufern.",
  build, sonne: SEE_SONNE, sun: [-105, 38], cam: { box: false, beats: false },
  angles: {
    weit: { pos: [0, 16, 40], look: [0, 6.4, 0], fov: 42, focus: [0, 0, 0], blur: 0, note: "von oben über den ganzen See, Steg links vorn, Wald gegenüber" },
    kahn: { pos: [1, 4.2, 14], look: [4.2, 0.6, -6], fov: 38, focus: [5, 0.6, -6.5], blur: 2, note: "tief über dem Wasser auf den Kahn" },
    steg: { pos: [-1.2, 2.6, 18], look: [-5.2, 1, 6], fov: 40, focus: [-5.5, 1, 10], blur: 3, note: "vom Ufer auf den Steg" },
  },
  marks: { steg: { x: -5.5, z: 11, y: STEG.y, note: "auf dem Steg" }, stegende: { x: -5.5, z: 8.4, y: STEG.y, note: "vorn am Ende des Stegs" }, ufer: { x: -1, z: 19.5, y: seeBoden(-1, 19.5), note: "am nahen Ufer im Gras" } },
  effects: { wirbel: "breiter, flacher Wirbel wächst in vier Sekunden, der Kahn treibt mit", sinkt: "Pegel fällt in acht Sekunden um 2,6 m", steigt: "Pegel steigt von -2,6 m zurück", platsch: "Spritzer am Kahn" },
  tick: (w, id, f) => {
    const t = f / FPS, F = w.parts.wasser as Wasserflaeche, o = seeKahn(w, id, t), platsch = w.effectAt(id, "platsch"), koerper: Koerper[] = [{ x: o.x, z: o.z, dreh: o.dreh ?? 0, laenge: 5.6, breite: KAHN.breite, schaum: 0.2 }, ...PFAEHLE.map(([x, z]) => ({ x, z, laenge: 0.3, breite: 0.3, dreh: 0, schaum: 0.09 }))];
    F.stimmung(w.lightOf(id)); const S = F.zeige(seeWasser(w, id).W, t, { sonne: V(...SEE_SONNE), koerper }); setze(w.parts.kahn, schwimmt(S, o.x, o.z, o.dreh ?? 0, KAHN));
    (w.parts.tropfen as Tropfen).zeige(platsch === null ? [] : [{ ort: [o.x + 2.6, S.flaeche(o.x + 2.6, o.z + 1).y, o.z + 1], ab: platsch / FPS, zahl: 60, hoch: 5, weit: 1.6, groesse: 0.13, saat: 3 }], t);
  },
};
