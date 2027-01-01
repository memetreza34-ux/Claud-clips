// Dinge, die im Spiel den Platz wechseln: stehen, gehalten werden, fallen, zerbrechen. Fest verbaute Ausstattung bleibt im Ort.
// Ein Plan stellt sie je Einstellung auf ("requisiten", docs/FIGUREN.md). Ursprung ist der Standpunkt, beim Henkel der Griff.
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { lam } from "../videos/pigeon/build";
import { untone } from "../videos/pigeon/shade";
import { ctex } from "../videos/pigeon/paint";
import { NOINK } from "../videos/pigeon/ink";
import { Fluessigkeit, type Strang } from "../lib/fluessig";
import type { V3 } from "../lib/room";
import { KURVEN, type Kurve } from "../lib/kamera";
import { LONDON } from "./requisiten_london";
import { TAT } from "./requisiten_tat";

/** Nächster Platz eines Dings: eine Stelle im Raum oder eine Figur, die es trägt. `ab`: Wort oder "@ereignis" */
export type Station = { ab: string; dauer?: number; kurve?: Kurve; bei?: V3; dreh?: V3; traegt?: string; /** Umweg nach oben auf halbem Weg, Meter */ bogen?: number };
/** Lage im Raum. Drehung als Quaternion, damit Übergänge den kürzesten Weg nehmen */
export type DingLage = { bei: V3; q: THREE.Quaternion };

export type RequisitPlan = {
  was: keyof typeof REQUISITEN; /** eigener Name, wenn dasselbe Ding zweimal vorkommt */ name?: string;
  /** Standpunkt im Raum, oder die Hand, die es hält: "wer.rechts" */ bei?: V3; hand?: string;
  /** Drehung in Grad um x, y, z */ dreh?: V3; groesse?: number;
  /** Nur in Plänen aus Code: Lage je Bild statt bei (Heben, Fallen), und was sich im Ding selbst bewegt */ bahn?: (f: number) => { bei: V3; dreh?: V3 }; tu?: (g: THREE.Group, f: number) => void;
  /** nur für „fluessig“: Größe der Fläche in Metern und ihre Stränge je Bild */ flaeche?: [number, number]; liegt?: boolean; straenge?: (f: number) => Strang[];
  /** Figur, die es am Anfang trägt, und wohin es danach wandert (docs/FIGUREN.md) */ traegt?: string; weg?: Station[]; /** 0 leicht bis 1 kaum zu halten: wirkt auf Haltung und Schritte des Trägers */ schwer?: number;
  /** sichtbar ab oder bis zu diesem Wort oder "@ereignis" */ ab?: string; bis?: string;
  /** was sich im Ding selbst ändert, z. B. Schrift, Zeiger, Spulen: Stände am Anfang und wohin sie laufen. Namen stehen in der Notiz des Dings */ stand?: Record<string, number>; lauf?: Lauf[];
};
export type Lauf = { was: string; ab: string; dauer?: number; auf: number; kurve?: Kurve };
export type Bau = { note: string; /** Höhe eines Großbuchstabens der wichtigsten Schrift in Metern: Das Ding trägt Text, den man lesen können muss */ schrift?: number; punkte: Record<string, V3>; bau: (g: THREE.Group, r?: RequisitPlan) => void };

