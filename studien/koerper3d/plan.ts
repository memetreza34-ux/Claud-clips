// Sechs Motive, ein Plan für beide Varianten: gleiche Küche, Kamera, Sonne, Haltung, Füße, Miene, Kleidung und gleiche Dinge.
// `DREI` ergänzt nur, was eine flache Zeichnung nicht ausdrücken kann: Ellbogen- und Fingerrichtung in die Tiefe, Drehung der Brust gegen die Hüfte.
import { regie } from "../../src/lib/regie";
import { extend, librarySets } from "../../src/sets/clip";
import { kueche } from "../../src/sets/kueche";
import type { Plan } from "../../src/sets/place";
import type { ShotRow } from "../../src/lib/room";
import { MIENEN, type Miene } from "../../src/lib/figur";
import { mitKoerper } from "./buehne";
import type { Drei } from "./koerper";

const miene = (von: Miene, x: Partial<Miene>): Miene => ({ ...von, ...x });
const ENTSPANNT = miene(MIENEN.ruhig, { lid: [0.44, 0.4], braue: [4, 9], brauenwinkel: [4, 7], mund: { breit: 1.1, offen: 0, bogen: 0.75, schief: 4 } });
const VORFREUDE = miene(MIENEN.vorfreude, { lid: [0.36, 0.32] }), UEBER = miene(MIENEN.skeptisch, { lid: [0.4, 0.3], mund: { breit: 0.9, offen: 0, bogen: 0.15, schief: 7 } });
const people = {
  robert: { skin: "#f8d9bd", jacket: "#f0b52f", pants: "#6b5a4c", boots: "#8a3f3a", hemd: "#cfe0ea", schnitt: "pullover", hair: "#6e4526", haar: "locken", aufschlag: "#f0dcb8", statur: { breit: 0.9, rumpf: 0.98, kopf: [0.98, 1.03] } },
  langer: { skin: "#f9d5c0", jacket: "#3a5fc0", pants: "#26345c", boots: "#20202c", hemd: "#e8eef6", tie: "#1f2436", schnitt: "uniform", hair: "#c06a32", haar: "lang", hut: "bobby", hutfarbe: "#2c3f86", statur: { breit: 0.84, rumpf: 1.14, kopf: [0.94, 1] } },
};
const ort = extend(kueche, { marks: { steht: { x: 0.34, z: -0.72, note: "Probe" }, greift: { x: 0.3, z: -0.62, note: "Probe" }, beugt: { x: 0.62, z: -0.35, note: "Probe" }, rueck: { x: 0.34, z: -0.6, note: "Probe" }, oben: { x: 0.5, z: -0.45, note: "Probe" }, wache: { x: 0.5, z: -0.7, note: "Probe" } } });
const SONNE = [-112, 34], f = (x: number, zeh: number, rest = {}) => ({ x, zeh, hoch: 0, ferse: 0, ...rest });
type Motiv = { name: string; kamera: object; sonne?: number[]; who: string; at: string; richtung: number; haltung: object; dinge?: object[]; drei: Drei };
export const MOTIVE: Motiv[] = [
  { name: "stehen", who: "robert", at: "steht", richtung: -24, kamera: { pos: [0.62, 1.12, 2.3], look: [0.2, 0.84, -0.72], fov: 42, blur: 3, focus: [0.34, 1.2, -0.6] },
    haltung: { neige: -2, beuge: -5, rund: 9, becken: [11, 4], schulter: -4, kopf: { dreh: 12, nick: 3, neig: 7, vor: -3, hoch: 0 }, blick: [0.35, 0.05], miene: ENTSPANNT, links: { zu: [228, 590], griff: "locker", finger: 20, weit: 54 }, rechts: { zu: [404, 662], griff: "locker", finger: 96, weit: 24 }, fuesse: [f(262, -0.5), f(356, 0.9, { schritt: 16 })] },
    drei: { brust: 5, links: { zu: [214, 596], weit: 34, pol: [-1, -0.1, -0.2], finger: [0.75, -0.5, 0.45] }, rechts: { pol: [0.6, -0.8, -0.5], finger: [-0.05, -1, 0.2] } } },
  { name: "greifen", who: "robert", at: "greift", richtung: -66, kamera: { pos: [0.5, 1.2, 2.35], look: [-0.02, 0.88, -0.6], fov: 42, blur: 3, focus: [0.1, 1.1, -0.5] },
    haltung: { neige: 19, beuge: 3, rund: 0, becken: [4, 15], schub: 8, schulter: 3, kopf: { dreh: 24, nick: 13, neig: 3, vor: 0, hoch: 0 }, blick: { an: "tasse.rand" }, miene: VORFREUDE, rechts: { an: "tasse.henkel", griff: "henkel", finger: 184 }, links: { zu: [206, 640], griff: "locker", finger: 110, weit: -50 }, fuesse: [f(262, -0.3, { schritt: 62 }), f(338, 0.2, { schritt: -56, ferse: 26 })] },
    dinge: [{ was: "tasse", bei: [-0.5, 0.79, -0.42] }], drei: { brust: -16, rechts: { pol: [0.75, -0.9, -0.1], finger: [0, -0.1, 1], daumen: [0, 1, 0] }, links: { pol: [-0.5, -0.3, -1], finger: [-0.1, -1, 0.1] } } },
  { name: "beugen", who: "robert", at: "beugt", richtung: -62, kamera: { pos: [0.66, 0.98, 2.6], look: [0.37, 0.62, -0.35], fov: 42, blur: 3, focus: [0.3, 0.8, -0.3] },
    haltung: { neige: 58, beuge: 0, rund: 0, becken: [0, 84], schub: -12, schulter: 2, kopf: { dreh: 22, nick: 26, neig: 4, vor: 0, hoch: 0 }, blick: { an: "tasse.rand" }, miene: miene(MIENEN.fragt, { lid: [0.22, 0.16] }), rechts: { an: [0.34, 0.5, -0.09], griff: "flach", finger: 120 }, links: { an: "tasse.henkel", griff: "henkel", finger: 184 }, fuesse: [f(254, -0.5, { schritt: 44 }), f(346, 0.5, { schritt: -34 })] },
    dinge: [{ was: "tasse", bei: [0.05, 0.0, -0.12] }], drei: { brust: 10, rechts: { pol: [1, 0.5, -0.5], finger: [-0.2, -0.75, 0.6] }, links: { pol: [-0.8, 0.1, -0.5], finger: [0.1, -0.35, 1], daumen: [0, 1, 0.3] } } },
  { name: "schulterblick", who: "robert", at: "rueck", richtung: 148, kamera: { pos: [0.66, 1.15, 2.2], look: [0.22, 0.86, -0.6], fov: 42, blur: 3, focus: [0.34, 1.2, -0.5] },
    haltung: { neige: -2, beuge: 4, rund: -6, becken: [-9, 4], schulter: 5, kopf: { dreh: -104, nick: 2, neig: 4, vor: 0, hoch: 0 }, blick: [-0.45, 0.02], miene: UEBER, links: { zu: [186, 640], griff: "locker", finger: 92, weit: 10 }, rechts: { zu: [366, 590], griff: "locker", finger: 160, weit: 40 }, fuesse: [f(256, -0.6), f(344, 0.6, { schritt: 14 })] },
    drei: { brust: -18, links: { zu: [192, 632], weit: 6, pol: [-1, 0, 0.1], finger: [0.2, -1, 0.15] }, rechts: { pol: [1, -0.2, -0.4], finger: [-0.8, -0.3, 0.4] } } },
  { name: "von_oben", who: "robert", at: "oben", richtung: -6, kamera: { pos: [1.02, 2.5, 1.25], look: [0.4, 0.72, -0.5], fov: 42, blur: 2.5, focus: [0.5, 1.2, -0.4] },
    haltung: { neige: 2, beuge: -4, rund: 6, becken: [8, 5], schulter: 4, kopf: { dreh: 20, nick: -24, neig: -6, vor: 0, hoch: 0 }, blick: [0.25, -0.35], miene: miene(MIENEN.fragt, { lid: [0.16, 0.1], mund: { breit: 0.75, offen: 0, bogen: -0.3, schief: -7 } }), links: { zu: [228, 590], griff: "locker", finger: 20, weit: 54 }, rechts: { zu: [456, 496], griff: "offen", finger: -20, weit: 62 }, fuesse: [f(258, -0.6), f(352, 0.8, { schritt: 14 })] },
    drei: { brust: 6, links: { pol: [-1, -0.25, -0.35], finger: [0.75, -0.5, 0.45] }, rechts: { pol: [0.7, -1, -0.2], finger: [0.7, 0.35, 0.6], daumen: [-0.5, 0.8, 0.1] } } },
  { name: "hutschatten", who: "langer", at: "wache", richtung: -14, sonne: [-150, 62], kamera: { pos: [0.66, 1.3, 1.55], look: [0.46, 1.22, -0.7], fov: 42, blur: 3.5, focus: [0.48, 1.35, -0.55] },
    haltung: { neige: 0, beuge: 3, rund: -4, becken: [-5, 2], schulter: 0, kopf: { dreh: 2, nick: 5, neig: -4, vor: 0, hoch: 0 }, blick: [-0.55, 0.05], miene: miene(MIENEN.misstrauisch, { lid: [0.38, 0.24] }), links: { zu: [214, 600], griff: "locker", finger: 10, weit: 40 }, rechts: { zu: [420, 640], griff: "locker", finger: 92, weit: 20 }, fuesse: [f(258, -0.6), f(348, 0.7)] },
    drei: { brust: -4, links: { pol: [-1, -0.3, -0.3], finger: [0.8, -0.3, 0.45] }, rechts: { pol: [0.6, -0.8, -0.5], finger: [0, -1, 0.2] } } },
];
export const JE = 20, BILD = (i: number) => i * JE + 10;
const shots = MOTIVE.map((m, i) => ({ ...(i && { ab: { bild: i * JE } }), place: "kueche", light: "day", licht: { sonne: m.sonne ?? SONNE, lampen: 0 }, zweck: m.name, motive: [`${m.who}.kopf`], kamera: [{ von: m.kamera }], requisiten: m.dinge ?? [], cast: [{ who: m.who, at: m.at, richtung: m.richtung, haltung: m.haltung }] }));
export const plan = { fassung: 2, figuren: "E", look: "wal", people, ende: { bild: MOTIVE.length * JE }, shots } as unknown as Plan;
const Z = [{ id: 0, text: "Probe.", start: 0, end: 0.5 }], W = [{ w: "Probe.", s: 0, e: 0.5 }];
export const T = regie(Z, W, plan as never), SHOTS = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] })) as ShotRow[];
export const { SETS, LOOK } = librarySets(plan, T as never, SHOTS, { places: { kueche: ort } });
const einmal = new Map(); export const SETS3D = Object.fromEntries(Object.entries(SETS).map(([id, s]) => { if (!einmal.has(s)) einmal.set(s, mitKoerper(s, Object.fromEntries(MOTIVE.map((m, i) => [i + 1, m.drei])))); return [id, einmal.get(s)]; })) as typeof SETS;
