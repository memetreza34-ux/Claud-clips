// Spielende Figur: Statt fertiger Posen hat sie Gelenke. Becken, Rückenlinie, Kopf, Blick, Hände und Füße werden einzeln
// gesetzt ("haltung" im Plan, docs/FIGUREN.md). Reine 2D-Zeichnung ohne three.js; auf die Bühne stellt sie src/lib/spiel.ts.
// Maße wie toon.ts: Zeichenfläche 600 x 1000, Sohlen bei y = 975, Mitte x = 300. Winkel in Grad, + dreht oder neigt nach Bild-rechts.
import { INK, Pen, blobPts, headBlob, mix, mul, thickAngle, type Outfit } from "../videos/pigeon/toon";

export type P2 = [number, number];
export const GRIFFE = ["locker", "flach", "offen", "henkel", "spitz", "zeig"] as const;
export type Griff = (typeof GRIFFE)[number];
export type Miene = {
  /** Oberlid und Unterlid, 0 offen bis 1 zu, [links, rechts] im Bild */ lid: P2; unterlid: P2;
  /** Brauen: Höhe (+ hoch) und Winkel (+ innen hoch, fragend; - innen tief, streng) */ braue: P2; brauenwinkel: P2;
  /** Mund: Breite, Öffnung, Bogen (+ lächeln), Schiefe */ mund: { breit: number; offen: number; bogen: number; schief: number };
  pupille: number;
};
export type Hand = {
  /** Ziel in Zeichenmaßen; ein Ziel im Raum ("an") rechnet spiel.ts dahin um */ zu: P2;
  griff?: Griff; /** Fingerrichtung, 0 = rechts, 90 = unten */ finger?: number; /** Ellbogen nach außen (1) oder innen (-1) */ knick?: number;
  /** Arm vor oder hinter dem Körper */ hinten?: boolean; /** Meter vor der Körperkarte, zur Kamera hin; ein Ziel im Raum setzt es selbst */ vor?: number;
  /** Umweg der Hand auf halbem Weg, in Zeichenmaßen: Hände fliegen Bögen, keine Geraden */ bogen?: P2;
};
export type Fuss = { x: number; /** Höhe über dem Boden */ hoch?: number; /** Zehenrichtung -1 bis 1, dazwischen verkürzt */ zeh: number; /** Ferse angehoben, minus = Zehen angehoben, Grad */ ferse?: number };
export type Haltung = {
  /** Körperdrehung aus der Frontansicht, -90 bis 90 */ dreh: number;
  /** Becken: Versatz zur Standmitte, y + = in die Knie */ becken: P2;
  /** Neigung des Oberkörpers und Krümmung des Rückens */ beuge: number; rund: number;
  /** Schultern hoch (+) oder hängend (-) */ schulter: number;
  kopf: { dreh: number; nick: number; neig: number; vor: number; hoch: number };
  /** Blick -1 bis 1 (rechts, unten) */ blick: P2;
  miene: Miene;
  links: Hand; rechts: Hand; fuesse: [Fuss, Fuss];
  /** Kaffeefleck auf der Brust, 0 bis 1 */ fleck: number;
  /** getragenes Ding vor der Brust: Versatz in Zeichenmaßen (rechts, unten), Meter vor dem Körper, Kippung in Grad */ trage: { zu: P2; vor: number; kipp: number };
  /** Augen zusätzlich geschlossen, 0 bis 1: Blinzeln und Zusammenzucken */ zu: number;
  /** Saum und Gürtelenden hängen nach, Zeichenmaße. Rechnet place.ts aus der Hüftbewegung */ schwung: number;
  /** setzt nur die natürliche Bewegung (spiel.ts): Der Ellbogen wechselt die Seite durch die Tiefe statt umzuspringen */ weich?: boolean;
};

const m = (lid: number, unterlid: number, braue: P2, brauenwinkel: P2, mund: [number, number, number, number], pupille = 1): Miene =>
  ({ lid: [lid, lid], unterlid: [unterlid, unterlid], braue, brauenwinkel, mund: { breit: mund[0], offen: mund[1], bogen: mund[2], schief: mund[3] }, pupille });
export const MIENEN = {
  ruhig: m(0.32, 0, [0, 0], [0, 0], [0.8, 0, 0.1, 0]),
  vorfreude: m(0.3, 0.2, [5, 7], [8, 6], [1.25, 0, 1, 4]),
  schreck: m(0, 0, [16, 19], [16, 16], [0.8, 1.15, -0.4, 0], 0.62),
  ertappt: m(0.42, 0, [3, 12], [16, 24], [0.95, 0, -0.75, -7], 0.95),
  angestrengt: { ...m(0.46, 0.34, [-7, -9], [-15, -13], [0.7, 0, -0.55, 6]) },
  strahlt: m(0.16, 0.24, [12, 13], [6, 6], [1.3, 0.55, 1, 0]),
  erstaunt: m(0.04, 0, [20, 15], [8, 5], [0.5, 0.42, 0, 0], 0.85),
  genervt: m(0.5, 0.1, [-5, 3], [-9, 2], [0.95, 0, -0.35, -5]),
} satisfies Record<string, Miene>;

export const STAND: Haltung = {
  dreh: 0, becken: [0, 0], beuge: 0, rund: 0, schulter: 0, kopf: { dreh: 0, nick: 0, neig: 0, vor: 0, hoch: 0 }, blick: [0, 0], miene: MIENEN.ruhig,
  fleck: 0, zu: 0, schwung: 0, trage: { zu: [0, 40], vor: 0.17, kipp: 0 },
  links: { zu: [180, 650], finger: 95, vor: 0 }, rechts: { zu: [420, 650], finger: 85, vor: 0 }, fuesse: [{ x: 250, zeh: -1 }, { x: 350, zeh: 1 }],
};