const TASSE = "#2f62cf", TON = "#f3ead8", KAFFEE = "#5b2f17";
export const stoff = (n: string, col: string, seiten = false) => lam(`rq${n}`, () => ({ color: col, ...(seiten ? { side: THREE.DoubleSide } : {}) }));
/** kräftiger Umriss für Dinge, die eine Figur anfasst: so dick wie die Linien der Figuren, sonst wirken beide wie aus zwei Filmen */
const RAND = 0.0105;
export const dazu = (g: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, rand = RAND) => {
  // Umriss kommt von der Hülle, nicht aus dem Tuschebild
  const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.layers.set(NOINK); g.add(m);
  if (!rand) return m;
  const roh = geo.clone(); roh.deleteAttribute("uv"); roh.deleteAttribute("normal"); const u = mergeVertices(roh, 1e-5); u.computeVertexNormals(); // gemeinsame Normalen, sonst reißt die Hülle an Kanten auf
  const p = u.attributes.position, n = u.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * rand, p.getY(i) + n.getY(i) * rand, p.getZ(i) + n.getZ(i) * rand);
  const h = new THREE.Mesh(u, new THREE.MeshBasicMaterial({ color: untone("#241726"), side: THREE.BackSide })); h.layers.set(NOINK); g.add(h); return m;
};
const medaille = () => ctex("rqMedaille", 128, 128, (g) => { g.fillStyle = "#f7d774"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#a5434e"; g.beginPath(); for (let i = 0; i < 10; i++) { const w = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 21 : 48; g.lineTo(64 + r * Math.cos(w), 66 + r * Math.sin(w)); } g.fill(); });
const R0 = 0.062, R1 = 0.08, HOCH = 0.15, GRIFF: V3 = [0.136, 0.078, 0];
/** Becherwand mit frei wählbarem oberem Rand (Bruchkante) */
const wand = (oben: (w: number) => number, von = 0, bis = Math.PI * 2, n = 48) => {
  const pos: number[] = [], idx: number[] = [], r = (y: number) => R0 + (R1 - R0) * (y / HOCH) ** 0.7;
  for (let i = 0; i <= n; i++) { const w = von + ((bis - von) * i) / n, y = oben(w); for (const [q, Y] of [[0, 0], [0, y * 0.5], [0, y], [0.008, y], [0.008, 0.008]]) { const R = r(Y) - q; pos.push(R * Math.cos(w), Y, -R * Math.sin(w)); } }
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, b = a + 5; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const bogen = (dx = 0, dy = 0) => new THREE.TorusGeometry(0.048, 0.0125, 12, 28, Math.PI * 1.16).rotateZ(-Math.PI * 0.58).scale(1.2, 1, 1).translate(0.079 + dx, 0.078 + dy, 0);
const boden = (g: THREE.Group) => dazu(g, new THREE.CylinderGeometry(R0 - 0.001, R0 - 0.004, 0.008, 40).translate(0, 0.004, 0), stoff("Tasse", TASSE), 0);
const becher = (g: THREE.Group) => { dazu(g, wand(() => HOCH), stoff("TasseW", TASSE, true)); boden(g); const rand = new THREE.TorusGeometry(R1 - 0.004, 0.006, 8, 40).rotateX(Math.PI / 2).translate(0, HOCH, 0); dazu(g, rand, stoff("Ton", TON), 0); };
/** flache, runde Kaffeeform aus Randpunkten, als dickes Relief */
const flecks = (pts: [number, number][], dicke: number) => {
  const s = new THREE.Shape(); s.moveTo(...pts[0]); s.splineThru([...pts.slice(1), pts[0]].map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth: dicke, bevelEnabled: true, bevelSize: dicke * 0.6, bevelThickness: dicke * 0.5, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, -dicke / 2);
};
const tropfen = (r: number) => new THREE.SphereGeometry(r, 16, 12);

export const REQUISITEN = {
  tasse: { note: "volle Kaffeetasse mit Henkel nach rechts (+x)", punkte: { henkel: GRIFF, rand: [0, HOCH, 0], mitte: [0, HOCH / 2, 0] }, bau: (g) => {
    becher(g); dazu(g, bogen(), stoff("Tasse", TASSE)); dazu(g, new THREE.CylinderGeometry(R1 - 0.011, R1 - 0.011, 0.004, 40).translate(0, HOCH - 0.018, 0), stoff("Kaffee", KAFFEE), 0);
  } },
  tasse_ohne_henkel: { note: "dieselbe Tasse, Henkel abgebrochen: zwei helle Bruchstellen", punkte: { rand: [0, HOCH, 0], mitte: [0, HOCH / 2, 0] }, bau: (g) => {
    becher(g); for (const y of [0.034, 0.122]) dazu(g, new THREE.CylinderGeometry(0.0125, 0.0145, 0.018, 14).rotateZ(-Math.PI / 2).translate(R0 + (y / HOCH) ** 0.7 * (R1 - R0) + 0.006, y, 0), stoff("Ton", TON));
  } },
  tasse_bricht: { note: "Tasse ohne Henkel, noch voll", punkte: { rand: [0, HOCH, 0], mitte: [0, HOCH / 2, 0] }, bau: (g) => {
    (REQUISITEN.tasse_ohne_henkel as Bau).bau(g); dazu(g, new THREE.CylinderGeometry(R1 - 0.011, R1 - 0.011, 0.004, 40).translate(0, HOCH - 0.018, 0), stoff("Kaffee", KAFFEE), 0);
  } },
  pokal: { note: "großer goldener Pokal auf dunklem Sockel, zwei Griffe, 50 cm hoch", punkte: { griff_l: [-0.17, 0.34, 0], griff_r: [0.17, 0.34, 0], fuss_l: [-0.085, 0.035, 0], fuss_r: [0.085, 0.035, 0], mitte: [0, 0.28, 0], rand: [0, 0.5, 0] }, bau: (g) => {
    const gold = stoff("Gold", "#f2b632"), tief = stoff("GoldT", "#b06f22"), dunkel = stoff("Sockel", "#4a3348");
    dazu(g, new THREE.BoxGeometry(0.19, 0.075, 0.15).translate(0, 0.0375, 0), dunkel); dazu(g, new THREE.BoxGeometry(0.1, 0.032, 0.005).translate(0, 0.038, 0.077), gold, 0);
    for (const s of [-1, 1]) dazu(g, new THREE.TorusGeometry(0.066, 0.0135, 12, 32).scale(0.8, 1.2, 1).translate(s * 0.118, 0.34, 0), gold);
    dazu(g, new THREE.LatheGeometry([[0, 0.075], [0.07, 0.076], [0.066, 0.095], [0.026, 0.125], [0.02, 0.165], [0.034, 0.185], [0.078, 0.225], [0.112, 0.3], [0.124, 0.39], [0.13, 0.485], [0.138, 0.5], [0.122, 0.5], [0.112, 0.4], [0, 0.36]].map(([x, y]) => new THREE.Vector2(x, y)), 48), gold);
    for (const [y, r] of [[0.452, 0.1295], [0.176, 0.027]]) dazu(g, new THREE.TorusGeometry(r, 0.006, 8, 40).rotateX(Math.PI / 2).translate(0, y, 0), tief, 0);
    dazu(g, new THREE.CylinderGeometry(0.043, 0.043, 0.012, 32).rotateX(Math.PI / 2 + 0.13).translate(0, 0.35, 0.119), tief, 0.004); dazu(g, new THREE.CircleGeometry(0.037, 32).rotateX(0.13).translate(0, 0.349, 0.1265), lam("rqMedaille", () => ({ map: medaille() })), 0);
  } },
  bohrplan: { note: "Bohrplan als großes Blatt, Zeichnung zur Kamera: See, Turm, darunter nichts eingetragen", punkte: { griff_l: [-0.33, 0.2, 0], griff_r: [0.33, 0.2, 0], mitte: [0, 0.24, 0], rand: [0, 0.48, 0] }, bau: (g) => {
    dazu(g, new THREE.BoxGeometry(0.68, 0.48, 0.008).translate(0, 0.24, 0), stoff("Papier", "#fff6df"));
    dazu(g, new THREE.PlaneGeometry(0.66, 0.46).translate(0, 0.24, 0.0055), lam("rqBohrplan", () => ({ map: ctex("rqBohrplan", 1024, 714, (c) => { c.fillStyle = "#fff6df"; c.fillRect(0, 0, 1024, 714); c.lineWidth = 16; c.strokeStyle = "#241726"; c.lineJoin = "round"; c.fillStyle = "#4fb8cf"; c.fillRect(70, 250, 884, 90); c.fillStyle = "#c98a4a"; c.fillRect(70, 340, 884, 304); c.strokeRect(70, 250, 884, 394); c.beginPath(); c.moveTo(70, 340); c.lineTo(954, 340); c.stroke(); c.strokeStyle = "#d8402c"; c.lineWidth = 18; c.beginPath(); c.moveTo(440, 250); c.lineTo(512, 50); c.lineTo(584, 250); c.moveTo(462, 190); c.lineTo(562, 190); c.stroke(); c.setLineDash([34, 24]); c.beginPath(); c.moveTo(512, 250); c.lineTo(512, 600); c.stroke(); c.fillStyle = "#241726"; c.font = '900 84px "Arial Rounded MT Bold", Arial, sans-serif'; c.textAlign = "center"; c.fillText("SEE", 230, 324); }) })), 0);
  } },
  mappe: { note: "aufgeklappte Aktenmappe, innen leer, offene Seite zur Kamera", punkte: { griff_l: [-0.3, 0.17, 0], griff_r: [0.3, 0.17, 0], mitte: [0, 0.2, 0], rand: [0, 0.4, 0] }, bau: (g) => {
    for (const s of [-1, 1]) dazu(g, new THREE.BoxGeometry(0.3, 0.4, 0.012).translate(s * 0.151, 0.2, 0).rotateY(-s * 0.2), stoff("Mappe", "#d99a3c"));
    for (const s of [-1, 1]) dazu(g, new THREE.PlaneGeometry(0.255, 0.35).translate(s * 0.151, 0.2, 0.0075).rotateY(-s * 0.2), stoff("MappeI", "#f3d79a"), 0);
    dazu(g, new THREE.BoxGeometry(0.09, 0.03, 0.02).translate(0.151, 0.37, 0.012).rotateY(-0.2), stoff("Klemme", "#7d88a3"), 0.006); dazu(g, new THREE.BoxGeometry(0.12, 0.05, 0.01).translate(-0.2, 0.415, 0), stoff("Mappe", "#d99a3c"));
  } },
  fluessig: { note: "fließende Flüssigkeit auf einer unsichtbaren Fläche, braucht straenge (nur aus Code)", punkte: { mitte: [0, 0, 0] }, bau: (g, r) => { g.add(new Fluessigkeit(...(r?.flaeche ?? [1, 1]), { liegt: r?.liegt })); } },
  henkel: { note: "nur der Henkel, Ursprung am Griff, offene Seite nach links", punkte: { mitte: [-0.03, 0, 0] }, bau: (g) => {
    dazu(g, bogen(-GRIFF[0], -GRIFF[1]), stoff("Tasse", TASSE)); for (const s of [-1, 1]) dazu(g, tropfen(0.0135).scale(0.75, 1, 1).translate(0.079 - GRIFF[0] + 1.2 * 0.048 * Math.cos(Math.PI * 0.58), s * 0.048 * Math.sin(Math.PI * 0.58), 0), stoff("Ton", TON), 0.004);
  } },
  scherben: { note: "zerbrochene Tasse: Boden mit gezackter Wand, drei Scherben daneben", punkte: { mitte: [0, 0.05, 0] }, bau: (g) => {
    const zack = (w: number) => 0.062 + 0.034 * Math.abs(((w * 1.27 + 0.2) % 1) - 0.5) * 2 + 0.022 * Math.sin(w * 2 + 0.6);
    const u = new THREE.Group(); dazu(u, wand(zack), stoff("TasseW", TASSE, true)); boden(u); u.rotation.set(0.1, 0.4, -0.16); g.add(u);
    for (const [x, z, a, l, b, k] of [[0.2, 0.05, 0.3, 1.0, 1.4, 0.1], [-0.19, 0.09, 2.1, 0.7, -1.35, 0.08], [0.1, 0.17, 4.0, 0.6, 1.5, 0.06]] as number[][]) {
      const s = new THREE.Group(), geo = wand((w) => k * (0.75 + 0.4 * Math.abs(Math.sin((w - a) * 3.4))), a, a + l, 14); geo.computeBoundingBox(); const c = geo.boundingBox!.getCenter(new THREE.Vector3()); geo.translate(-c.x, -c.y, -c.z);
      dazu(s, geo, stoff("TasseW", TASSE, true)); s.rotation.set(b, a, 0.15); s.position.set(x, 0.022, z); g.add(s);
    }
  } },
  kaffee_schwapp: { note: "Kaffee fliegt aus der kippenden Tasse, flach zur Kamera", punkte: { mitte: [0, 0.1, 0] }, bau: (g) => {
    const m = stoff("KaffeeN", KAFFEE);
    // ein Schwall im Bogen: über den Rand, hoch, dann nach unten. Einzelne Zungen sähen aus wie Finger
    dazu(g, flecks([[0.055, -0.01], [0.035, 0.06], [-0.03, 0.115], [-0.12, 0.125], [-0.195, 0.08], [-0.232, 0.0], [-0.238, -0.07], [-0.222, -0.115], [-0.2, -0.075], [-0.188, -0.01], [-0.155, 0.035], [-0.115, 0.045], [-0.075, 0.015], [-0.055, -0.04]], 0.016), m, 0.008);
    for (const [x, y, r] of [[-0.1, 0.185, 0.016], [-0.165, 0.165, 0.01], [-0.02, 0.17, 0.011], [-0.275, 0.05, 0.012], [-0.225, -0.155, 0.013]]) dazu(g, tropfen(r).scale(1, 1.25, 1).translate(x, y, 0), m, 0.006);
  } },
  kaffee_lache: { note: "Kaffeelache auf einer Platte, läuft nach vorn (+z) über die Kante", punkte: { mitte: [0, 0, 0] }, bau: (g) => {
    const m = stoff("KaffeeN", KAFFEE), f = flecks([[-0.3, 0.02], [-0.22, 0.13], [-0.06, 0.15], [0.1, 0.12], [0.26, 0.14], [0.33, 0.03], [0.24, -0.08], [0.2, -0.3], [0.11, -0.3], [0.09, -0.12], [-0.02, -0.13], [-0.05, -0.3], [-0.11, -0.3], [-0.13, -0.11], [-0.26, -0.08]], 0.006).rotateX(-Math.PI / 2);
    dazu(g, f, m, 0.004);
    // an der Kante hängende Läufe und Tropfen darunter
    for (const [x, l, w] of [[0.155, 0.2, 0.036], [-0.08, 0.11, 0.026]]) { dazu(g, new THREE.CapsuleGeometry(w * 0.72, l, 6, 14).scale(1, 1, 0.5).translate(x, -l / 2 - w * 0.72, 0.315), m); dazu(g, tropfen(w).scale(1, 1.15, 0.7).translate(x, -l - w * 0.72, 0.318), m); }
    for (const [x, y, r] of [[0.155, -0.36, 0.02], [0.158, -0.56, 0.015], [-0.08, -0.3, 0.015]]) dazu(g, tropfen(r).scale(1, 1.5, 1).translate(x, y, 0.32), m, 0.004);
  } },
  kaffee_pfuetze: { note: "kleine Pfütze am Boden", punkte: { mitte: [0, 0, 0] }, bau: (g) => { dazu(g, flecks([[-0.17, 0], [-0.08, 0.075], [0.06, 0.06], [0.17, 0.02], [0.12, -0.06], [-0.05, -0.075]], 0.004).rotateX(-Math.PI / 2), stoff("KaffeeN", KAFFEE), 0.004); } },
  dampf: { note: "zwei Dampfkringel über einer vollen Tasse", punkte: { mitte: [0, 0.1, 0] }, bau: (g) => {
    for (const [x, h, s] of [[-0.028, 0.17, 1], [0.03, 0.13, -1]]) { const c = new THREE.CatmullRomCurve3([0, 1, 2, 3, 4].map((i) => new THREE.Vector3(x + s * 0.02 * Math.sin(i * 1.7), (h * i) / 4, 0)));
      const m = new THREE.Mesh(new THREE.TubeGeometry(c, 24, 0.009, 8), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.75, depthWrite: false })); m.layers.set(NOINK); g.add(m); }
  } },
  ...LONDON,
  ...TAT,
} as const satisfies Record<string, Bau>;

const drehung = (r: { dreh?: V3 }) => new THREE.Euler(...((r.dreh ?? [0, 0, 0]).map((d) => (d * Math.PI) / 180) as V3));
const qVon = (dreh?: V3) => new THREE.Quaternion().setFromEuler(drehung({ dreh }));
export const STATION_DAUER = 12;
const zeitlich = (r: RequisitPlan, zeit: (w: string) => number) => (r.weg ?? []).map((s) => ({ s, at: zeit(s.ab) })).sort((a, b) => a.at - b.at);
/** wer das Ding auf Bild f hat. Immer genau einer oder keiner; beim Übergeben wechselt der Besitz mit dem Beginn der Station */
export const besitzer = (r: RequisitPlan, f: number, zeit: (w: string) => number): string | null => zeitlich(r, zeit).reduce<string | null>((w, { s, at }) => (f >= at ? s.traegt ?? null : w), r.traegt ?? null);
/** Lage auf Bild f. Jede Station beginnt an der Lage, die das Ding in diesem Bild hat: kein Sprung, auch wenn sich beide Träger bewegen.
 *  `trage` = wo eine Figur Dinge hält; sie kennt nur ihren Körper, nicht das Ding. Deshalb kann kein Kreis entstehen */
export const dingLage = (r: RequisitPlan, f: number, zeit: (w: string) => number, trage: (wer: string) => DingLage): DingLage => {
  const ziel = (s: { bei?: V3; dreh?: V3; traegt?: string }): DingLage => (s.traegt !== undefined ? trage(s.traegt) : { bei: s.bei!, q: qVon(s.dreh) });
  return zeitlich(r, zeit).filter(({ at }) => f >= at).reduce((von, { s, at }) => {
    const t = Math.min(1, (f - at) / (s.dauer ?? STATION_DAUER)), u = KURVEN[s.kurve ?? "weich"](t), z = ziel(s), h = (s.bogen ?? 0) * Math.sin(Math.PI * t);
    return { bei: von.bei.map((x, i) => x + (z.bei[i] - x) * u + (i === 1 ? h : 0)) as V3, q: von.q.clone().slerp(z.q, u) };
  }, ziel(r));
};
/** Punkt eines Requisits im Raum: "tasse.henkel". `lage` kennt Dinge, die getragen werden oder wandern */
export const requisitPunkt = (liste: RequisitPlan[] | undefined, name: string, f = 0, lage?: (r: RequisitPlan) => DingLage | undefined): V3 => {
  const [n, teil] = name.split("."), r = liste?.find((x) => (x.name ?? x.was) === n); if (!r) throw new Error(`Requisit „${n}“ steht nicht in dieser Einstellung${liste?.length ? ` (da: ${liste.map((x) => x.name ?? x.was).join(", ")})` : ""}`);
  const L = lage?.(r), ort: { bei?: V3; dreh?: V3 } = L ?? r.bahn?.(f) ?? (r.traegt !== undefined ? { bei: [0, 0, 0] } : r), { bei } = ort; if (!bei) throw new Error(`„${name}“: ${n} wird gehalten und hat keinen festen Platz`);
  const P = (REQUISITEN[r.was] as Bau).punkte, p = Object.hasOwn(P, teil ?? "mitte") ? P[teil ?? "mitte"] : null; if (!p) throw new Error(`„${name}“: ${teil} gibt es nicht (${Object.keys(P).join(", ")})`);
  const v = new THREE.Vector3(...p).multiplyScalar(r.groesse ?? 1).applyQuaternion(L?.q ?? qVon(ort.dreh)); return [bei[0] + v.x, bei[1] + v.y, bei[2] + v.z];
};
/** Stände eines Dings auf Bild f. Jeder Lauf beginnt beim Stand, der dann gilt */
export const standAuf = (r: RequisitPlan, f: number, zeit: (w: string) => number): Record<string, number> => {
  const o = { ...r.stand };
  for (const { l, at } of (r.lauf ?? []).map((l) => ({ l, at: zeit(l.ab) })).sort((a, b) => a.at - b.at)) if (f >= at) o[l.was] = (o[l.was] ?? 0) + (l.auf - (o[l.was] ?? 0)) * KURVEN[l.kurve ?? "weich"](Math.min(1, (f - at) / (l.dauer ?? STATION_DAUER)));
  return o;
};
export const baueRequisit = (r: RequisitPlan) => { const g = new THREE.Group(); (REQUISITEN[r.was] as Bau).bau(g, r); g.rotation.copy(drehung(r)); g.scale.setScalar(r.groesse ?? 1); if (r.bei) g.position.set(...r.bei); g.visible = false; return g; };
/** Lage und Eigenleben eines Dings auf Bild f */
export const bewege = (g: THREE.Group, r: RequisitPlan, f: number) => {
  if (r.bahn) { const o = r.bahn(f); if (![...o.bei, ...(o.dreh ?? [])].every(Number.isFinite)) throw new Error(`Requisit „${r.name ?? r.was}“: bahn liefert auf Bild ${f} keine gültige Zahl`); g.position.set(...o.bei); g.rotation.copy(drehung(o)); }
  if (r.straenge) (g.children[0] as Fluessigkeit).zeige(r.straenge(f));
  r.tu?.(g, f);
};
const FELDER = ["was", "name", "bei", "hand", "dreh", "groesse", "bahn", "tu", "flaeche", "liegt", "straenge", "traegt", "weg", "schwer", "ab", "bis", "stand", "lauf"], STATION = ["ab", "dauer", "kurve", "bei", "dreh", "traegt", "bogen"];
/** Prüfung beim Laden, damit Fehler im Plan nicht erst beim Rendern auffallen. `figuren`: alle mit haltung in dieser Einstellung */
export const requisitFehler = (r: RequisitPlan, figuren: string[], zeit: (w: string) => number): string[] => {
  const e: string[] = [], tripel = (x: unknown) => Array.isArray(x) && x.length === 3 && x.every(Number.isFinite), o = r as unknown as Record<string, unknown>;
  const unbekannt = (x: object, k: string[], wo: string) => Object.keys(x).filter((y) => !k.includes(y)).forEach((y) => e.push(`${wo}Feld „${y}“ gibt es nicht (${k.join(", ")})`));
  unbekannt(r, FELDER, "");
  for (const k of ["bahn", "tu", "straenge"]) if (o[k] !== undefined && typeof o[k] !== "function") e.push(`„${k}“ ist Code und geht nicht in shots.json${k === "bahn" ? ", nimm dort „weg“" : ""}`);
  for (const k of ["bei", "dreh"]) if (o[k] !== undefined && !tripel(o[k])) e.push(`„${k}“ braucht drei Zahlen`);
  if (r.groesse !== undefined && !(Number.isFinite(r.groesse) && r.groesse > 0)) e.push("„groesse“ muss eine Zahl über 0 sein");
  if (r.schwer !== undefined && !(Number.isFinite(r.schwer) && r.schwer >= 0 && r.schwer <= 1)) e.push("„schwer“ muss zwischen 0 und 1 liegen");
  for (const [n, v] of Object.entries(r.stand ?? {})) if (!Number.isFinite(v)) e.push(`„stand“: ${n} ist keine Zahl`);
  for (const l of r.lauf ?? []) { if (typeof l?.was !== "string" || !Number.isFinite(l.auf)) e.push("„lauf“ braucht was und auf"); if (l.dauer !== undefined && (!Number.isInteger(l.dauer) || l.dauer < 1)) e.push(`lauf ${l.was}: dauer muss eine ganze Zahl ab 1 sein`); if (l.kurve !== undefined && (!Object.hasOwn(KURVEN, l.kurve) || l.kurve === "impuls")) e.push(`lauf ${l.was}: Kurve „${l.kurve}“ geht hier nicht`); try { zeit(l.ab); } catch { e.push(`lauf ${l.was}: Zeitpunkt „${l.ab}“ gibt es nicht`); } }
  if (r.was === "fluessig" && r.straenge === undefined) e.push("„fluessig“ braucht straenge und geht nur aus Code");
  if ([r.bei, r.hand, r.bahn, r.traegt].filter((x) => x !== undefined).length !== 1) e.push("braucht genau eins von bei, hand, traegt (oder bahn aus Code)");
  if (r.hand !== undefined && !figuren.some((w) => r.hand === `${w}.links` || r.hand === `${w}.rechts`)) e.push(`Hand "${r.hand}" gehört zu keiner Figur mit haltung (wer.links oder wer.rechts)`);
  const traeger = (w: unknown) => { if (w !== undefined && !figuren.includes(w as string)) e.push(`„traegt“: ${JSON.stringify(w)} ist keine Figur mit haltung (da: ${figuren.join(", ") || "keine"})`); };
  traeger(r.traegt);
  if (r.weg === undefined) return e;
  if (!Array.isArray(r.weg) || !r.weg.length) return [...e, "„weg“ braucht eine Liste von Stationen"];
  if (r.hand !== undefined || r.bahn !== undefined) e.push("„weg“ geht nur mit bei oder traegt am Anfang");
  const z = r.weg.map((s, i) => {
    const wo = `Station ${i + 1}: `; unbekannt(s, STATION, wo); traeger(s.traegt);
    if ((s.bei !== undefined) === (s.traegt !== undefined)) e.push(`${wo}braucht entweder bei oder traegt`);
    if (s.bei !== undefined && !tripel(s.bei)) e.push(`${wo}„bei“ braucht drei Zahlen`);
    if (s.dreh !== undefined && (!tripel(s.dreh) || s.traegt !== undefined)) e.push(`${wo}„dreh“ braucht drei Zahlen und gilt nur mit bei`);
    if (s.dauer !== undefined && (!Number.isInteger(s.dauer) || s.dauer < 1)) e.push(`${wo}dauer muss eine ganze Zahl ab 1 sein`);
    if (s.kurve !== undefined && (!Object.hasOwn(KURVEN, s.kurve) || s.kurve === "impuls")) e.push(`${wo}Kurve „${s.kurve}“ geht hier nicht (${Object.keys(KURVEN).filter((k) => k !== "impuls").join(", ")})`);
    if (s.bogen !== undefined && !Number.isFinite(s.bogen)) e.push(`${wo}„bogen“ ist keine Zahl`);
    try { return zeit(s.ab); } catch { e.push(`${wo}Zeitpunkt „${s.ab}“ gibt es nicht`); return NaN; }
  });
  r.weg.forEach((s, i) => { if (i && z[i] < z[i - 1] + (r.weg![i - 1].dauer ?? STATION_DAUER)) e.push(`Station ${i + 1} beginnt, bevor Station ${i} angekommen ist`); });
  return e;
};
/** Standfläche eines aufrechten Dings: Umriss der untersten 15 %, ohne Henkel und Deckel */
export const standflaeche = (g: THREE.Group) => {
  const inv = g.matrixWorld.clone(); g.updateMatrixWorld(true); inv.copy(g.matrixWorld).invert(); const P: THREE.Vector3[] = [];
  g.traverse((o) => { const a = (o as THREE.Mesh).geometry?.attributes?.position, m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld); if (a) for (let i = 0; i < a.count; i++) P.push(new THREE.Vector3().fromBufferAttribute(a as THREE.BufferAttribute, i).applyMatrix4(m).multiply(g.scale)); });
  if (!P.length) return null; const min = Math.min(...P.map((p) => p.y)), hoch = Math.max(...P.map((p) => p.y)) - min, b = new THREE.Box3().setFromPoints(P.filter((p) => p.y <= min + 0.15 * hoch));
  return { x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2, w: b.max.x - b.min.x, h: b.max.z - b.min.z, y: min };
};
