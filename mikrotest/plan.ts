// Mikrotest: dieselbe Küche, dieselbe Figur, dieselbe Tasse, eine Einstellung ohne Schnitt. Körperteile sind einzeln getaktet:
// Augen vor Kopf, Kopf vor Rumpf, Rumpf vor Arm. Zahlen vorn in KEY sind Bilder (30 je Sekunde).
import { regie } from "../src/lib/regie";
import { librarySets } from "../src/sets/clip";
import { MIENEN, type Miene } from "../src/lib/figur";
import type { HaltungPlan } from "../src/lib/spiel";
import type { Kurve } from "../src/lib/kamera";
import type { Plan } from "../src/sets/place";
import type { ShotRow } from "../src/lib/room";
import * as A from "./ablauf";

const miene = (von: Miene, x: Partial<Miene>): Miene => ({ ...von, ...x });
const GENUSS = miene(MIENEN.vorfreude, { lid: [0.62, 0.62], unterlid: [0.22, 0.22], braue: [9, 10], mund: { breit: 0.85, offen: 0.16, bogen: 0.7, schief: 2 } });
const STUTZT = miene(MIENEN.ruhig, { lid: [0.04, 0.0], braue: [6, 15], brauenwinkel: [2, 10], mund: { breit: 0.7, offen: 0, bogen: -0.15, schief: 3 }, pupille: 0.85 });
const ENTSETZT = miene(MIENEN.schreck, { braue: [12, 13], brauenwinkel: [20, 20], mund: { breit: 0.7, offen: 0.5, bogen: -0.6, schief: 0 }, pupille: 0.8 });
const B = A.BRUCH, T0 = A.TREFFER, H = A.HEBT, K = A.KNACK;
const L = { hinten: true } as const, FUSS = { x: 252, zeh: -1 };
const anfang: HaltungPlan = { dreh: -30, becken: [4, 4], beuge: 0, rund: -6, schulter: 0, kopf: { dreh: -12, nick: 2, neig: 2, vor: -2, hoch: 0 }, blick: [0.15, 0], miene: "ruhig", zu: 0, fleck: 0,
  links: { ...L, zu: [204, 650], griff: "locker", finger: 95, vor: 0 }, rechts: { zu: [398, 655], griff: "locker", finger: 88, vor: 0 }, fuesse: [FUSS, { x: 368, zeh: -1, hoch: 0, ferse: 0 }] };