// ---------------- Rechnen ----------------
const G = Math.PI / 180, grenze = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const weg = (a: P2, w: number, l: number): P2 => [a[0] + Math.cos(w) * l, a[1] + Math.sin(w) * l], mitte = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const abstand = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** Zahl für Zahl zwischen zwei Haltungen. Griff, Arm-Ebene und Zehenrichtung springen in der Mitte. */
export const zwischen = <T>(a: T, b: T, t: number): T => {
  if (typeof a === "number" && typeof b === "number") return (a + (b - a) * t) as T;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => zwischen(x, b[i], t)) as T;
  if (a && b && typeof a === "object" && typeof b === "object") return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => { const x = (a as never)[k], y = (b as never)[k]; return [k, x === undefined || y === undefined ? (t < 0.5 ? x : y) : k === "zeh" || k === "knick" ? (t < 0.5 ? x : y) : zwischen(x, y, t)]; })) as T;
  return t < 0.5 ? a : b;
};
/** zwei Knochen; `seite` bestimmt, wohin das Gelenk ausweicht. Zu weite Ziele strecken das Glied. */
const knochen = (a: P2, b: P2, l1: number, l2: number, seite: number): P2 => {
  const d = Math.max(1, abstand(a, b)), k = Math.max(1, d / ((l1 + l2) * 0.995)), A = Math.acos(grenze(((l1 * k) ** 2 + d * d - (l2 * k) ** 2) / (2 * l1 * k * d), -1, 1));
  return weg(a, Math.atan2(b[1] - a[1], b[0] - a[0]) + seite * A, l1 * k);
};
/** Linie durch ein Gelenk, dort rund statt geknickt */
const gebogen = (a: P2, g: P2, b: P2, r = 0.7): P2[] => {
  const p = mitte(g, a, r), q = mitte(g, b, r), out: P2[] = [a];
  for (let i = 0; i <= 12; i++) { const t = i / 12, s = 1 - t; out.push([s * s * p[0] + 2 * s * t * g[0] + t * t * q[0], s * s * p[1] + 2 * s * t * g[1] + t * t * q[1]]); }
  return [...out, b];
};
/** Schlauch um eine Linie, Breite läuft von w0 zu w1 */
const schlauch = (l: P2[], w0: number, w1: number): P2[] => {
  const L: P2[] = [], R: P2[] = [], n = l.length - 1;
  l.forEach((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(n, i + 1)], d = abstand(a, b) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, w = (w0 + (w1 - w0) * (i / n)) / 2; L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]); });
  return [...L, ...R.reverse()];
};

// ---------------- Gelenke ----------------
const A = 118, W = 2 * A, U = W / 100, SOHLE = 975, BEIN = 318, ARM = 142;
/** Knöchel: Bei gehobener Ferse rollt der Fuß über den Ballen, bei gehobener Zehe (minus) über die Hacke. Der Aufstandspunkt bleibt liegen */
export const knoechel = (f: Fuss): P2 => { const w = (f.ferse ?? 0) * G * f.zeh, b: P2 = [((f.ferse ?? 0) >= 0 ? 14 : -6) * U * f.zeh, 6.6 * U]; return [f.x + b[0] - b[0] * Math.cos(w) + b[1] * Math.sin(w), SOHLE - 17 - (f.hoch ?? 0) + b[1] - b[0] * Math.sin(w) - b[1] * Math.cos(w)]; };
/** Beinlänge in Zeichenmaßen */
export const HUEFTE = SOHLE - BEIN + 12, BEINLAENGE = BEIN, ARMLAENGE = 2 * ARM;
/** alle Gelenkpunkte einer Haltung. `zug` > 1: Hand liegt weiter weg, als der Arm lang ist. */
export const gelenke = (h: Haltung, seed = 1) => {
  const H = headBlob(seed, A, Math.sign(h.kopf.dreh)), HH = 2 * H.b, becken: P2 = [300 + h.becken[0], SOHLE - BEIN + 12 + h.becken[1]], rumpf = 1.04 * HH;
  // Rückenlinie: unten senkrechter, oben mehr geneigt, wenn der Rücken rund ist
  const ruecken = (t: number): P2 => {
    let p = becken; const n = 12, ziel = Math.min(1, Math.max(0, t));
    for (let i = 0; i < n; i++) { const s = (i + 0.5) / n, w = (h.beuge + h.rund * (s - 0.5) * 2 - 90) * G; p = weg(p, w, (rumpf / n) * grenze(ziel * n - i, 0, 1)); }
    return t < 0 ? [p[0], p[1] - t * rumpf] : t > 1 ? weg(p, (h.beuge + h.rund - 90) * G, (t - 1) * rumpf) : p;
  };
  const normal = (t: number): P2 => { const w = (h.beuge + (t < 0 ? -h.rund : h.rund * (Math.min(1, t) - 0.5) * 2)) * G; return [Math.cos(w), Math.sin(w)]; };
  const hals = ruecken(0.99), kopf: P2 = [hals[0] + h.kopf.vor + Math.sin((h.beuge + h.rund) * 0.6 * G) * H.b * 0.85, hals[1] - H.b * 0.86 * Math.cos((h.beuge + h.rund) * 0.45 * G) - h.kopf.hoch];
  const breite = (t: number) => { const s = Math.abs(2 * grenze(t, 0, 1) - 1); return 0.385 * W * (1 - 0.2 * Math.abs(Math.sin(h.dreh * G))) * (1 - s ** 3.4) ** (1 / 2.5) * (1.1 - 0.24 * t); };
  const schulter = (s: number): P2 => { const c = ruecken(0.8), n = normal(0.8), q = s * breite(0.8) * 0.72 + Math.sin(h.dreh * G) * 8; return [c[0] + n[0] * q, c[1] + n[1] * q - h.schulter]; };
  // von zwei möglichen Ellbogen der tiefere, bei hängendem Arm der äußere
  const ellbogen = (a: P2, b: P2, s: number, knick: number) => { const [p, q] = [1, -1].map((k) => knochen(a, b, ARM, ARM, k)), wert = (e: P2) => e[1] + 0.6 * s * e[0]; if (h.weich) { const u = grenze(((wert(p) - wert(q)) * Math.sign(knick)) / 190 + 0.5, 0, 1); return mitte(q, p, u * u * (3 - 2 * u)); } return (wert(p) > wert(q)) === knick > 0 ? p : q; };
  const arm = (s: number, z: Hand) => { const a = schulter(s), zug = abstand(a, z.zu) / (2 * ARM); return { a, e: ellbogen(a, z.zu, s, z.knick ?? 1), h: z.zu, zug }; };
  const bein = (i: 0 | 1) => { const f = h.fuesse[i], s = i ? 1 : -1, a: P2 = [becken[0] + s * 27 * Math.cos(h.dreh * G * 0.8), becken[1]], kn = knoechel(f), q = grenze(Math.sin(h.dreh * G) / 0.34, -1, 1), v = grenze(q + (1 - Math.abs(q)) * f.zeh, -1, 1), g = knochen(a, kn, BEIN / 2, BEIN / 2, v > 0 ? -1 : 1);
    // von vorn zeigt das Knie zur Kamera und weicht im Bild kaum zur Seite aus: So klappt es beim Umdrehen nicht um
    return { a, k: mitte(mitte(a, kn, 0.5), g, Math.abs(v)), f: kn, zug: abstand(a, kn) / BEIN }; };
  return { H, HH, becken, ruecken, normal, breite, hals, kopf, links: arm(-1, h.links), rechts: arm(1, h.rechts), beine: [bein(0), bein(1)] as const };
};

