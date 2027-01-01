// Natürliche Bewegung für spielende Figuren ("bewegung": "natuerlich", docs/FIGUREN.md Abschnitt 6). Kein Speicher, kein Vorbild:
// Jede Antwort ist eine geschlossene Formel aus „Bilder seit dem Ereignis“. Bild 200 braucht Bild 199 nicht.
//   Teile starten versetzt, große Absichten holen aus, freie Teile schwingen gedämpft nach. Kontakte (Hand am Ding, Fuß am Boden) federn nie.
// Gedanke aus shorts-studio-skills (rig.ts, MIT): Federn je Körperteil mit eigenem Takt. Rechnung, Werte und Aufbau hier sind eigen.
const k01 = (x: number) => Math.max(0, Math.min(1, x)), weich = (x: number) => { const u = k01(x); return u * u * (3 - 2 * u); };
const zufall = (n: number, seed: number) => { const v = Math.sin(seed * 91.7 + n * 173.3) * 43758.5453; return v - Math.floor(v); };

/** Gedämpfte Feder, die einer weichen Rampe von 0 auf 1 über D Bilder folgt. Beginnt und endet ohne Ruck. w = Takt je Bild, z = Dämpfung (< 1) */
export const feder = (t: number, D: number, w: number, z: number): number => {
  if (t <= 0) return 0;
  const a3 = -2 / D ** 3, a2 = 3 / D ** 2, q = (2 * z) / w, A2 = a2 - 3 * q * a3, A1 = -2 * q * A2 - (6 * a3) / w ** 2, A0 = -q * A1 - (2 * A2) / w ** 2, wd = w * Math.sqrt(1 - z * z);
  const P = -A0, Q = (z * w * P - A1) / wd, T = Math.min(t, D), e = Math.exp(-z * w * T), c = Math.cos(wd * T), s = Math.sin(wd * T);
  const x = ((a3 * T + A2) * T + A1) * T + A0 + e * (P * c + Q * s); if (t <= D) return x;
  const v = (3 * a3 * T + 2 * A2) * T + A1 + e * ((wd * Q - z * w * P) * c - (wd * P + z * w * Q) * s), y = x - 1, r = t - D;
  return 1 + Math.exp(-z * w * r) * (y * Math.cos(wd * r) + ((v + z * w * y) / wd) * Math.sin(wd * r));
};

/** Wer beginnt: der Blick (etwas fällt auf, Reaktion) oder das Becken (Kraft, eigener Entschluss) */
export type Fuehrung = "blick" | "kraft";
export type Teil = "augen" | "kopf" | "rumpf" | "schulter" | "becken" | "hand" | "trage";
/** Start in Bildern bei 12 Bildern Übergang, kürzere Übergänge rücken zusammen */
const START: Record<Fuehrung, Record<Teil, number>> = { blick: { augen: 0, kopf: 1, rumpf: 2.5, schulter: 3, becken: 3.5, hand: 4, trage: 3 }, kraft: { becken: 0, rumpf: 1, schulter: 2, trage: 2, hand: 2.5, kopf: 3, augen: 0 } };
/** Takt in Hertz und Dämpfung. Unter 0,6 sähe es nach Gummi aus */
const TAKT: Record<Teil, [number, number]> = { augen: [6, 0.95], kopf: [2.3, 0.7], rumpf: [2, 0.72], schulter: [2.2, 0.68], becken: [1.6, 0.82], hand: [3, 0.64], trage: [2, 0.92] };
export const REFLEX = 9;
/** Anteil des Wegs, den ein Teil t Bilder nach dem Ereignis geschafft hat. Darf kurz unter 0 (Ausholen) und über 1 (Nachschwingen) */
export const antwort = (teil: Teil, t: number, D: number, o: { fuehrt?: Fuehrung; /** Ausholen 0 bis 1 */ hol?: number; /** Körperspannung: über 1 steifer, schwingt schneller und kürzer nach */ spannung?: number } = {}): number => {
  if (t <= 0) return 0;
  // Augen springen: Ein Blickwechsel dauert 3 bis 5 Bilder, egal wie lang der Körper braucht
  if (teil === "augen") return weich(t / Math.min(D, 4));
  const hol = D < REFLEX ? 0 : k01(o.hol ?? 0), h = hol ? Math.min(5, 0.2 * D) * Math.min(1, hol * 2) : 0, s = o.spannung ?? 1, [hz, z] = s === 1 ? TAKT[teil] : [TAKT[teil][0] * Math.sqrt(s), Math.min(0.97, Math.max(0.6, TAKT[teil][1] * s ** 0.4))], d = START[o.fuehrt ?? "kraft"][teil] * Math.min(1, D / 12) + h;
  const w = Math.max((2 * Math.PI * hz) / 30, (2 * z) / (0.28 * D)), lauf = Math.max(0.4 * D, D - d - (1.4 * z) / w), b = h ? k01((t - d + h) / (2.4 * h)) : 0;
  return feder(t - d, lauf, w, z) - 0.13 * hol * 16 * b * b * (1 - b) ** 2;
};
/** Ausholen wächst mit der Größe der Bewegung: kleine Gesten holen nicht aus */
export const holMass = (weg: number, gross: number) => weich((weg / gross - 0.5) / 1.1);

// ---------------- Stehen ----------------
/** Standbein: -1 oder 1, wechselt alle 3 bis 5 Sekunden in ungefähr 0,8 Sekunden */
export const standbein = (f: number, seed: number): number => {
  const n = Math.floor(f / 120), grenz = (i: number) => i * 120 + 50 * zufall(i, seed), i = f >= grenz(n) ? n : n - 1, v = (Math.abs(i + Math.floor(seed)) % 2) * 2 - 1;
  return -v + 2 * v * weich((f - grenz(i)) / 25);
};
/** Atem -1 bis 1, etwa alle 3,6 Sekunden, einatmen kürzer als ausatmen */
export const atem = (f: number, seed: number): number => { const p = f / 108 + zufall(3, seed); return Math.sin(2 * Math.PI * p + 0.35 * Math.sin(2 * Math.PI * p)); };
const LID = [0.45, 1, 0.8, 0.3];
/** Lidschluss t Bilder nach seinem Beginn */
export const lidschlag = (t: number) => (t < 0 || t >= LID.length ? 0 : LID[Math.floor(t)]);
/** Blinzeln im Leerlauf alle 2,5 bis 5 Sekunden */
export const blinzeln = (f: number, seed: number): number => { const n = Math.floor(f / 110); return Math.max(...[n - 1, n].map((i) => lidschlag(f - Math.round(i * 110 + 12 + 75 * zufall(i + 50, seed))))); };
/** Körper kommt nach dem letzten Tritt zur Ruhe: schwingt einmal vor und zurück. Beginnt ohne Ruck */
export const auslauf = (t: number) => (t <= 0 ? 0 : (1 - Math.exp(-t / 2.5)) * Math.exp(-t / 6) * Math.sin(0.36 * t) * 1.9);