const fuss = (x: number, hoch: number, ferse: number): HaltungPlan => ({ fuesse: [{ ...FUSS, hoch: 0, ferse: 0 }, { x, zeh: -1, hoch, ferse }] });
anfang.fuesse = fuss(368, 0, 0).fuesse;
export const KEY: [number, HaltungPlan, number, Kurve?][] = [
  // ein Atemzug, bevor etwas geschieht
  [0, { schulter: 5, rund: -4 }, 12], [12, { schulter: 0, rund: -6 }, 12],
  // bemerkt die Tasse: Augen, Lidschlag, Kopf, dann erst das Lächeln
  [8, { blick: { an: "tasse.rand" } }, 3], [8, { zu: 1 }, 6, "impuls"], [10, { kopf: { dreh: -40, nick: 10, neig: -3, vor: -6, hoch: 0 } }, 11], [15, { miene: "vorfreude" }, 10],
  // holt Schwung nach hinten, verlagert das Gewicht nach vorn und langt hin
  [18, { becken: [16, 9], beuge: 4 }, 9], [25, { becken: [10, 15], beuge: -20, rund: -12, dreh: -48 }, 19], [27, { kopf: { dreh: -46, nick: 16, neig: -8, vor: -12, hoch: 0 } }, 17], [28, fuss(368, 0, 24), 17],
  [26, { links: { ...L, an: "tasse.henkel", griff: "offen", finger: 184, bogen: [6, -46] } }, 17], [41, { links: { ...L, an: "tasse.henkel", griff: "henkel", finger: 180 } }, 4],
  [29, { rechts: { an: [-0.2, 0.81, -0.42], griff: "flach", finger: 165, bogen: [18, -62] } }, 16],
  // spannt an, bevor sich die Tasse bewegt; dann hebt der ganze Körper
  [44, { schulter: 9, becken: [8, 18] }, 7], [H, { becken: [16, 8], beuge: -5, rund: -8, dreh: -42 }, 25], [H + 2, { schulter: 3 }, 18], [H + 1, fuss(368, 0, 0), 17], [H + 3, { kopf: { dreh: -44, nick: 13, neig: -3, vor: -9, hoch: 0 } }, 24],
  [H + 6, { rechts: { zu: [386, 646], griff: "locker", finger: 96, vor: 0, bogen: [10, -52] } }, 21], [H + 12, { miene: GENUSS }, 13],
  // Knack: erst die Augen, dann Stillstand
  [K + 2, { miene: STUTZT }, 3, "ausklang"], [K + 2, { blick: { an: "tasse_bricht.mitte" } }, 3], [K + 1, { schulter: 11 }, 4, "ausklang"], [K + 4, { kopf: { dreh: -44, nick: 17, neig: 3, vor: -1, hoch: 2 }, beuge: -1 }, 7],
  // Bruch: die entlastete Hand schnellt hoch, die andere kommt zu spät, der Körper weicht zurück
  [B, { links: { ...L, zu: [150, 372], griff: "spitz", finger: 204, vor: 0.3 } }, 6, "ausklang"], [B + 6, { links: { ...L, zu: [152, 420], griff: "spitz", finger: 176, vor: 0.27 } }, 13],
  [B + 1, { blick: { an: "faellt.mitte" } }, 2], [B + 1, { miene: "schreck" }, 3, "ausklang"], [B + 2, { kopf: { dreh: -40, nick: 24, neig: -4, vor: -8, hoch: 0 } }, 6],
  [B + 2, { rechts: { zu: [196, 592], griff: "offen", finger: 172, vor: 0.33, bogen: [-6, -26] } }, 8, "ausklang"], [B + 3, { becken: [28, 7], beuge: 6, rund: -10 }, 9], [B + 4, { schulter: 17 }, 6], [B + 4, fuss(386, 15, 8), 4], [B + 8, fuss(400, 0, 0), 4],
  // Aufschlag: zuckt zusammen, dreht das Gesicht weg
  [T0, { zu: 1 }, 2], [T0, { schulter: 24, beuge: 9, becken: [31, 12] }, 5, "ausklang"], [T0, { kopf: { dreh: -20, nick: 10, neig: 10, vor: 4, hoch: -2 } }, 5, "ausklang"], [T0 + 2, { fleck: 1 }, 3, "ausklang"], [T0 + 2, { rechts: { zu: [268, 556], griff: "offen", finger: 190, vor: 0.12 } }, 9],
  // schaut vorsichtig nach
  [T0 + 13, { zu: 0 }, 6], [T0 + 10, { miene: ENTSETZT, blick: { an: "faellt.mitte" } }, 6], [T0 + 15, { kopf: { dreh: -38, nick: 21, neig: -2, vor: -6, hoch: 0 } }, 12], [T0 + 16, { schulter: 8, beuge: 2, becken: [26, 9] }, 17],
  // begreift: der Henkel ist noch in der Hand
  [T0 + 39, { blick: [-0.95, 0.12] }, 3], [T0 + 38, { zu: 1 }, 6, "impuls"], [T0 + 36, { links: { ...L, zu: [100, 418], griff: "spitz", finger: 180, vor: 0.22 } }, 17], [T0 + 42, { kopf: { dreh: -34, nick: 5, neig: 4, vor: -7, hoch: 0 } }, 12],
  [T0 + 34, { rechts: { zu: [410, 660], griff: "locker", finger: 96, vor: 0, bogen: [14, 20] } }, 22], [T0 + 50, { miene: "ertappt" }, 12], [T0 + 54, { schulter: -13, becken: [20, 15], beuge: 2, rund: -17 }, 22], [T0 + 58, { kopf: { dreh: -34, nick: 7, neig: 9, vor: -8, hoch: -3 } }, 20],
  // trockene Pointe: langsamer Lidschlag, Blick zu uns, still
  [T0 + 90, { zu: 1 }, 9, "impuls"], [T0 + 94, { blick: [0.12, 0.02] }, 3], [T0 + 95, { kopf: { dreh: -13, nick: 4, neig: 7, vor: -4, hoch: -3 } }, 11],
  // und ein Seufzer: die Schultern heben sich und sacken durch
  [T0 + 101, { schulter: -5, rund: -13 }, 9], [T0 + 110, { schulter: -17, rund: -19 }, 12],
];
const ereignisse = Object.fromEntries([...new Set([...KEY.map(([f]) => f), K, B, T0])].map((f) => [`b${f}`, { ab: { bild: f } }]));
const WEIT = { pos: [0.4, 1.33, 2.2], look: [-0.12, 0.93, -0.85], fov: 45, blur: 4.5, focus: [-0.05, 1.1, -0.85] }, NAH = { pos: [0.08, 1.2, 1.98], look: [-0.035, 1.03, -0.9], fov: 45, blur: 4.5, focus: [-0.05, 1.1, -0.85] }, SCHLUSS = { pos: [-0.12, 1.24, 2.15], look: [-0.07, 0.83, -0.8], fov: 46, blur: 3.5, focus: [-0.05, 1.05, -0.8] };
const shots = [{ place: "kueche", light: "day", licht: { sonne: [-112, 34], lampen: 0 }, zweck: "Bewegungstest", motive: ["hausherr.kopf"],
  kamera: [{ von: WEIT }, { zu: NAH, ab: { bild: H - 2 }, dauer: 34 }, { zu: SCHLUSS, ab: { bild: B + 4 }, dauer: 50 }],
  requisiten: [
    { was: "tasse", bahn: A.tasse, bis: `@b${K}` }, { was: "dampf", bahn: (f: number) => { const t = A.tasse(f); return { bei: [t.bei[0], t.bei[1] + 0.155, t.bei[2]], dreh: [0, 0, 7 * Math.sin(f / 13)] }; }, tu: (g: { scale: { set: (x: number, y: number, z: number) => void } }, f: number) => g.scale.set(1, 0.92 + 0.1 * Math.sin(f / 17), 1), bis: `@b${K}` },
    { was: "tasse_bricht", bahn: A.haengt, ab: `@b${K}`, bis: `@b${B}` }, { was: "henkel", name: "henkel_fest", bahn: A.henkel, ab: `@b${K}`, bis: `@b${B}` }, { was: "henkel", hand: "hausherr.links", ab: `@b${B}` },
    { was: "tasse_ohne_henkel", name: "faellt", bahn: A.faellt, ab: `@b${B}`, bis: `@b${T0}` }, { was: "scherben", bei: A.ORT, tu: A.scherben, ab: `@b${T0}` },
    { was: "fluessig", name: "luft", bei: A.LUFT, flaeche: [1.3, 1.1], straenge: A.luft }, { was: "fluessig", name: "lache", bei: A.LACHE, dreh: [-90, 0, 0], flaeche: [0.9, 0.71], liegt: true, straenge: A.lache },
    { was: "fluessig", name: "vorn", bei: A.VORN, flaeche: [0.5, 0.84], straenge: A.vorn }, { was: "fluessig", name: "boden", bei: A.BODEN, dreh: [-90, 0, 0], flaeche: [0.6, 0.3], liegt: true, straenge: A.boden },
  ],
  cast: [{ who: "hausherr", at: "tisch_rechts", haltung: anfang, on: KEY.map(([f, haltung, dauer, kurve]) => ({ word: `@b${f}`, haltung, dauer, ...(kurve && { kurve }) })) }] }];
export const plan = { fassung: 2, look: "wal", ereignisse, ende: { bild: A.ENDE }, shots } as unknown as Plan;
const Z = [{ id: 0, text: "Probe.", start: 0, end: 0.5 }], W = [{ w: "Probe.", s: 0, e: 0.5 }];
export const T = regie(Z, W, plan as never), SHOTS = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] })) as ShotRow[];
export const { SETS, LOOK } = librarySets(plan, T as never, SHOTS);