// ---------------- Zeichnen ----------------
/** welche Lage gezeichnet wird: alles, oder nur ein Arm (bis zur Handfläche) oder nur die Finger davor */
export type Lage = "alles" | "koerper" | "arm_links" | "arm_rechts" | "finger_links" | "finger_rechts";
export type Anzug = Outfit & { /** Morgenmantel: Farbe und Aufschlag */ mantel?: string; aufschlag?: string; /** Jackett aus `jacket` über einem Hemd in dieser Farbe, dazu feste Schuhe */ hemd?: string; /** Einstecktuch */ tuch?: string; /** Haarform, sonst vom Bett zerzaust */ frisur?: "glatt" | "glatze"; /** Schutzhelm in dieser Farbe */ helm?: string; /** Lampe am Helm */ helmlampe?: boolean; /** Latzhose in der Farbe von `pants`, dazu feste Schuhe statt Schlafanzug */ latz?: boolean };
const MUND = "#5a1e28", ZUNGE = "#e2707a", SCHATTEN: [number, number, number] = [0.66, 0.62, 0.74], HAUT: [number, number, number] = [0.93, 0.8, 0.82];

const kreis = (c: P2, r: number): P2[] => Array.from({ length: 28 }, (_, i) => weg(c, (i / 28) * 2 * Math.PI, r));
/** Ein Licht für den ganzen Körper: Ärmel und Rumpf haben an derselben Stelle denselben Ton, sonst sieht man angesetzte Teile */
const tuch = (p: Pen, pts: P2[], col: string, licht: number, m: P2) => {
  const a = weg(m, licht, 60), b = weg(m, licht + Math.PI, 330), g = p.g.createLinearGradient(...a, ...b); g.addColorStop(0, col); g.addColorStop(1, mul(col, SCHATTEN));
  p.clip(pts, () => { p.g.fillStyle = g; p.g.fillRect(-400, -300, 1400, 1500); });
};

/** Hand aus Handfläche, Fingern und Daumen, Umriss als ein Stück. `lage`: hinter oder vor dem Gegenstand. */
const hand = (p: Pen, z: Hand, unterarm: number, s: number, haut: string, lage: "ganz" | "flaeche" | "finger") => {
  const g = z.griff ?? "locker", w = (z.finger ?? unterarm / G) * G, c = z.zu, f = 5.4 * U, rand = 2.1 * U;
  // u entlang der Finger, v quer dazu; der Daumen sitzt auf der Seite d
  const d = -s * (Math.cos(w) * s >= 0 ? 1 : -1) || 1, at = (u: number, v: number): P2 => [c[0] + (Math.cos(w) * u - Math.sin(w) * v * d) * U, c[1] + (Math.sin(w) * u + Math.cos(w) * v * d) * U];
  type K = { l: P2[]; w: number; vorn?: boolean };
  const T: K[] = [];
  if (g === "locker") T.push({ l: [at(-1, 0), at(5, 0)], w: 13 * U }, { l: [at(6, -2.6), at(12, -1.5)], w: f }, { l: [at(6, 2.2), at(12, 1.6)], w: f }, { l: [at(1, 5), at(7, 7)], w: f * 0.9 });
  if (g === "flach") T.push({ l: [at(-3, 0), at(5, 0)], w: 10 * U }, { l: [at(5, -1), at(17, -0.4)], w: f * 0.85 }, { l: [at(3, 2), at(15, 3.4)], w: f * 0.85 }, { l: [at(-2, 2), at(5, 6.4)], w: f * 0.85 });
  if (g === "offen") T.push({ l: [at(-1, 0), at(4, 0)], w: 14 * U }, ...([-34, -11, 12, 34].map((a, i) => ({ l: [at(5, a / 7), at(5 + [11, 14, 13.5, 10][i] * Math.cos(a * G), a / 7 + 14 * Math.sin(a * G))] as P2[], w: f * 0.85 }))), { l: [at(0, 6), at(5, 14)], w: f * 0.9 });
  // Faust um einen senkrechten Henkel: Handfläche dahinter, drei Finger greifen herum, Daumen liegt oben auf
  if (g === "henkel") T.push({ l: [at(-6, -3), at(-6, 5)], w: 14 * U }, ...([-5.4, 0, 5.4].map((v) => ({ l: [at(-6, v), at(1.5, v), at(3.4, v + 0.4)] as P2[], w: f, vorn: true }))), { l: [at(-7, -8), at(-1, -11), at(4, -10)], w: f, vorn: true });
  // Zeigefinger lang, die anderen eingerollt
  if (g === "zeig") T.push({ l: [at(-2, 0), at(3, 2)], w: 13 * U }, { l: [at(3, -3.4), at(21, -3.8)], w: f * 0.92 }, { l: [at(3, 1.6), at(8.5, 1.8)], w: f }, { l: [at(2, 5.6), at(7, 5.8)], w: f }, { l: [at(-1, -5), at(6, -7.6)], w: f * 0.85 });
  // Daumen und Zeigefinger halten etwas Kleines, die anderen Finger sind abgespreizt
  if (g === "spitz") T.push({ l: [at(-13, 0), at(-10, 3)], w: 12 * U }, { l: [at(-10, 6), at(-4, 9), at(0, 8)], w: f * 0.85 }, { l: [at(-11, 9), at(-6, 14), at(-2, 14)], w: f * 0.8 }, { l: [at(-10, -3), at(-5, -5.5), at(0.6, -2.2)], w: f * 0.92, vorn: true }, { l: [at(-10, 3), at(-5, 4), at(0.4, 1.8)], w: f * 0.92, vorn: true });
  const teil = T.filter((k) => lage === "ganz" || (lage === "finger") === !!k.vorn), hinten = teil.filter((k) => !k.vorn);
  for (const k of hinten) p.stroke(k.l, k.w + 2 * rand);
  for (const k of hinten) p.stroke(k.l, k.w, haut);
  for (const k of teil.filter((x) => x.vorn)) { p.stroke(k.l, k.w + 1.7 * rand); p.stroke(k.l, k.w, haut); }
};

