// Letzter Verbesserungsvorschlag als Skizze: die Kaffeefigur im Raum. Dieselben Haltungen, einmal als heutige Karte (SETS), einmal räumlich (SETS3D). Kein Render.
import { regie } from "../../src/lib/regie"; import { extend, librarySets } from "../../src/sets/clip"; import { kueche } from "../../src/sets/kueche"; import type { Plan } from "../../src/sets/place"; import type { ShotRow } from "../../src/lib/room";
import { mitKoerper } from "./buehne"; import { BILD, JE, MOTIVE as ALT } from "./plan";
export { BILD };
export const MOTIVE = ALT.slice(0, 5).map((m) => ({ ...m, who: "hausherr", drei: { ...m.drei, kaffee: true } }));
const ort = extend(kueche, { marks: { steht: { x: 0.34, z: -0.72, note: "Probe" }, greift: { x: 0.3, z: -0.62, note: "Probe" }, beugt: { x: 0.62, z: -0.35, note: "Probe" }, rueck: { x: 0.34, z: -0.6, note: "Probe" }, oben: { x: 0.5, z: -0.45, note: "Probe" } } });
/** Kartenvariante für den Vergleich: leer = Kaffeefigur, sonst C oder E. Setzt skizze.mjs */
const KARTE = (globalThis as { KARTE?: string }).KARTE;
export const plan = { fassung: 2, ...(KARTE && { figuren: KARTE }), look: "wal", ende: { bild: MOTIVE.length * JE }, shots: MOTIVE.map((m, i) => ({ ...(i && { ab: { bild: i * JE } }), place: "kueche", light: "day", licht: { sonne: [-112, 34], lampen: 0 }, zweck: m.name, motive: ["hausherr.kopf"], kamera: [{ von: m.kamera }], requisiten: m.dinge ?? [], cast: [{ who: m.who, at: m.at, richtung: m.richtung, haltung: m.haltung }] })) } as unknown as Plan;
export const T = regie([{ id: 0, text: "Probe.", start: 0, end: 0.5 }], [{ w: "Probe.", s: 0, e: 0.5 }], plan as never), SHOTS = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] })) as ShotRow[];
export const { SETS, LOOK } = librarySets(plan, T as never, SHOTS, { places: { kueche: ort } });
const einmal = new Map(); export const SETS3D = Object.fromEntries(Object.entries(SETS).map(([id, s]) => { if (!einmal.has(s)) einmal.set(s, mitKoerper(s, Object.fromEntries(MOTIVE.map((m, i) => [i + 1, m.drei])))); return [id, einmal.get(s)]; })) as typeof SETS;