const arm = (p: Pen, o: Anzug, j: ReturnType<typeof gelenke>["links"], z: Hand, s: number, licht: number, m: P2, lage: "ganz" | "flaeche" | "finger") => {
  const w = Math.atan2(j.h[1] - j.e[1], j.h[0] - j.e[0]), haut = o.skin!, stoff = o.mantel ?? o.jacket;
  if (lage === "finger") { hand(p, z, w, s, haut, "finger"); return; }
  const griffLang = z.griff === "spitz" ? 15 : z.griff === "henkel" ? 11 : z.griff === "flach" ? 5 : 3, gelenk = weg(j.h, (z.griff === "henkel" || z.griff === "spitz" ? (z.finger ?? w / G) * G + Math.PI : w + Math.PI), griffLang * U);
  const w2 = Math.atan2(gelenk[1] - j.e[1], gelenk[0] - j.e[0]), saum = weg(gelenk, w2 + Math.PI, 5 * U);
  p.stroke([saum, gelenk], 6.4 * U + 4 * U); p.stroke([saum, gelenk], 6.4 * U, haut);
  hand(p, z, w, s, haut, lage === "flaeche" ? "flaeche" : "ganz");
  const l = gebogen(j.a, j.e, saum), aermel = schlauch(l, 13.5 * U, 14.5 * U);
  p.stroke(l.slice(0, 2), 13.5 * U + 3.6 * U); p.poly(aermel, null, 3.4 * U); tuch(p, aermel, stoff, licht, m); tuch(p, kreis(j.a, 6.7 * U), stoff, licht, m);
  if (o.hemd) p.poly(schlauch([weg(gelenk, w2 + Math.PI, 7 * U), weg(gelenk, w2 + Math.PI, 3 * U)], 13 * U, 13 * U), o.hemd, 2.2 * U);
  if (o.aufschlag) { const u0 = weg(saum, w2 + Math.PI, 5.5 * U); p.poly(schlauch([u0, saum], 17 * U, 17.5 * U), o.aufschlag, 2.8 * U); }
  // Falten an der Innenseite des Ellbogens
  const zu = Math.atan2((j.a[1] + saum[1]) / 2 - j.e[1], (j.a[0] + saum[0]) / 2 - j.e[0]), inn = mitte(l[7], j.e, 0.1);
  if (abstand(j.a, saum) < 2 * ARM * 0.9) for (const q of [-0.35, 0.35]) p.stroke([weg(inn, zu + q, 5.5 * U), weg(inn, zu + q * 3, 0.5 * U)], 1.3 * U, mix(stoff, INK, 0.6));
};

const bein = (p: Pen, o: Anzug, j: ReturnType<typeof gelenke>["beine"][number], f: Fuss, fern: boolean) => {
  const hose = fern ? mul(o.pants, [0.72, 0.7, 0.8]) : o.pants, l = gebogen(j.a, j.k, j.f, 0.4), schuh = fern ? mul(o.boots, [0.72, 0.7, 0.8]) : o.boots, w = (f.ferse ?? 0) * G * f.zeh;
  p.poly(schlauch(l, 11.5 * U, 11 * U), hose, 2.9 * U);
  if (o.buttons && !o.latz) for (const q of [-0.22, 0.22]) p.stroke(l.map((x, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = abstand(a, b) || 1; return [x[0] - ((b[1] - a[1]) / d) * q * 11 * U, x[1] + ((b[0] - a[0]) / d) * q * 11 * U] as P2; }), 1.5 * U, mix(hose, o.buttons, 0.75));
  if (o.hemd || o.latz) { // fester Schuh: Hosensaum, Kappe, Sohle mit Absatz
    const S = (x: number, y: number): P2 => { const X = x * f.zeh * U, Y = y * U; return [j.f[0] + X * Math.cos(w) - Y * Math.sin(w), j.f[1] + X * Math.sin(w) + Y * Math.cos(w)]; };
    p.poly([S(-7, -4), S(5, -4), S(10, -2.4), S(19, 0), S(22.5, 4.4), S(-7.5, 4.4)], schuh, 2.8 * U); p.poly([S(-7.6, 4), S(-7.6, 6.6), S(22.4, 6.6), S(22.8, 4)], mix(schuh, INK, 0.5), 2 * U);
    p.poly(schlauch([mitte(j.f, j.k, 0.16), mitte(j.f, j.k, 0.03)], 13 * U, 13.6 * U), hose, 2.6 * U); return;
  }
  // Hausschuh: Sohle, Kappe über den Zehen, hinten offen
  const at = (x: number, y: number): P2 => { const X = x * f.zeh * U, Y = y * U; return [j.f[0] + X * Math.cos(w) - Y * Math.sin(w), j.f[1] + X * Math.sin(w) + Y * Math.cos(w)]; };
  p.stroke([at(0, -3), at(1, 3)], 8 * U + 4 * U); p.stroke([at(0, -4), at(1, 3)], 8 * U, o.skin!);
  p.poly([at(-7, 4), at(-6, 6.6), at(20, 6.6), at(22, 4)], mix(schuh, INK, 0.45), 2.4 * U);
  const kappe: P2[] = []; for (let i = 0; i <= 14; i++) { const t = Math.PI * (1 - i / 14); kappe.push(at(11.5 + 10 * Math.cos(t), 4 - 11 * Math.sin(t) ** 0.8)); }
  p.poly(kappe, schuh, 2.8 * U);
  p.stroke([at(2.5, 2), at(3.6, -3.4), at(6, -6.2)], 4.2 * U, mix(o.aufschlag ?? "#ffffff", "#ffffff", 0.2));
};

/** Schöße des Jacketts als Fläche: zum Zeichnen und zum Verdecken des abgewandten Arms */
const schoesse = (h: Haltung, j: ReturnType<typeof gelenke>) => {
  const s0 = Math.sin(h.dreh * G) * 0.78, T = (s: number, t: number): P2 => { const c = j.ruecken(t), n = j.normal(t), b = j.breite(t) * s; return [c[0] + n[0] * b, c[1] + n[1] * b]; };
  const R = T(1, 0.3), L = T(-1, 0.3), yu = j.becken[1] + 0.2 * j.HH, xm = (R[0] + L[0]) / 2, b0 = (R[0] - L[0]) / 2, b1 = b0 * 1.1, xu = j.becken[0] + h.schwung * 0.5, xo = xm + s0 * b0, xs = xu + s0 * b1 * 0.85, K: P2[] = [];
  for (let i = 0; i <= 6; i++) { const t = i / 6; K.push([R[0] + (xu + b1 - R[0]) * t ** 0.8, R[1] + (yu - 5 * U - R[1]) * t]); }
  K.push([xu + b1 - 4 * U, yu], [xs + 13 * U, yu + 1.5 * U], [xs + 5 * U, yu - 3 * U], [xs + 1.5 * U, yu - 13 * U], [xs - 3 * U, yu - 2 * U], [xs - 10 * U, yu + 1.5 * U], [xu - b1 + 4 * U, yu]);
  for (let i = 6; i >= 0; i--) { const t = i / 6; K.push([L[0] + (xu - b1 - L[0]) * t ** 0.8, L[1] + (yu - 5 * U - L[1]) * t]); }
  return { R, L, yu, b1, xu, xo, xs, K };
};

const rumpf = (p: Pen, o: Anzug, h: Haltung, j: ReturnType<typeof gelenke>, licht: number, ow: number, dick: number) => {
  const stoff = o.mantel ?? o.jacket, dunkel = mix(stoff, INK, 0.62), s0 = Math.sin(h.dreh * G) * 0.78;
  const T = (s: number, t: number): P2 => { const c = j.ruecken(t), n = j.normal(t), b = j.breite(t) * s; return [c[0] + n[0] * b, c[1] + n[1] * b]; };
  const N = 26, K: P2[] = []; for (let i = 0; i <= N; i++) K.push(T(1, 1 - i / N)); for (let i = 0; i <= N; i++) K.push(T(-1, i / N));
  tuch(p, K, stoff, licht, j.ruecken(0.55));
  p.clip(K, () => {
    if (o.mantel) {
      const q = 1 - 0.25 * Math.abs(s0), hemd: P2[] = [T(s0 - 0.42 * q, 1.02), T(s0 + 0.42 * q, 1.02), T(s0 + 0.3 * q, 0.75), T(s0 + 0.02, 0.34), T(s0 - 0.3 * q, 0.75)];
      p.poly(hemd, o.jacket, 1.4 * U);
      for (const t of [0.72, 0.58]) p.dot(...T(s0, t), 1.7 * U, mix(o.jacket, INK, 0.6));
      for (const s of [-1, 1]) p.poly([T(s0 + s * 0.3 * q, 1.05), T(s0 + s * 0.74 * q, 0.98), T(s0 + s * 0.66 * q, 0.72), T(s0 + s * 0.12, 0.27), T(s0 - s * 0.03, 0.3), T(s0 + s * 0.2 * q, 0.68)], o.aufschlag ?? stoff, 1.7 * U);
      const ta = s0 > 0.1 ? -0.42 : 0.5; p.poly([T(ta - 0.2, 0.62), T(ta + 0.2, 0.62), T(ta + 0.19, 0.48), T(ta - 0.19, 0.48)], mix(stoff, INK, 0.12), 1.4 * U);
    }
    if (o.hemd && !o.mantel) {
      const q = 1 - 0.25 * Math.abs(s0); p.poly([T(s0 - 0.5 * q, 1.03), T(s0 + 0.5 * q, 1.03), T(s0 + 0.36 * q, 0.7), T(s0 + 0.03, 0.27), T(s0 - 0.03, 0.27), T(s0 - 0.36 * q, 0.7)], o.hemd, 1.4 * U);
      if (o.tie) { p.poly([T(s0 - 0.07, 0.9), T(s0 + 0.07, 0.9), T(s0 + 0.13, 0.46), T(s0, 0.34), T(s0 - 0.13, 0.46)], o.tie, 1.7 * U); p.poly([T(s0 - 0.13, 0.98), T(s0 + 0.13, 0.98), T(s0 + 0.075, 0.85), T(s0 - 0.075, 0.85)], o.tie, 1.7 * U); }
      for (const s of [-1, 1]) p.poly([T(s0 + s * 0.4 * q, 1.05), T(s0 + s * 0.78 * q, 0.96), T(s0 + s * 0.84 * q, 0.74), T(s0 + s * 0.62 * q, 0.7), T(s0 + s * 0.7 * q, 0.64), T(s0 + s * 0.05, 0.22), T(s0 - s * 0.01, 0.27), T(s0 + s * 0.27 * q, 0.68)], mix(stoff, INK, 0.16), 1.7 * U);
      const e = s0 > 0.1 ? -0.44 : 0.62; if (o.tuch) p.poly([T(e - 0.12, 0.62), T(e - 0.06, 0.73), T(e, 0.65), T(e + 0.07, 0.72), T(e + 0.12, 0.61)], o.tuch, 1.4 * U); p.stroke([T(e - 0.17, 0.605), T(e + 0.17, 0.6)], 2 * U, dunkel);
    }
    if (h.fleck) { // nasser Kaffee: dunkler Kern mit Spritzern
      const k = h.fleck; for (const [s, t, r] of [[0.02, 0.5, 7.5], [0.1, 0.44, 5], [-0.09, 0.45, 4.6], [0.03, 0.39, 4.4], [-0.05, 0.57, 3], [0.3, 0.6, 3.4], [-0.32, 0.6, 2.8], [0.33, 0.33, 2.6], [0.04, 0.23, 4]]) { const c = T(s0 + s, t); p.ell(c[0], c[1], r * U * k, r * 0.92 * U * k, "#6b3a1c", 0); }
    }
  });
  p.inkRing(K, ow, dick, 0.4);
  if (o.mantel) { // Schoß des Mantels: hängt senkrecht vom Gürtel, auch wenn der Oberkörper sich neigt
    const y1 = j.becken[1] + 0.56 * j.HH, oR = T(1, 0.22), oL = T(-1, 0.22), b0 = (oR[0] - oL[0]) / 2, y0 = (oR[1] + oL[1]) / 2, zug = (h.fuesse[0].x + h.fuesse[1].x) / 2 - j.becken[0], x0 = (oR[0] + oL[0]) / 2, b1 = b0 * 1.12 + Math.abs(h.fuesse[1].x - h.fuesse[0].x) * 0.12, xu = j.becken[0] + zug * 0.35 + h.schwung, K: P2[] = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8; K.push([x0 + b0 + (xu + b1 - x0 - b0) * t ** 0.8, oR[1] + (y1 - oR[1]) * t]); }
    for (let i = 1; i < 12; i++) { const t = i / 12; K.push([xu + b1 - 2 * b1 * t, y1 + 7 * Math.sin(t * Math.PI) + 2.5 * Math.sin(t * 19)]); }
    for (let i = 8; i >= 0; i--) { const t = i / 8; K.push([x0 - b0 + (xu - b1 - x0 + b0) * t ** 0.8, oL[1] + (y1 - oL[1]) * t]); }
    tuch(p, K, stoff, licht, j.ruecken(0.55));
    p.clip(K, () => { const x = xu + s0 * b1 * 0.75, xo = x0 + s0 * b0; p.stroke([[xo, y0], [mitte([xo, y0], [x, y1], 0.6)[0] + 3, y0 + (y1 - y0) * 0.6], [x + 5, y1 + 14]], 1.9 * U, dunkel); for (const q of [-0.55, 0.42]) p.stroke([[x0 + q * b0, y0 + 26], [xu + q * b1 * 1.1, y1 - 8]], 1.3 * U, dunkel); });
    p.poly(K, null, ow * 0.8);
  }
  if (o.hemd && !o.mantel) { // Schöße des Jacketts: hängen von der Taille über die Hüfte, vorn offen
    const { R, L, yu, b1, xu, xo, xs, K } = schoesse(h, j);
    tuch(p, K, stoff, licht, j.ruecken(0.55)); p.stroke(K.slice(0, -1).concat([K[K.length - 1]]), ow * 0.8);
    p.stroke([[xo, (R[1] + L[1]) / 2 - 3 * U], mitte([xo, R[1]], [xs, yu], 0.55), [xs + 1.5 * U, yu - 13 * U]], 1.8 * U, dunkel); for (const t of [0.1, 0.45]) { const c = mitte([xo, (R[1] + L[1]) / 2], [xs, yu - 13 * U], t); p.dot(c[0] + 5 * U, c[1], 2.1 * U, dunkel); }
    for (const s of [-1, 1]) { const x = xu + (s0 * 0.35 + s * 0.6) * b1, y = yu - 19 * U; if (Math.abs(x - xs) > 13 * U) p.poly([[x - 7.5 * U, y], [x + 7.5 * U, y], [x + 7 * U, y + 5 * U], [x - 7 * U, y + 5 * U]], mix(stoff, INK, 0.16), 1.4 * U); }
  }
  if (o.latz) { // Hose bis zur Taille, Latz, Träger, Tasche
    const hell = mix(o.pants, "#ffffff", 0.16), kn = o.buttons ?? "#ffd987", q = (s: number) => grenze(s * 0.56 + s0 * 0.42, -0.97, 0.97), U1: P2[] = []; for (let i = 0; i <= 10; i++) U1.push(T(-0.985 + 1.97 * (i / 10), 0.33 - 0.03 * Math.cos(i / 10 * Math.PI * 2)));
    const unten: P2[] = []; for (let i = 0; i <= 10; i++) unten.push(T(0.985 - 1.97 * (i / 10), 0.02)); tuch(p, [...U1, ...unten], o.pants, licht, j.ruecken(0.55)); p.stroke(U1, 2.6 * U);
    for (const s of [-1, 1]) p.stroke([T(q(s * 0.8), 0.64), T(q(s * 1.02), 0.82), T(grenze(s * 0.6 + s0 * 0.25, -0.95, 0.95), 0.965)], 7.4 * U + 4 * U); for (const s of [-1, 1]) p.stroke([T(q(s * 0.8), 0.64), T(q(s * 1.02), 0.82), T(grenze(s * 0.6 + s0 * 0.25, -0.95, 0.95), 0.965)], 7.4 * U, o.pants);
    p.poly([T(q(-1.05), 0.31), T(q(-0.98), 0.66), T(q(0.98), 0.66), T(q(1.05), 0.31)], o.pants, 2.6 * U); p.poly([T(q(-0.5), 0.4), T(q(-0.5), 0.55), T(q(0.5), 0.55), T(q(0.5), 0.4)], hell, 1.8 * U); for (const s of [-1, 1]) { const c = T(q(s * 0.8), 0.635); p.dot(c[0], c[1], 3.4 * U, INK); p.dot(c[0], c[1], 2.2 * U, kn); }
  }
  if (o.mantel) { // Gürtel mit Schleife
    const g: P2[] = []; for (let i = 0; i <= 10; i++) { const s = -0.99 + 1.98 * (i / 10); g.push(T(s, 0.235 - 0.025 * Math.cos(s * 1.5))); }
    const band = mix(o.aufschlag ?? stoff, INK, 0.08), k = T(s0, 0.215); p.band(g, band, 5.4 * U, 1.7 * U);
    for (const [dx, dy] of [[-6, 21], [5, 25]]) p.poly(schlauch([k, [k[0] + dx * 0.5 * U, k[1] + dy * 0.55 * U], [k[0] + dx * U + h.schwung * 0.8, k[1] + dy * U]], 4 * U, 5.4 * U), band, 1.8 * U);
    p.ell(k[0], k[1], 4.4 * U, 3.8 * U, band, 1.9 * U);
  }
};

const kopf = (p: Pen, o: Anzug, h: Haltung, j: ReturnType<typeof gelenke>, licht: number, ow: number, dick: number) => {
  const H = j.H, [cx, cy] = j.kopf, dreh = h.kopf.dreh, nick = Math.sin(h.kopf.nick * G), haut = o.skin!, haar = o.hair ?? "#5a3a2c", ha = mul(haar, [0.7, 0.68, 0.8]);
  p.rot = [h.kopf.neig * G, cx, cy];
  const lichtK = licht - h.kopf.neig * G, K = blobPts(cx, cy, { ...H, rot: 0 });
  /** Punkt auf dem Kopf: Länge (Grad, 0 = Gesichtsmitte) und Höhe (-1 Scheitel, 1 Kinn). `tief` = Tiefe zur Kamera */
  const auf = (lam: number, y: number, r = 1): P2 => { const Y = grenze(y + nick * 0.42 * Math.cos((lam + dreh) * G), -0.985, 0.985), q = (1 - Math.abs(Y) ** 2.15) ** (1 / 2.15); return [cx + A * r * q * Math.sin((lam + dreh) * G), cy + H.b * r * Y]; }, tief = (lam: number) => Math.cos((lam + dreh) * G);
  const ohr = (lam: number) => { const [x, y] = auf(lam, 0.1, 1.0), k = grenze(1 - Math.abs(tief(lam)) * 0.1, 0.6, 1), s = Math.sign(x - cx); p.ell(x + s * (tief(lam) < 0.35 ? 3 * U : 0), y, 7 * U * k, 9.5 * U, haut, 2.8 * U); p.arc(x + s * (tief(lam) < 0.35 ? 3.4 * U : 0), y, 3.2 * U, 4.8 * U, s > 0 ? 250 : 70, s > 0 ? 440 : 290, 1.6 * U, mix(haut, INK, 0.55)); };
  for (const l of [-93, 93]) if (tief(l) < 0.35 && tief(l) > -0.55) ohr(l);
  p.shadedFill(K, haut, mul(haut, HAUT), lichtK, H.a, 0.5, 0.95, 1.4);
  p.inkRing(K, ow, dick - h.kopf.neig * G);
  // Haare: Ansatz läuft über die Stirn, vor dem Ohr nach unten und um den Hinterkopf
  const ansatz = (l: number) => { const a = Math.abs(l); return a < 48 ? -0.69 + 0.05 * Math.cos(l * 0.12) - 0.06 * Math.cos((l + 18) * 3 * G) : a < 72 ? -0.69 + ((a - 48) / 24) * 0.59 : a < 84 ? -0.1 : a < 104 ? -0.14 : Math.min(0.62, -0.14 + ((a - 104) / 26) * 0.76); };
  const L: P2[] = [], von = -90 - dreh, bis = 90 - dreh; for (let i = 0; i <= 44; i++) { const l = von + ((bis - von) * i) / 44; L.push(auf(l, ansatz(l), i === 0 || i === 44 ? 1.03 : 1)); }
  const yL = L[0][1], yR = L[44][1], oben: P2[] = [], wR = Math.asin(grenze((yR - cy) / (H.b * 1.04), -1, 1)), wL = -Math.PI - Math.asin(grenze((yL - cy) / (H.b * 1.04), -1, 1));
  // vom Bett zerzaust: Wirbel am Hinterkopf, der bei der Drehung mitwandert
  const wirbel = -Math.PI / 2 - Math.sin(dreh * G) * 0.75;
  for (let i = 0; i <= 60; i++) { const w = wR + ((wL - wR) * i) / 60, d = w - wirbel, z = o.frisur ? 0 : (1 - Math.abs((((i * 0.31) % 1) + 1) % 1 - 0.35) * 1.5), st = Math.exp(-((d / 0.42) ** 2)) * 0.2 * Math.max(0, z) + 0.022 * Math.max(0, Math.sin(i * 1.7)), e = Math.abs(Math.cos(w)) ** (2 / 2.05), f = Math.abs(Math.sin(w)) ** (2 / (w < 0 ? 1.85 : 2.3)); oben.push([cx + Math.sign(Math.cos(w)) * e * A * (1.045 + st), cy + Math.sign(Math.sin(w)) * f * H.b * (1.05 + st)]); }
  if (o.frisur === "glatze") { // Haarkranz: nur seitlich und hinten
    const B: [P2, number][] = []; for (const s of [-1, 1]) { const e = 90 - s * dreh; if (e < 72) continue; for (let l = 90; l <= Math.max(90, e) + 1; l += 13) for (const [y, r] of [[-0.36, 8], [-0.17, 9.5], [0.06, 8.5]]) if (l > 95 || y < 0 || e < 100) B.push([auf(s * Math.min(l, e), y + 0.03 * Math.sin(l + y * 9), 1.0), r * U]); }
    for (const [c, r] of B) p.dot(...c, r + ow * 0.42, INK); for (const [c, r] of B) p.dot(...c, r, haar); for (const [c, r] of B) p.arc(c[0], c[1], r * 0.62, r * 0.62, 30, 110, 1.3 * U, ha);
    p.stroke([auf(-26, -0.72), auf(-12, -0.79), auf(4, -0.8)], 2.4 * U, mix(haut, "#ffffff", 0.6));
  } else {
  const F = [...L, ...oben]; p.shadedFill(F, haar, ha, lichtK, H.a, 0.4, 0.8, 1.35); p.poly(F, null, ow * 0.72);
  p.clip(F, () => { for (const [l, y0, y1] of [[-38, -0.93, -0.66], [-12, -0.95, -0.72], [24, -0.94, -0.7], [52, -0.8, -0.5], [-70, -0.7, -0.3], [-112, -0.6, 0.1], [112, -0.6, 0.1], [-138, -0.5, 0.3], [138, -0.5, 0.3]]) if (tief(l) > 0.1) p.stroke([auf(l * 0.8, y0), auf(l * 0.93, (y0 + y1) / 2), auf(l, y1)], 1.5 * U, mix(haar, "#ffffff", 0.22)); });
  }
  for (const l of [-93, 93]) if (tief(l) >= 0.35) ohr(l);
  // Augen: weißes Oval, Pupille folgt dem Blick, Lider liegen darüber
  const M = h.miene, falte = mix(haut, INK, 0.9);
  ([-1, 1] as const).forEach((s, i) => {
    const l = s * 19.5; if (tief(l) < 0.12) return;
    const [x, y] = auf(l, -0.02), k = grenze(tief(l) * 1.12, 0.45, 1), rx = 10.4 * U * k, ry = 12.6 * U, rp = 4.7 * U * M.pupille, oval: P2[] = []; for (let q = 0; q < 40; q++) oval.push([x + rx * Math.cos(q * 9 * G), y + ry * Math.sin(q * 9 * G)]);
    const offen = 1 - grenze(h.zu, 0, 1), lid = y - ry + 2 * ry * grenze(1 - (1 - grenze(M.lid[i] - 0.02 + Math.max(0, h.blick[1]) * 0.14, 0, 1)) * offen, 0, 1), unter = y + ry - 2 * ry * M.unterlid[i], zu = lid >= unter - 2;
    if (zu) { p.arc(x, y + 2 * U, rx, 5 * U, 15, 165, 3.2 * U); } else {
      p.poly(oval, "#ffffff", 0);
      p.clip(oval, () => { const px = x + h.blick[0] * (rx - rp * 0.8), py = y + h.blick[1] * (ry - rp * 0.95); p.ell(px, py, rp * Math.max(0.75, k), rp * 1.16, INK, 0); p.poly([[x - rx - 9, y - ry - 9], [x + rx + 9, y - ry - 9], [x + rx + 9, lid], [x - rx - 9, lid]], mul(haut, [0.95, 0.86, 0.84]), 0); if (M.unterlid[i] > 0) p.poly([[x - rx - 9, y + ry + 9], [x + rx + 9, y + ry + 9], [x + rx + 9, unter + 2], [x, unter - 3], [x - rx - 9, unter + 2]], haut, 0); });
      p.poly(oval, null, 2.3 * U);
      const halb = (Y: number) => rx * Math.sqrt(Math.max(0, 1 - ((Y - y) / ry) ** 2)); if (lid > y - ry + 3) p.stroke([[x - halb(lid) - 1.5 * U, lid], [x + halb(lid) + 1.5 * U, lid]], 3.4 * U);
      if (M.unterlid[i] > 0) p.stroke([[x - halb(unter), unter + 2], [x, unter - 3], [x + halb(unter), unter + 2]], 2 * U);
    }
    // Braue als kräftiger, gebogener Strich
    const by = y - ry - (5.6 + M.braue[i] * 0.36) * U, bw = 10.5 * U * Math.max(0.62, k), n = Math.tan(M.brauenwinkel[i] * G) * bw * s, B: P2[] = []; for (let q = 0; q <= 8; q++) { const t = q / 4 - 1; B.push([x + bw * t, by + n * t - 2.4 * U * (1 - t * t)]); }
    p.poly(schlauch(s > 0 ? B : [...B].reverse(), 5.6 * U, 2.6 * U), mix(haar, INK, 0.45), 1.2 * U);
  });
  // Nase: eigenes Merkmal unserer Figuren und klarster Zeiger der Blickrichtung
  const [nx, ny] = auf(0, 0.23, 1.02), sd = Math.sin(dreh * G), nX = nx + sd * 5 * U, nas = mix(haut, "#e08a72", 0.42);
  p.ell(nX, ny, (6.4 + 2.2 * Math.abs(sd)) * U, 5.6 * U, nas, 2.4 * U);
  // Mund
  const mo = M.mund, [mx, my] = auf(0, 0.57, 0.98), k = Math.max(0.5, Math.cos(dreh * G)), b = 13 * U * mo.breit * k, sch = Math.tan(mo.schief * G), lip = (t: number): P2 => [mx + b * t, my - mo.bogen * 5.4 * U * (t * t - 0.4) + b * t * sch];
  const L1: P2[] = []; for (let i = 0; i <= 16; i++) L1.push(lip(i / 8 - 1));
  if (mo.offen > 0.05) {
    const O: P2[] = []; for (let i = 0; i < 36; i++) { const w = i * 10 * G; O.push([mx + b * Math.cos(w) * (Math.sin(w) > 0 ? 0.92 : 1), my + 2 * U + mo.offen * 11 * U * Math.sin(w) - mo.bogen * 2 * U * Math.cos(w) ** 2]); }
    p.poly(O, MUND, 0); p.clip(O, () => p.ell(mx, my + 2 * U + mo.offen * 11 * U, b * 0.7, mo.offen * 5.5 * U, ZUNGE, 0)); p.poly(O, null, 2.8 * U);
  } else { p.stroke(L1, 3.3 * U); if (mo.bogen > 0.5) for (const t of [-1, 1]) { const [x, y] = lip(t); p.stroke([[x - 1.2 * U * t, y - 2.6 * U], [x + 1.8 * U * t, y + 1.4 * U]], 1.9 * U, falte); } }
  if (o.moustache) { const q = Math.max(0.55, Math.cos(dreh * G)), B: P2[] = [[0, -5], [7, -6], [14, -2], [18, 3], [12, 3.4], [5, 1.4], [0, 0.4], [-5, 1.4], [-12, 3.4], [-18, 3], [-14, -2], [-7, -6]].map(([x, y]) => [mx + x * U * q, my + (y - 6.5 - 2.5 * mo.offen - (mo.bogen - 0.1) * 5.5 * (x / 18) ** 2) * U] as P2); p.poly(B, o.moustache, 2.4 * U); }
  if (o.helm) { // Schale über dem Haar, Krempe läuft um die Stirn, Rippe und Lampe wandern mit der Drehung
    const he = o.helm, hd = mul(he, [0.72, 0.68, 0.8]), rand = (y: number, r: number) => { const q: P2[] = []; for (let i = 0; i <= 28; i++) q.push(auf(von + ((bis - von) * i) / 28, y, r)); return q; };
    const R = rand(-0.5, 1.1), a0 = Math.atan2((R[28][1] - cy) / H.b, (R[28][0] - cx) / A), a1 = -Math.PI - Math.atan2((R[0][1] - cy) / H.b, -(R[0][0] - cx) / A), schale: P2[] = []; for (let i = 0; i <= 40; i++) { const w = a0 + ((a1 - a0) * i) / 40; schale.push([cx + Math.cos(w) * A * 1.13, cy + Math.sin(w) * H.b * 1.19]); }
    p.shadedFill([...R, ...schale], he, hd, lichtK, H.a, 0.45, 0.85, 1.35); p.poly([...R, ...schale], null, ow * 0.8);
    if (tief(0) > 0.1) { const g: P2[] = []; for (let i = 0; i <= 10; i++) { const y = -0.56 - 0.42 * (i / 10); g.push([auf(0, y, 1.1)[0] - Math.sin(dreh * G) * 6 * U * (i / 10), cy + (auf(0, y, 1.12)[1] - cy) * (1 + 0.14 * (i / 10))]); } p.stroke(g, 7 * U, hd); p.stroke(g, 4 * U, mix(he, "#ffffff", 0.3)); }
    const u = rand(-0.44, 1.16), k = rand(-0.56, 1.15); p.poly([...u, ...k.reverse()], he, 2.6 * U);
    if (o.helmlampe && tief(0) > 0.1) { const [lx, ly] = auf(0, -0.7, 1.12); p.ell(lx, ly, 8.4 * U, 8.4 * U, "#4a4f66", 2.6 * U); p.ell(lx, ly, 5.4 * U, 5.4 * U, "#fff3b8", 1.4 * U); }
  }
  p.rot = null;
};

/** `lagen` = Arme, die als eigene Karte vor oder hinter einem Gegenstand liegen; sie fehlen dann im Körper */
export const zeichneFigur = (p: Pen, o: Anzug, h: Haltung, lage: Lage = "alles", opts: { licht?: number; seed?: number; lagen?: ("links" | "rechts")[] } = {}) => {
  const licht = opts.licht ?? -120 * G, j = gelenke(h, opts.seed), ow = 5 * U, dick = thickAngle(licht), S = { links: -1, rechts: 1 } as const;
  const [teil, seite] = lage.split("_") as [string, "links" | "rechts" | undefined];
  if (seite) {
    arm(p, o, j[seite], h[seite], S[seite], licht, j.ruecken(0.55), teil === "finger" ? "finger" : "flaeche");
    if (h[seite].hinten && teil === "arm") { // abgewandter Arm auf eigener Karte: Was hinter Rumpf und Kopf liegt, fehlt
      const R: P2[] = []; for (const s of [1, -1]) for (let i = 0; i <= 26; i++) { const t = s > 0 ? 1 - i / 26 : i / 26, c = j.ruecken(t), n = j.normal(t), b = j.breite(t) * s; R.push([c[0] + n[0] * b, c[1] + n[1] * b]); }
      p.g.save(); p.g.globalCompositeOperation = "destination-out"; p.poly(R, "#000", 0); if (o.hemd && !o.mantel) p.poly(schoesse(h, j).K, "#000", 0); p.poly(blobPts(...j.kopf, { ...j.H, rot: 0 }), "#000", 0); p.g.restore();
    }
    return;
  }
  const da = (["links", "rechts"] as const).filter((s) => lage === "alles" || !opts.lagen?.includes(s));
  for (const s of da) if (h[s].hinten) arm(p, o, j[s], h[s], S[s], licht, j.ruecken(0.55), "ganz");
  // das Bein auf der abgewandten Seite zuerst
  const fern = h.dreh > 0 ? 1 : 0; for (const i of [fern, 1 - fern] as (0 | 1)[]) bein(p, o, j.beine[i], h.fuesse[i], i === fern && Math.abs(h.dreh) > 15);
  rumpf(p, o, h, j, licht, ow, dick);
  kopf(p, o, h, j, licht, ow, dick);
  for (const s of da) if (!h[s].hinten) arm(p, o, j[s], h[s], S[s], licht, j.ruecken(0.55), "ganz");
};
