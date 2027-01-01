// Spielende Figur: Statt fertiger Posen hat sie Gelenke. Becken, Rückenlinie, Kopf, Blick, Hände und Füße werden einzeln
// gesetzt ("haltung" im Plan, docs/FIGUREN.md). Reine 2D-Zeichnung ohne three.js; auf die Bühne stellt sie src/lib/spiel.ts.
// Maße wie toon.ts: Zeichenfläche 600 x 1000, Sohlen bei y = 975, Mitte x = 300. Winkel in Grad, + dreht oder neigt nach Bild-rechts.
import type { Wesen } from "./reaktion";
import { zeichneD } from "./figur_d";
import { zeichneE, type Zug } from "./figur_e";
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
  /** Arm vor oder hinter dem Körper */ hinten?: boolean; /** nur mit `richtung`: so weit vor dem Körper liegt die freie Hand, Zeichenmaße. Fehlt es, aus der Armbeuge geschätzt */ weit?: number; /** Meter vor der Körperkarte, zur Kamera hin; ein Ziel im Raum setzt es selbst */ vor?: number;
  /** setzt auftritt.ts: So viel Armlängen läge das Ziel weg. Der Arm endet vorher, kontakte_pruefen.mjs meldet es */ zuWeit?: number; /** freie Hand darf vor das eigene Gesicht (Stirn reiben, gähnen); sonst bleibt sie darunter (Figuren „C“) */ gesicht?: boolean; /** Griff ohne Bedeutung für die Handlung: Ein fehlendes `mit` hält den Render nicht auf */ nebenbei?: boolean;
  /** Umweg der Hand auf halbem Weg, in Zeichenmaßen: Hände fliegen Bögen, keine Geraden */ bogen?: P2;
};
export type Fuss = { /** nur im Sitzen, rechnet auftritt.ts: Fuß so weit vor der Hüfte (zur Kamera), und wie viel tiefer er deshalb im Bild liegt */ vor?: number; tief?: number; /** nur mit `richtung`: Schritt nach vorn (+) oder hinten (-), Zeichenmaße */ schritt?: number; x: number; /** Höhe über dem Boden */ hoch?: number; /** Zehenrichtung -1 bis 1, dazwischen verkürzt */ zeh: number; /** Ferse angehoben, minus = Zehen angehoben, Grad */ ferse?: number };
/** Körperbau, 1 = wie bisher: Breite des Rumpfs, Bauch, Länge des Rumpfs, Kopf breit und hoch */
export type Statur = { breit?: number; bauch?: number; rumpf?: number; kopf?: P2 };
export type Haltung = {
  /** Körperdrehung aus der Frontansicht, -180 bis 180. Ab 90 sieht man den Rücken */ dreh: number;
  /** Oberkörper nach vorn (+) oder hinten (-), dorthin, wohin die Brust zeigt: im Profil eine Neigung, von vorn eine Verkürzung. `schub`: Hüfte nach vorn oder hinten, Zeichenmaße */ neige: number; schub: number;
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
  /** 0 = steht, 1 = sitzt. Sitzhöhe und Platz kommen von der Marke des Orts (`sitz`). Dazwischen steht die Figur gerade auf */ sitz: number;
  /** Körperbau aus dem Anzug, setzt auftritt.ts */ statur?: Statur; /** Schulter geht beim Greifen mit, [links, rechts] in Zeichenmaßen, setzt auftritt.ts */ greif?: [P2, P2]; /** Figuren „C“, setzt auftritt.ts: Wer normal steht, hat fast gerade Beine. Die Knie knicken erst, wenn die Hüfte sinkt oder ein Fuß sich hebt */ gerade?: boolean;
  /** setzt nur `richtung` (auftritt.ts): links und rechts gehören zum Körper, die Schultern wandern bei der Drehung aneinander vorbei */ rundum?: boolean;
  /** nur Figuren „E“, setzt place.ts aus der Lage vor vier Bildern: So weit hängen Bauch und Unterarme der Bewegung nach, `stauch` > 0 = der Körper sinkt. Zeichenmaße */ folge?: { rumpf: number; stauch: number; links: P2; rechts: P2; /** Armbogen (Ellbogen gegen die Mitte von Schulter und Hand), gemittelt über acht Bilder: Er wandert auf die andere Seite, statt umzuklappen */ bogen: { links: P2; rechts: P2 } };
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
  lauscht: m(0.1, 0.16, [9, 15], [6, 12], [0.55, 0, -0.15, 5], 1.08),
  fragt: m(0.2, 0, [2, 18], [-4, 12], [0.7, 0.12, -0.2, -6]),
  skeptisch: m(0.36, 0.22, [-6, 9], [-10, 4], [0.9, 0, -0.35, 7], 0.94),
  friert: m(0.3, 0.34, [6, 5], [15, 15], [0.85, 0.2, -0.7, 3], 0.9),
  peinlich: m(0.26, 0.1, [12, 10], [18, 16], [1.15, 0, -0.5, 9], 0.9),
  // Gefühle aus reaktion.ts: jedes an Brauen, Lidern und Mund allein zu erkennen
  ueberrascht: m(0, 0, [19, 21], [3, 3], [0.5, 0.5, 0, 0], 0.88),
  misstrauisch: m(0.5, 0.3, [-9, 10], [-17, 3], [0.8, 0, -0.35, 9], 0.92),
  konzentriert: m(0.36, 0.26, [-7, -7], [-11, -11], [0.55, 0, 0.05, 7]),
  neugierig: m(0.05, 0, [17, 9], [9, 4], [0.85, 0.16, 0.5, 4], 1.14),
  verlegen: m(0.34, 0.12, [9, 11], [19, 17], [1.15, 0, 0.45, 11], 0.9),
  freudig: m(0.14, 0.34, [12, 12], [5, 5], [1.35, 0.62, 1.1, 0], 1.08),
  veraergert: m(0.34, 0.2, [-10, -10], [-24, -24], [1, 0, -0.95, 3], 0.9),
  aengstlich: m(0, 0.08, [14, 14], [25, 25], [1.15, 0.24, -0.9, 0], 0.66),
  erleichtert: m(0.62, 0.1, [7, 7], [13, 13], [0.95, 0.3, 0.75, 0]),
} satisfies Record<string, Miene>;

export const STAND: Haltung = {
  dreh: 0, neige: 0, schub: 0, becken: [0, 0], beuge: 0, rund: 0, schulter: 0, kopf: { dreh: 0, nick: 0, neig: 0, vor: 0, hoch: 0 }, blick: [0, 0], miene: MIENEN.ruhig,
  fleck: 0, zu: 0, schwung: 0, sitz: 0, trage: { zu: [0, 40], vor: 0.17, kipp: 0 },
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
/** so viel Beinlänge ist im Stand übrig */
const LOCKER = 30;
const A = 118, W = 2 * A, U = W / 100, SOHLE = 975, BEIN = 318, ARM = 142;
/** Knöchel: Bei gehobener Ferse rollt der Fuß über den Ballen, bei gehobener Zehe (minus) über die Hacke. Der Aufstandspunkt bleibt liegen */
export const knoechel = (f: Fuss): P2 => { const w = (f.ferse ?? 0) * G * f.zeh, b: P2 = [((f.ferse ?? 0) >= 0 ? 14 : -6) * U * f.zeh, 6.6 * U]; return [f.x + b[0] - b[0] * Math.cos(w) + b[1] * Math.sin(w), SOHLE - 17 - (f.hoch ?? 0) + b[1] - b[0] * Math.sin(w) - b[1] * Math.cos(w)]; };
/** Beinlänge in Zeichenmaßen */
export const HUEFTE = SOHLE - BEIN + 12, BEINLAENGE = BEIN, ARMLAENGE = 2 * ARM;
/** alle Gelenkpunkte einer Haltung. `zug` > 1: Hand liegt weiter weg, als der Arm lang ist. */
export const gelenke = (h: Haltung, seed = 1) => {
  const sd = Math.sin(h.dreh * G), cd = Math.cos(h.dreh * G), ng = h.neige ?? 0, seit = h.rundum ? grenze(cd * 2.2, -1, 1) : 1, B = h.beuge + ng * sd, R = h.rund + 0.4 * ng * sd;
  const st = h.statur, H0 = headBlob(seed, A, h.rundum ? grenze(Math.sin(h.kopf.dreh * G) * 3, -1, 1) || 1e-6 : Math.sign(h.kopf.dreh)), H = st?.kopf ? { ...H0, a: H0.a * st.kopf[0], b: H0.b * st.kopf[1] } : H0, HH = 2 * H0.b * (st?.rumpf ?? 1), becken: P2 = [300 + h.becken[0] + ((h.schub ?? 0) - ng * 1.5) * sd, SOHLE - BEIN + 12 + h.becken[1]], rumpf = 1.04 * HH * Math.cos(ng * cd * G);
  // Rückenlinie: unten senkrechter, oben mehr geneigt, wenn der Rücken rund ist
  const ruecken = (t: number): P2 => {
    let p = becken; const n = 12, ziel = Math.min(1, Math.max(0, t));
    for (let i = 0; i < n; i++) { const s = (i + 0.5) / n, w = (B + R * (s - 0.5) * 2 - 90) * G; p = weg(p, w, (rumpf / n) * grenze(ziel * n - i, 0, 1)); }
    return t < 0 ? [p[0], p[1] - t * rumpf] : t > 1 ? weg(p, (B + R - 90) * G, (t - 1) * rumpf) : p;
  };
  const normal = (t: number): P2 => { const w = (B + (t < 0 ? -R : R * (Math.min(1, t) - 0.5) * 2)) * G; return [Math.cos(w), Math.sin(w)]; };
  const hals = ruecken(0.99), kopf: P2 = [hals[0] + h.kopf.vor + Math.sin((B + R) * 0.6 * G) * H.b * 0.85, hals[1] - H.b * 0.86 * Math.cos((B + R) * 0.45 * G) - h.kopf.hoch + H.b * 0.9 * Math.sin(Math.abs(ng) * G) * Math.abs(cd)];
  const breite = (t: number) => { const s = Math.abs(2 * grenze(t, 0, 1) - 1); return 0.385 * W * (1 - 0.2 * Math.abs(Math.sin(h.dreh * G))) * (1 - s ** 3.4) ** (1 / 2.5) * (1.1 - 0.24 * t) * (st ? (st.breit ?? 1) * (1 + (st.bauch ?? 0) * Math.exp(-(((grenze(t, 0, 1) - 0.3) / 0.28) ** 2))) : 1); };
  const schulter = (s: number): P2 => { const c = ruecken(0.8), n = normal(0.8), q = s * seit * breite(0.8) * 0.72 + Math.sin(h.dreh * G) * 8; const v = h.greif?.[s < 0 ? 0 : 1]; return [c[0] + n[0] * q + (v ? v[0] : 0), c[1] + n[1] * q - h.schulter + (v ? v[1] : 0)]; };
  // von zwei möglichen Ellbogen der tiefere, bei hängendem Arm der äußere
  const ellbogen = (a: P2, b: P2, s: number, knick: number) => { const [p, q] = [1, -1].map((k) => knochen(a, b, ARM, ARM, k)), wert = (e: P2) => e[1] + 0.6 * s * e[0]; if (h.weich) { const u = grenze(((wert(p) - wert(q)) * Math.sign(knick)) / 190 + 0.5, 0, 1); return mitte(q, p, u * u * (3 - 2 * u)); } return (wert(p) > wert(q)) === knick > 0 ? p : q; };
  const arm = (s: number, z: Hand) => { const a = schulter(s), zug = abstand(a, z.zu) / (2 * ARM); return { a, e: ellbogen(a, z.zu, s * seit, z.knick ?? 1), h: z.zu, zug }; };
  const bein = (i: 0 | 1) => { const f = h.fuesse[i], s = i ? 1 : -1, a: P2 = [becken[0] + s * 27 * Math.cos(h.dreh * G * (h.rundum ? 1 : 0.8)), becken[1]], kn = knoechel(f), q = grenze(Math.sin(h.dreh * G) / 0.34, -1, 1), v = grenze(q + (1 - Math.abs(q)) * f.zeh, -1, 1), l0 = h.gerade ? (abstand(a, kn) + 2 + Math.max(0, BEIN - abstand(a, kn) - LOCKER)) / 2 : BEIN / 2, g = knochen(a, kn, l0, l0, v > 0 ? -1 : 1);
    if (h.sitz > 0) { // im Sitzen zeigt der Oberschenkel nach vorn: Knie räumlich rechnen, dann auf die Karte. Weiter vorn liegt tiefer im Bild
      const gier = h.dreh * G + s * 0.3 * (h.rundum ? 1 : Math.cos(h.dreh * G)), V = f.vor ?? 0, tief = f.tief ?? 0, D = [kn[0] - a[0], kn[1] - tief - a[1], V], d = Math.min(BEIN * 0.999, Math.hypot(...D)) || 1, e = D.map((x) => x / Math.hypot(...D)), w = [Math.sin(gier), 0, Math.cos(gier)], p = w[0] * e[0] + w[2] * e[2], q0 = w.map((x, n) => x - e[n] * p), l = Math.hypot(...q0) || 1, b = Math.sqrt(Math.max(0, (BEIN / 2) ** 2 - d * d / 4)), K = D.map((x, n) => x / 2 + (q0[n] / l) * b);
      const k: P2 = [a[0] + K[0], a[1] + K[1] + (V > 1 ? (K[2] / V) * tief * 0.72 : 0)], steh = mitte(mitte(a, kn, 0.5), g, Math.abs(v)), u = grenze(h.sitz * 5, 0, 1);
      return { a, k: mitte(steh, k, u), f: kn, zug: Math.hypot(...D) / BEIN, vor: K[2] };
    }
    // von vorn zeigt das Knie zur Kamera und weicht im Bild kaum zur Seite aus: So klappt es beim Umdrehen nicht um
    return { a, k: mitte(mitte(a, kn, 0.5), g, Math.abs(v)), f: kn, zug: abstand(a, kn) / BEIN, vor: 0 }; };
  return { H, HH, becken, ruecken, normal, breite, hals, kopf, links: arm(-1, h.links), rechts: arm(1, h.rechts), beine: [bein(0), bein(1)] as const };
};

// ---------------- Zeichnen ----------------
/** welche Lage gezeichnet wird: alles, oder nur ein Arm (bis zur Handfläche) oder nur die Finger davor */
export type Lage = "alles" | "koerper" | "arm_links" | "arm_rechts" | "finger_links" | "finger_rechts";
export type Anzug = Outfit & { /** Eigenart beim Reagieren (src/lib/reaktion.ts): "nervoes", "gelassen" … oder Werte */ wesen?: string | Partial<Wesen>; /** Morgenmantel: Farbe und Aufschlag */ mantel?: string; aufschlag?: string; /** Jackett aus `jacket` über einem Hemd in dieser Farbe, dazu feste Schuhe */ hemd?: string; /** Einstecktuch */ tuch?: string; /** Haarform, sonst vom Bett zerzaust */ frisur?: "glatt" | "glatze"; /** Schutzhelm in dieser Farbe */ helm?: string; /** Lampe am Helm */ helmlampe?: boolean; /** Latzhose in der Farbe von `pants`, dazu feste Schuhe statt Schlafanzug */ latz?: boolean;
  // ---- Bankraub: jeder für sich erkennbar. Fehlt ein Feld, bleibt die Zeichnung wie sie war ----
  statur?: Statur; /** Schnitt der Oberbekleidung statt Jackett oder Morgenmantel; alle brauchen `hemd` */ schnitt?: "strickjacke" | "uniform" | "trench" | "pullover"; /** Haarform der 70er */ haar?: "scheitel" | "lang" | "locken"; /** Koteletten */ koteletten?: boolean;
  hut?: "bobby" | "wollmuetze"; hutfarbe?: string; /** Fassung */ brille?: string; bart?: "schmal" | "voll"; /** Kopfhörer um den Hals */ kopfhoerer?: string; handschuh?: string; /** Decke um die Schultern: Grund und Karo */ decke?: [string, string]; pantoffeln?: boolean; /** Glanzpunkt im Auge, rosige Wangen, Nasengröße */ leben?: { wange?: string; nase?: number }; /** Variante B (docs/FIGUREN.md): weniger Linien, größere Augen und Brauen, einfache Hände und Nase */ schlicht?: boolean; /** Variante C, vorläufig in neuen Clips (Plan: "figuren": "C", docs/FIGUREN.md 12): Kopf, Haar, Hände und Körper aus A, große Augen, ruhige Kleidung und einfache Nase aus B */ stil?: "C" | "D" | "E" /* D = Strichfigur (abgelehnt), figur_d.ts; E = figur_e.ts */; /** nur E: Gesicht in Ruhe */ zug?: Zug };
/** weniger Linien auf Stoff und Nase: Varianten B und C */
const ruhig = (o: Anzug) => !!o.schlicht || o.stil === "C";
/** Wie weit das Oberlid steht (0 offen, 1 zu). In C sind Figuren in Ruhe wach: müde wirkt nur, wer es soll */
export const lidStand = (o: Anzug, lid: number, blickY: number) => (o.stil ? (lid <= 0.32 ? lid * 0.5 : 0.16 + (lid - 0.32) * 1.235) + Math.max(0, blickY) * 0.07 : lid + Math.max(0, blickY) * 0.14);
const MUND = "#5a1e28", ZUNGE = "#e2707a", SCHATTEN: [number, number, number] = [0.66, 0.62, 0.74], HAUT: [number, number, number] = [0.93, 0.8, 0.82];

/** Vorderseite einer Fläche bei Drehung: Bis 90 Grad wandert die Mitte nach außen, danach gleitet alles über die Kante. `zurueck` ist dasselbe für die Rückseite */
const seiten = (dreh: number) => { const a = Math.abs(dreh), v = Math.sign(dreh) || 1, um = a > 90; return { um, v, s0: um ? v * 0.78 : Math.sin(dreh * G) * 0.78, weg: um ? (v * (a - 90)) / 28 : 0, zurueck: um ? (-v * (180 - a)) / 47 : -v * 2 }; };
/** nur malen, was vor der Kante `x` liegt: für Teile, die über den Umriss hinausragen */
const vorKante = (p: Pen, x: number, v: number, fn: () => void) => p.clip(v > 0 ? [[-900, -900], [x, -900], [x, 1900], [-900, 1900]] : [[x, -900], [1500, -900], [1500, 1900], [x, 1900]], fn);
const kreis = (c: P2, r: number): P2[] => Array.from({ length: 28 }, (_, i) => weg(c, (i / 28) * 2 * Math.PI, r));
/** Ein Licht für den ganzen Körper: Ärmel und Rumpf haben an derselben Stelle denselben Ton, sonst sieht man angesetzte Teile */
const tuch = (p: Pen, pts: P2[], col: string, licht: number, m: P2) => {
  const a = weg(m, licht, 60), b = weg(m, licht + Math.PI, 330), g = p.g.createLinearGradient(...a, ...b); g.addColorStop(0, col); g.addColorStop(1, mul(col, SCHATTEN));
  p.clip(pts, () => { p.g.fillStyle = g; p.g.fillRect(-400, -300, 1400, 1500); });
};

/** Hand aus Handfläche, Fingern und Daumen, Umriss als ein Stück. `lage`: hinter oder vor dem Gegenstand. */
const hand = (p: Pen, z: Hand, unterarm: number, s: number, haut: string, lage: "ganz" | "flaeche" | "finger", schlicht = false) => {
  const g = z.griff ?? "locker", w = (z.finger ?? unterarm / G) * G, c = z.zu, f = 5.4 * U, rand = 2.1 * U;
  // u entlang der Finger, v quer dazu; der Daumen sitzt auf der Seite d
  const d = -s * (Math.cos(w) * s >= 0 ? 1 : -1) || 1, at = (u: number, v: number): P2 => [c[0] + (Math.cos(w) * u - Math.sin(w) * v * d) * U, c[1] + (Math.sin(w) * u + Math.cos(w) * v * d) * U];
  type K = { l: P2[]; w: number; vorn?: boolean };
  const T: K[] = [];
  // Variante B: Fäustling aus einem Stück mit Daumen. Zeigen und Greifen behalten ihre Finger
  if (schlicht && g === "locker") T.push({ l: [at(-1, 0), at(8, 0)], w: 14.5 * U }, { l: [at(1, 5), at(7, 7.5)], w: f });
  else if (schlicht && g === "flach") T.push({ l: [at(-3, 0), at(14, 1)], w: 11.5 * U }, { l: [at(-2, 3), at(5, 8)], w: f });
  else if (schlicht && g === "offen") T.push({ l: [at(-1, 0), at(4, 0)], w: 14.5 * U }, ...([-26, 2, 30].map((a) => ({ l: [at(5, a / 7), at(5 + 13 * Math.cos(a * G), a / 7 + 14 * Math.sin(a * G))] as P2[], w: f * 1.15 }))), { l: [at(0, 6), at(5, 14)], w: f * 1.05 });
  else if (g === "locker") T.push({ l: [at(-1, 0), at(5, 0)], w: 13 * U }, { l: [at(6, -2.6), at(12, -1.5)], w: f }, { l: [at(6, 2.2), at(12, 1.6)], w: f }, { l: [at(1, 5), at(7, 7)], w: f * 0.9 });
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
  const w = Math.atan2(j.h[1] - j.e[1], j.h[0] - j.e[0]), haut = o.handschuh ?? o.skin!, stoff = o.mantel ?? o.jacket;
  if (lage === "finger") { hand(p, z, w, s, haut, "finger", o.schlicht); return; }
  const griffLang = z.griff === "spitz" ? 15 : z.griff === "henkel" ? 11 : z.griff === "flach" ? 5 : 3, gelenk = weg(j.h, (z.griff === "henkel" || z.griff === "spitz" ? (z.finger ?? w / G) * G + Math.PI : w + Math.PI), griffLang * U);
  const w2 = Math.atan2(gelenk[1] - j.e[1], gelenk[0] - j.e[0]), saum = weg(gelenk, w2 + Math.PI, 5 * U);
  p.stroke([saum, gelenk], 6.4 * U + 4 * U); p.stroke([saum, gelenk], 6.4 * U, haut);
  hand(p, z, w, s, haut, lage === "flaeche" ? "flaeche" : "ganz", o.schlicht);
  if (o.handschuh) p.stroke([weg(gelenk, w2 + Math.PI, 5 * U), weg(gelenk, w2, 1 * U)], 11.5 * U, mix(o.handschuh, INK, 0.28));
  const ganz = gebogen(j.a, j.e, saum), l = o.decke ? ganz.slice(6) : ganz, aermel = schlauch(l, 13.5 * U, 14.5 * U);
  if (!o.decke) p.stroke(l.slice(0, 2), 13.5 * U + 3.6 * U); p.poly(aermel, null, 3.4 * U); tuch(p, aermel, stoff, licht, m); if (!o.decke) tuch(p, kreis(j.a, 6.7 * U), stoff, licht, m);
  if (o.schnitt === "strickjacke" || o.schnitt === "pullover") { const b0 = weg(saum, w2 + Math.PI, 6 * U), b = schlauch([b0, saum], 15 * U, 14 * U); p.poly(b, mix(stoff, INK, 0.2), 2 * U); if (!ruhig(o)) for (const q of [-4, 0, 4]) p.stroke([[b0[0] - Math.sin(w2) * q * U, b0[1] + Math.cos(w2) * q * U], [saum[0] - Math.sin(w2) * q * U, saum[1] + Math.cos(w2) * q * U]], 1.1 * U, mix(stoff, INK, 0.45)); }
  if (o.schnitt === "strickjacke" && !o.decke && !o.schlicht) p.clip(aermel, () => { p.ell(j.e[0], j.e[1], 6.6 * U, 8 * U, "#7a4a2c", 1.5 * U); }); // Lederflicken
  if (o.schnitt === "uniform") p.poly(schlauch([weg(saum, w2 + Math.PI, 4.4 * U), weg(saum, w2 + Math.PI, 1.6 * U)], 15.4 * U, 15.2 * U), "#dfe5ee", 1.2 * U); // Dienstband am Ärmel
  if (o.schnitt === "trench") p.poly(schlauch([weg(saum, w2 + Math.PI, 8.5 * U), weg(saum, w2 + Math.PI, 5 * U)], 16.6 * U, 16.6 * U), mix(stoff, INK, 0.2), 1.7 * U);
  if (o.hemd) p.poly(schlauch([weg(gelenk, w2 + Math.PI, 7 * U), weg(gelenk, w2 + Math.PI, 3 * U)], 13 * U, 13 * U), o.hemd, 2.2 * U);
  if (o.aufschlag) { const u0 = weg(saum, w2 + Math.PI, 5.5 * U); p.poly(schlauch([u0, saum], 17 * U, 17.5 * U), o.aufschlag, 2.8 * U); }
  // Falten an der Innenseite des Ellbogens
  const zu = Math.atan2((j.a[1] + saum[1]) / 2 - j.e[1], (j.a[0] + saum[0]) / 2 - j.e[0]), inn = mitte(l[7], j.e, 0.1);
  if (!ruhig(o) && abstand(j.a, saum) < 2 * ARM * 0.9) for (const q of [-0.35, 0.35]) p.stroke([weg(inn, zu + q, 5.5 * U), weg(inn, zu + q * 3, 0.5 * U)], 1.3 * U, mix(stoff, INK, 0.6));
};

const bein = (p: Pen, o: Anzug, j: ReturnType<typeof gelenke>["beine"][number], f: Fuss, fern: boolean, sitzt = false, rundum = false) => {
  const hose = fern ? mul(o.pants, [0.72, 0.7, 0.8]) : o.pants, l = gebogen(j.a, j.k, j.f, sitzt ? 0.24 : 0.4), schuh = fern ? mul(o.boots, [0.72, 0.7, 0.8]) : o.boots, w = (f.ferse ?? 0) * G * f.zeh;
  if (sitzt) { // Unterschenkel, darüber der Oberschenkel. Was zur Kamera zeigt, ist dicker
    const dick = 17 * U * (1 + 0.16 * grenze(j.vor / 150, 0, 1)), kn = weg(j.k, Math.atan2(j.k[1] - j.a[1], j.k[0] - j.a[0]), 2 * U);
    p.poly(schlauch([j.k, j.f], 14.4 * U, 12 * U), mix(hose, INK, 0.14), 2.9 * U);
    p.stroke([j.a, kn], dick + 5.8 * U); p.stroke([j.a, kn], dick, hose); p.arc(j.k[0], j.k[1] - 1 * U, dick * 0.3, dick * 0.24, 20, 150, 1.4 * U, mix(hose, INK, 0.5));
  } else p.poly(schlauch(l, 11.5 * U, 11 * U), hose, 2.9 * U);
  if (o.buttons && !o.latz) for (const q of [-0.22, 0.22]) p.stroke(l.map((x, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = abstand(a, b) || 1; return [x[0] - ((b[1] - a[1]) / d) * q * 11 * U, x[1] + ((b[0] - a[0]) / d) * q * 11 * U] as P2; }), 1.5 * U, mix(hose, o.buttons, 0.75));
  if (rundum) p.ell(j.f[0] + 7 * f.zeh * U, j.f[1] - 0.5 * U, 8.6 * U, 6.4 * U, schuh, 2.8 * U); // Schuh von vorn oder hinten, seitlich verschwindet er im Schuh
  if ((o.hemd || o.latz) && !o.pantoffeln) { // fester Schuh: Hosensaum, Kappe, Sohle mit Absatz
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
  const { s0, um, v, weg: fort } = seiten(h.dreh), T = (s: number, t: number): P2 => { const c = j.ruecken(t), n = j.normal(t), b = j.breite(t) * s; return [c[0] + n[0] * b, c[1] + n[1] * b]; }, zu = um ? grenze(1 - Math.abs(fort), 0, 1) : 1;
  const R = T(1, 0.3), L = T(-1, 0.3), yu = j.becken[1] + 0.2 * j.HH, xm = (R[0] + L[0]) / 2, b0 = (R[0] - L[0]) / 2, b1 = b0 * 1.1, xu = j.becken[0] + h.schwung * 0.5, xo = xm + s0 * b0, xs = xu + s0 * b1 * 0.85, K: P2[] = [];
  for (let i = 0; i <= 6; i++) { const t = i / 6; K.push([R[0] + (xu + b1 - R[0]) * t ** 0.8, R[1] + (yu - 5 * U - R[1]) * t]); }
  void v; K.push([xu + b1 - 4 * U, yu], [xs + 13 * U, yu + 1.5 * U], [xs + 5 * U, yu - 3 * U * zu], [xs + 1.5 * U, yu - 13 * U * zu], [xs - 3 * U, yu - 2 * U * zu], [xs - 10 * U, yu + 1.5 * U], [xu - b1 + 4 * U, yu]);
  for (let i = 6; i >= 0; i--) { const t = i / 6; K.push([L[0] + (xu - b1 - L[0]) * t ** 0.8, L[1] + (yu - 5 * U - L[1]) * t]); }
  return { R, L, yu, b1, xu, xo, xs, K };
};

/** Oberteile der 70er, gezeichnet in den Umriss des Rumpfs. `T(s, t)`: quer -1 bis 1, hoch 0 Hüfte bis 1 Schulter */
const schnitt = (p: Pen, o: Anzug, T: (s: number, t: number) => P2, s0: number, stoff: string, j: ReturnType<typeof gelenke>) => {
  const q = 1 - 0.25 * Math.abs(s0), dunkel = mix(stoff, INK, 0.5), tief = mix(stoff, INK, 0.2), hell = mix(stoff, "#ffffff", 0.2);
  const krawatte = (bis: number, breit = 0.12) => { if (!o.tie) return; p.poly([T(s0 - 0.06, 0.92), T(s0 + 0.06, 0.92), T(s0 + breit, bis + 0.1), T(s0, bis), T(s0 - breit, bis + 0.1)], o.tie, 1.6 * U); p.poly([T(s0 - 0.13, 1.0), T(s0 + 0.13, 1.0), T(s0 + 0.08, 0.87), T(s0 - 0.08, 0.87)], o.tie, 1.6 * U); };
  const kragen = (w = 0.36, tiefe = 0.8) => { for (const s of [-1, 1]) p.poly([T(s0 + s * 0.05, 1.0), T(s0 + s * 0.34 * q, 1.06), T(s0 + s * w * q, 0.88), T(s0 + s * 0.2 * q, tiefe)], o.hemd!, 1.6 * U); };
  if (o.schnitt === "strickjacke") {
    if (!ruhig(o)) for (let i = -5; i <= 5; i++) p.stroke([T(i * 0.18, 0.02), T(i * 0.175, 0.5), T(i * 0.165, 0.98)], 1.1 * U, tief); // Rippen
    p.poly([T(s0 - 0.36 * q, 1.05), T(s0 + 0.36 * q, 1.05), T(s0 + 0.03, 0.46), T(s0 - 0.03, 0.46)], o.hemd!, 0); krawatte(0.5, 0.1); kragen(0.42, 0.78);
    for (const s of [-1, 1]) p.band([T(s0 + s * 0.42 * q, 1.04), T(s0 + s * 0.27 * q, 0.76), T(s0 + s * 0.04, 0.47), T(s0 + s * 0.035, 0.0)], tief, 4.6 * U, 1.3 * U);
    for (const t of [0.38, 0.24, 0.1]) { const c = T(s0 + 0.02, t); p.dot(...c, 3.1 * U, INK); p.dot(...c, 2.1 * U, "#7a4a2c"); }
  } else if (o.schnitt === "pullover") {
    for (const t of [0.3, 0.5, 0.7]) p.stroke([T(-1, t + 0.02), T(0, t - 0.02), T(1, t + 0.02)], 1.2 * U, tief);
    p.band([T(s0 - 0.34, 0.99), T(s0, 0.93), T(s0 + 0.34, 0.99)], tief, 9 * U, 1.6 * U);
  } else if (o.schnitt === "uniform") {
    p.poly([T(s0 - 0.3 * q, 1.05), T(s0 + 0.3 * q, 1.05), T(s0, 0.68)], o.hemd!, 0); krawatte(0.66, 0.07); kragen(0.3, 0.84);
    for (const s of [-1, 1]) p.poly([T(s0 + s * 0.32 * q, 1.05), T(s0 + s * 0.6 * q, 0.95), T(s0 + s * 0.5 * q, 0.76), T(s0 + s * 0.02, 0.62)], mix(stoff, "#ffffff", 0.09), 1.6 * U);
    p.stroke([T(s0 + 0.02, 0.62), T(s0 + 0.02, -0.02)], 1.8 * U, dunkel);
    if (!o.schlicht) for (const s of [-1, 1]) { const c = grenze(s0 + s * 0.52, -0.84, 0.84), b = 0.17 * (Math.abs(c) > 0.7 ? 0.6 : 1); p.poly([T(c - b, 0.62), T(c + b, 0.62), T(c + b, 0.44), T(c - b, 0.44)], stoff, 1.5 * U); p.poly([T(c - b, 0.63), T(c + b, 0.63), T(c, 0.545)], hell, 1.4 * U); p.dot(...T(c, 0.575), 1.6 * U, "#e6ebf2"); }
    if (!o.schlicht) p.stroke([T(s0 + 0.04, 0.55), T(s0 + 0.2, 0.47), T(grenze(s0 + 0.42, -0.8, 0.8), 0.57)], 1.7 * U, "#cfd6e2"); // Kette der Trillerpfeife
    for (const t of ruhig(o) ? [0.5, 0.22] : [0.56, 0.42, 0.28, 0.13]) { const c = T(s0 + 0.09, t); p.dot(...c, 3.1 * U, INK); p.dot(...c, 2.2 * U, "#e6ebf2"); }
  } else if (o.schnitt === "trench") {
    p.poly([T(s0 - 0.36 * q, 1.04), T(s0 + 0.36 * q, 1.04), T(s0 + 0.04, 0.5)], o.hemd!, 0); krawatte(0.52, 0.12); kragen(0.36, 0.82);
    for (const s of [-1, 1]) p.poly([T(s0 + s * 0.3 * q, 1.07), T(s0 + s * 0.86 * q, 0.99), T(s0 + s * 0.8 * q, 0.8), T(s0 + s * 0.6 * q, 0.76), T(s0 + s * 0.68 * q, 0.68), T(s0 + s * 0.1, 0.4), T(s0 + s * 0.02, 0.5), T(s0 + s * 0.26 * q, 0.76)], o.aufschlag ?? tief, 1.8 * U);
    for (const t of ruhig(o) ? [0.36] : [0.58, 0.42, 0.3]) for (const s of [-1, 1]) { const x = s0 + s * (0.26 + 0.12 * (t - 0.3)); if (Math.abs(x) < 0.9 && t < 0.5) { const c = T(x, t); p.dot(...c, 3.2 * U, INK); p.dot(...c, 2.1 * U, "#5a3a26"); } }
    for (const s of [-1, 1]) p.poly([T(s * 0.96, 0.9), T(s * 0.6, 0.985), T(s * 0.56, 0.93), T(s * 0.94, 0.82)], tief, 1.4 * U); // Schulterklappen
    p.stroke([T(s0 + 0.06, 0.4), T(s0 + 0.08, 0.2)], 1.8 * U, dunkel);
  }
  void j;
};
/** Saum: Strickbund, Pulloverbund oder Rock der Uniform, liegt über dem Hosenbund */
const saum = (p: Pen, o: Anzug, h: Haltung, j: ReturnType<typeof gelenke>, licht: number, ow: number, T: (s: number, t: number) => P2, s0: number, stoff: string, fort = 0) => {
  const lang = o.schnitt === "uniform" ? 0.2 : 0.09, R = T(1, 0.28), L = T(-1, 0.28), b0 = (R[0] - L[0]) / 2, xm = (R[0] + L[0]) / 2, yu = j.becken[1] + lang * j.HH * (1 - 0.3 * h.sitz), xu = j.becken[0] + h.schwung * 0.4, b1 = b0 * (o.schnitt === "uniform" ? 1.1 : 1.0), K: P2[] = [];
  for (let i = 0; i <= 6; i++) { const t = i / 6; K.push([R[0] + (xu + b1 - R[0]) * t ** 0.8, R[1] + (yu - R[1]) * t]); }
  for (let i = 1; i < 10; i++) { const t = i / 10; K.push([xu + b1 - 2 * b1 * t, yu + 4 * Math.sin(t * Math.PI)]); }
  for (let i = 6; i >= 0; i--) { const t = i / 6; K.push([L[0] + (xu - b1 - L[0]) * t ** 0.8, L[1] + (yu - L[1]) * t]); }
  tuch(p, K, stoff, licht, j.ruecken(0.55));
  p.clip(K, () => {
    if (o.schnitt !== "uniform") { const y = yu - 7 * U; p.poly([[xu - b1 - 9, y], [xu + b1 + 9, y], [xu + b1 + 9, yu + 30], [xu - b1 - 9, yu + 30]], mix(stoff, INK, 0.2), 1.6 * U); if (!ruhig(o)) for (let i = -7; i <= 7; i++) p.stroke([[xu + (i / 7) * b1, y], [xu + (i / 7) * b1, yu + 8]], 1.1 * U, mix(stoff, INK, 0.45)); }
    if (o.schnitt === "strickjacke" && !o.schlicht) for (const s of [-1, 1]) { const x = xm + (grenze(s0 * 0.4 + s * 0.6, -0.8, 0.8) + fort) * b0; p.poly([[x - 8 * U, yu - 24 * U], [x + 8 * U, yu - 24 * U], [x + 8 * U, yu - 9 * U], [x - 8 * U, yu - 9 * U]], mix(stoff, INK, 0.08), 1.4 * U); p.stroke([[x - 8 * U, yu - 21 * U], [x + 8 * U, yu - 21 * U]], 1.2 * U, mix(stoff, INK, 0.4)); }
    if (o.schnitt === "uniform") { const x = xm + (s0 + fort) * b0; p.stroke([[x + 1 * U, R[1] - 9], [xu + (s0 + fort) * b1 + 1 * U, yu + 9]], 1.8 * U, mix(stoff, INK, 0.5)); const a = j.ruecken(0.2); p.band([[xm - b0 * 1.1, a[1] + 2], [xm, a[1] + 6], [xm + b0 * 1.1, a[1] + 2]], mix(stoff, INK, 0.3), 5 * U, 1.3 * U); p.poly([[x - 4 * U, a[1] - 3 * U], [x + 5 * U, a[1] - 3 * U], [x + 5 * U, a[1] + 6 * U], [x - 4 * U, a[1] + 6 * U]], "#e6ebf2", 1.4 * U); }
    if (o.schnitt === "strickjacke") p.band([[xm + (s0 + fort) * b0, R[1] - 9], [xu + (s0 + fort) * b1, yu + 9]], mix(stoff, INK, 0.2), 6.4 * U, 1.3 * U);
  });
  p.stroke(K, ow * 0.8);
};
/** Mantelschoß im Sitzen: liegt über den Oberschenkeln und fällt an den Seiten herunter */
const schossSitzend = (p: Pen, o: Anzug, h: Haltung, j: ReturnType<typeof gelenke>, licht: number) => {
  const stoff = o.mantel!, d = Math.sin(h.dreh * G), [l, r] = j.beine[0].k[0] <= j.beine[1].k[0] ? j.beine : [j.beine[1], j.beine[0]], b = j.breite(0.1), kl = mitte(l.a, l.k, 0.86), kr = mitte(r.a, r.k, 0.86), y = j.becken[1] - 0.12 * j.HH, w = 9 * U;
  const K: P2[] = [[j.becken[0] - b * 1.02, y], [j.becken[0] + b * 1.02, y], [kr[0] + w * (1 + 0.4 * (1 - Math.abs(d))), kr[1] - w * 0.6], [kr[0] + w, kr[1] + w * 1.5], [kr[0] - w * 0.6, kr[1] + w * 1.1], [(kl[0] + kr[0]) / 2, (kl[1] + kr[1]) / 2 + w * 0.7], [kl[0] + w * 0.6, kl[1] + w * 1.1], [kl[0] - w, kl[1] + w * 1.5], [kl[0] - w * (1 + 0.4 * (1 - Math.abs(d))), kl[1] - w * 0.6]];
  p.poly(K, null, 4 * U); tuch(p, K, stoff, licht, j.ruecken(0.55)); const c = mitte(kl, kr, 0.5); p.stroke([[j.becken[0] + d * b * 0.6, y + 2 * U], mitte([j.becken[0], y], c, 0.6), c], 1.8 * U, mix(stoff, INK, 0.55));
};
/** Decke um die Schultern, vorn offen, mit Karo und Fransen */
const decke = (p: Pen, o: Anzug, h: Haltung, j: ReturnType<typeof gelenke>, licht: number) => {
  const [grund, karo] = o.decke!, auf = Math.abs(h.dreh) > 90 ? 0 : h.rundum ? grenze((90 - Math.abs(h.dreh)) / 30, 0, 1) : 1, B = j.breite(0.7), y = (t: number) => j.ruecken(t)[1], x = (t: number) => j.ruecken(t)[0], K: P2[] = [];
  const R: P2[] = [[x(1) + 0.32 * B, y(1.05)], [x(0.95) + 0.95 * B, y(0.94)], [x(0.7) + 1.42 * B, y(0.66)], [x(0.4) + 1.58 * B, y(0.3)], [x(0.1) + 1.56 * B, y(0.06)]], L = R.map(([a], i) => [2 * x([1, 0.95, 0.7, 0.4, 0.1][i]) - a, R[i][1]] as P2);
  K.push(...L, ...(auf < 1 ? ([[x(0) - 0.5 * B, y(-0.02)], [x(0.4 * auf) - 0.22 * B, y(0.42 * auf - 0.02)], [x(0.8 * auf), y(0.82 * auf - 0.02)], [x(0.4 * auf) + 0.22 * B, y(0.42 * auf - 0.02)], [x(0) + 0.5 * B, y(-0.02)]] as P2[]) : ([[x(0) - 0.5 * B, y(-0.02)], [x(0.4) - 0.22 * B, y(0.4)], [x(0.8), y(0.8)], [x(0.4) + 0.22 * B, y(0.4)], [x(0) + 0.5 * B, y(-0.02)]] as P2[])), ...[...R].reverse(), [x(1), y(1.12)]);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const q = x(0) + s * B * (0.55 + i * 0.12), Y = y(-0.02) + ((y(0.06) - y(-0.02)) * i) / 8; p.stroke([[q, Y - 4], [q + s * 1.5, Y + 6.5 * U]], 2.4 * U); }
  tuch(p, K, grund, licht, j.ruecken(0.55));
  p.clip(K, () => { p.g.globalAlpha = 0.75; for (let i = -5; i <= 5; i++) p.stroke([[x(1) + i * 0.17 * B, y(1.1)], [x(0) + i * 0.34 * B, y(-0.1)]], (i % 2 ? 2 : 5) * U, karo); for (const [i, t] of [0.92, 0.7, 0.48, 0.26, 0.06].entries()) p.stroke([[x(t) - 1.8 * B, y(t) + 26], [x(t) - 0.8 * B, y(t)], [x(t) + 0.8 * B, y(t)], [x(t) + 1.8 * B, y(t) + 26]], (i % 2 ? 2 : 5) * U, karo); p.g.globalAlpha = 1; });
  p.poly(K, null, 4 * U); void h;
};

/** Kleidung von hinten. `Z(s, t)` ist um die Rückenmitte gerechnet, `T` über die ganze Breite */
const rueckseite = (p: Pen, o: Anzug, Z: (s: number, t: number) => P2, T: (s: number, t: number) => P2, stoff: string) => {
  const tief = mix(stoff, INK, 0.2), naht = mix(stoff, INK, 0.45), quer = (t: number, b: number, Q = T): P2[] => [-1, -0.5, 0, 0.5, 1].map((s) => Q(s, t + b * (1 - s * s)));
  const kragen = (col: string, w = 8) => p.band([Z(-0.46, 1.0), Z(-0.24, 0.945), Z(0, 0.93), Z(0.24, 0.945), Z(0.46, 1.0)], col, w * U, 1.6 * U);
  if (o.decke) return;
  if (o.schnitt === "strickjacke") { if (!ruhig(o)) for (let i = -5; i <= 5; i++) p.stroke([T(i * 0.18, 0.02), T(i * 0.175, 0.5), T(i * 0.165, 0.98)], 1.1 * U, tief); kragen(tief, 9); return; }
  if (o.schnitt === "pullover") { for (const t of [0.3, 0.5, 0.7]) p.stroke(quer(t + 0.02, -0.04), 1.2 * U, tief); kragen(tief, 9); return; }
  if (o.latz) return;
  if (o.schnitt === "trench") { p.stroke([Z(0, 0.72), Z(0, 0)], 1.8 * U, naht); p.poly([Z(-0.98, 1.02), Z(0.98, 1.02), Z(0.9, 0.76), Z(0.45, 0.7), Z(0, 0.68), Z(-0.45, 0.7), Z(-0.9, 0.76)], mix(stoff, INK, 0.07), 1.8 * U); kragen(o.aufschlag ?? tief, 12); return; } // Koller
  if (o.schnitt === "uniform") { p.stroke([Z(0, 0.94), Z(0, 0)], 1.8 * U, naht); p.stroke([Z(-0.96, 0.8), Z(-0.4, 0.76), Z(0, 0.75), Z(0.4, 0.76), Z(0.96, 0.8)], 1.6 * U, naht); kragen(mix(stoff, "#ffffff", 0.09)); return; }
  if (o.mantel) { for (const s of [-0.16, 0.16]) p.stroke([Z(s * 0.6, 0.86), Z(s, 0)], 1.5 * U, naht); kragen(o.aufschlag ?? tief, 13); return; }
  if (o.hemd) { p.stroke([Z(0, 0.93), Z(0, 0)], 1.8 * U, naht); kragen(mix(stoff, INK, 0.16), 10); }
};

const rumpf = (p: Pen, o: Anzug, h: Haltung, j: ReturnType<typeof gelenke>, licht: number, ow: number, dick: number) => {
  const stoff = o.mantel ?? o.jacket, dunkel = mix(stoff, INK, 0.62), { s0, um, v, weg: fort, zurueck } = seiten(h.dreh);
  const T0 = (s: number, t: number): P2 => { const c = j.ruecken(t), n = j.normal(t), b = j.breite(t) * s; return [c[0] + n[0] * b, c[1] + n[1] * b]; };
  let T = T0; const vorn = (fn: () => void) => { if (!um) { fn(); return; } T = (s, t) => T0(s + fort, t); fn(); T = T0; }; // ab 90 Grad gleitet die Vorderseite über die Kante
  const N = 26, K: P2[] = []; for (let i = 0; i <= N; i++) K.push(T(1, 1 - i / N)); for (let i = 0; i <= N; i++) K.push(T(-1, i / N));
  tuch(p, K, stoff, licht, j.ruecken(0.55));
  p.clip(K, () => {
    if (um) rueckseite(p, o, (s, t) => T0(s + zurueck, t), T0, stoff);
    vorn(() => {
    if (o.schnitt) schnitt(p, o, T, s0, stoff, j);
    else if (o.mantel) {
      const q = 1 - 0.25 * Math.abs(s0), hemd: P2[] = [T(s0 - 0.42 * q, 1.02), T(s0 + 0.42 * q, 1.02), T(s0 + 0.3 * q, 0.75), T(s0 + 0.02, 0.34), T(s0 - 0.3 * q, 0.75)];
      p.poly(hemd, o.jacket, 1.4 * U);
      for (const t of [0.72, 0.58]) p.dot(...T(s0, t), 1.7 * U, mix(o.jacket, INK, 0.6));
      for (const s of [-1, 1]) p.poly([T(s0 + s * 0.3 * q, 1.05), T(s0 + s * 0.74 * q, 0.98), T(s0 + s * 0.66 * q, 0.72), T(s0 + s * 0.12, 0.27), T(s0 - s * 0.03, 0.3), T(s0 + s * 0.2 * q, 0.68)], o.aufschlag ?? stoff, 1.7 * U);
      const ta = s0 > 0.1 ? -0.42 : 0.5; p.poly([T(ta - 0.2, 0.62), T(ta + 0.2, 0.62), T(ta + 0.19, 0.48), T(ta - 0.19, 0.48)], mix(stoff, INK, 0.12), 1.4 * U);
    }
    if (o.hemd && !o.mantel && !o.schnitt) {
      const q = 1 - 0.25 * Math.abs(s0); p.poly([T(s0 - 0.5 * q, 1.03), T(s0 + 0.5 * q, 1.03), T(s0 + 0.36 * q, 0.7), T(s0 + 0.03, 0.27), T(s0 - 0.03, 0.27), T(s0 - 0.36 * q, 0.7)], o.hemd, 1.4 * U);
      if (o.tie) { p.poly([T(s0 - 0.07, 0.9), T(s0 + 0.07, 0.9), T(s0 + 0.13, 0.46), T(s0, 0.34), T(s0 - 0.13, 0.46)], o.tie, 1.7 * U); p.poly([T(s0 - 0.13, 0.98), T(s0 + 0.13, 0.98), T(s0 + 0.075, 0.85), T(s0 - 0.075, 0.85)], o.tie, 1.7 * U); }
      for (const s of [-1, 1]) p.poly([T(s0 + s * 0.4 * q, 1.05), T(s0 + s * 0.78 * q, 0.96), T(s0 + s * 0.84 * q, 0.74), T(s0 + s * 0.62 * q, 0.7), T(s0 + s * 0.7 * q, 0.64), T(s0 + s * 0.05, 0.22), T(s0 - s * 0.01, 0.27), T(s0 + s * 0.27 * q, 0.68)], mix(stoff, INK, 0.16), 1.7 * U);
      const e = s0 > 0.1 ? -0.44 : 0.62; if (o.tuch) p.poly([T(e - 0.12, 0.62), T(e - 0.06, 0.73), T(e, 0.65), T(e + 0.07, 0.72), T(e + 0.12, 0.61)], o.tuch, 1.4 * U); p.stroke([T(e - 0.17, 0.605), T(e + 0.17, 0.6)], 2 * U, dunkel);
    }
    if (h.fleck) { // nasser Kaffee: dunkler Kern mit Spritzern
      const k = h.fleck; for (const [s, t, r] of [[0.02, 0.5, 7.5], [0.1, 0.44, 5], [-0.09, 0.45, 4.6], [0.03, 0.39, 4.4], [-0.05, 0.57, 3], [0.3, 0.6, 3.4], [-0.32, 0.6, 2.8], [0.33, 0.33, 2.6], [0.04, 0.23, 4]]) { const c = T(s0 + s, t); p.ell(c[0], c[1], r * U * k, r * 0.92 * U * k, "#6b3a1c", 0); }
    }
    });
  });
  p.inkRing(K, ow, dick, 0.4);
  if (o.mantel && h.sitz < 0.5) { // Schoß des Mantels: hängt senkrecht vom Gürtel, auch wenn der Oberkörper sich neigt
    const y1 = j.becken[1] + 0.56 * j.HH * (1 - h.sitz * 0.8), oR = T(1, 0.22), oL = T(-1, 0.22), b0 = (oR[0] - oL[0]) / 2, y0 = (oR[1] + oL[1]) / 2, zug = (h.fuesse[0].x + h.fuesse[1].x) / 2 - j.becken[0], x0 = (oR[0] + oL[0]) / 2, b1 = b0 * 1.12 + Math.abs(h.fuesse[1].x - h.fuesse[0].x) * 0.12, xu = j.becken[0] + zug * 0.35 + h.schwung, K: P2[] = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8; K.push([x0 + b0 + (xu + b1 - x0 - b0) * t ** 0.8, oR[1] + (y1 - oR[1]) * t]); }
    for (let i = 1; i < 12; i++) { const t = i / 12; K.push([xu + b1 - 2 * b1 * t, y1 + 7 * Math.sin(t * Math.PI) + 2.5 * Math.sin(t * 19)]); }
    for (let i = 8; i >= 0; i--) { const t = i / 8; K.push([x0 - b0 + (xu - b1 - x0 + b0) * t ** 0.8, oL[1] + (y1 - oL[1]) * t]); }
    tuch(p, K, stoff, licht, j.ruecken(0.55));
    p.clip(K, () => { const x = xu + (s0 * 0.75 + (um ? fort : 0)) * b1, xo = x0 + (s0 + fort) * b0; p.stroke([[xo, y0], [mitte([xo, y0], [x, y1], 0.6)[0] + 3, y0 + (y1 - y0) * 0.6], [x + 5, y1 + 14]], 1.9 * U, dunkel); if (!ruhig(o)) for (const q of [-0.55, 0.42]) p.stroke([[x0 + q * b0, y0 + 26], [xu + q * b1 * 1.1, y1 - 8]], 1.3 * U, dunkel); });
    p.poly(K, null, ow * 0.8);
  }
  if (o.hemd && !o.mantel && o.schnitt) saum(p, o, h, j, licht, ow, T, s0, stoff, fort);
  if (o.hemd && !o.mantel && !o.schnitt) { // Schöße des Jacketts: hängen von der Taille über die Hüfte, vorn offen
    const { R, L, yu, b1, xu, xo, xs, K } = schoesse(h, j);
    tuch(p, K, stoff, licht, j.ruecken(0.55)); p.stroke(K.slice(0, -1).concat([K[K.length - 1]]), ow * 0.8);
    if (!um) p.stroke([[xo, (R[1] + L[1]) / 2 - 3 * U], mitte([xo, R[1]], [xs, yu], 0.55), [xs + 1.5 * U, yu - 13 * U]], 1.8 * U, dunkel); if (!um) for (const t of [0.1, 0.45]) { const c = mitte([xo, (R[1] + L[1]) / 2], [xs, yu - 13 * U], t); p.dot(c[0] + 5 * U, c[1], 2.1 * U, dunkel); }
    if (um) for (const s of [-0.5, 0.5]) p.stroke([[xu + s * b1 * 0.9 + 2, yu - 20 * U], [xu + s * b1, yu - 1 * U]], 1.8 * U, dunkel); // zwei Schlitze hinten
    else if (!ruhig(o)) for (const s of [-1, 1]) { const x = xu + (s0 * 0.35 + s * 0.6) * b1, y = yu - 19 * U; if (Math.abs(x - xs) > 13 * U) p.poly([[x - 7.5 * U, y], [x + 7.5 * U, y], [x + 7 * U, y + 5 * U], [x - 7 * U, y + 5 * U]], mix(stoff, INK, 0.16), 1.4 * U); }
  }
  if (o.latz) { // Hose bis zur Taille, Latz, Träger, Tasche
    const hell = mix(o.pants, "#ffffff", 0.16), kn = o.buttons ?? "#ffd987", q = (s: number) => grenze(s * 0.56 + s0 * 0.42, -0.97, 0.97), U1: P2[] = []; for (let i = 0; i <= 10; i++) U1.push(T(-0.985 + 1.97 * (i / 10), 0.33 - 0.03 * Math.cos(i / 10 * Math.PI * 2)));
    const unten: P2[] = []; for (let i = 0; i <= 10; i++) unten.push(T(0.985 - 1.97 * (i / 10), 0.02)); tuch(p, [...U1, ...unten], o.pants, licht, j.ruecken(0.55)); p.stroke(U1, 2.6 * U);
    if (um) p.clip(K, () => { const Z = (s: number, t: number) => T0(s + zurueck, t); p.poly([Z(-0.42, 0.3), Z(-0.2, 0.52), Z(0.2, 0.52), Z(0.42, 0.3)], o.pants, 2.6 * U); for (const s of [-1, 1]) p.band([Z(s * 0.12, 0.5), Z(-s * 0.3, 0.76), Z(-s * 0.58, 1.0)], o.pants, 7.4 * U, 2 * U); }); // Träger gekreuzt
    const latz = () => {
    for (const s of [-1, 1]) p.stroke([T(q(s * 0.8), 0.64), T(q(s * 1.02), 0.82), T(grenze(s * 0.6 + s0 * 0.25, -0.95, 0.95), 0.965)], 7.4 * U + 4 * U); for (const s of [-1, 1]) p.stroke([T(q(s * 0.8), 0.64), T(q(s * 1.02), 0.82), T(grenze(s * 0.6 + s0 * 0.25, -0.95, 0.95), 0.965)], 7.4 * U, o.pants);
    p.poly([T(q(-1.05), 0.31), T(q(-0.98), 0.66), T(q(0.98), 0.66), T(q(1.05), 0.31)], o.pants, 2.6 * U); p.poly([T(q(-0.5), 0.4), T(q(-0.5), 0.55), T(q(0.5), 0.55), T(q(0.5), 0.4)], hell, 1.8 * U); for (const s of [-1, 1]) { const c = T(q(s * 0.8), 0.635); p.dot(c[0], c[1], 3.4 * U, INK); p.dot(c[0], c[1], 2.2 * U, kn); }
    }; if (um) p.clip(K, () => vorn(latz)); else latz();
  }
  if (o.schnitt === "trench") { const g: P2[] = []; for (let i = 0; i <= 10; i++) { const s = -0.99 + 1.98 * (i / 10); g.push(T(s, 0.215 - 0.025 * Math.cos(s * 1.5))); } p.band(g, mix(stoff, INK, 0.16), 6.4 * U, 1.7 * U); const schnalle = () => { const k = T(s0 + 0.08, 0.193); p.poly([[k[0] - 5 * U, k[1] - 5 * U], [k[0] + 5 * U, k[1] - 5 * U], [k[0] + 5 * U, k[1] + 5 * U], [k[0] - 5 * U, k[1] + 5 * U]], "#c79a4a", 1.8 * U); p.stroke([[k[0] - 1 * U, k[1]], [k[0] + 5 * U, k[1]]], 1.6 * U); }; if (um) vorKante(p, T0(v, 0.2)[0], v, () => vorn(schnalle)); else schnalle(); }
  else if (o.mantel) { // Gürtel mit Schleife
    const g: P2[] = []; for (let i = 0; i <= 10; i++) { const s = -0.99 + 1.98 * (i / 10); g.push(T(s, 0.235 - 0.025 * Math.cos(s * 1.5))); }
    const band = mix(o.aufschlag ?? stoff, INK, 0.08); p.band(g, band, 5.4 * U, 1.7 * U); const schleife = () => { const k = T(s0, 0.215);
    for (const [dx, dy] of [[-6, 21], [5, 25]]) p.poly(schlauch([k, [k[0] + dx * 0.5 * U, k[1] + dy * 0.55 * U], [k[0] + dx * U + h.schwung * 0.8, k[1] + dy * U]], 4 * U, 5.4 * U), band, 1.8 * U);
    p.ell(k[0], k[1], 4.4 * U, 3.8 * U, band, 1.9 * U); }; if (um) vorKante(p, T0(v, 0.2)[0], v, () => vorn(schleife)); else schleife();
  }
};

const kopf = (p: Pen, o: Anzug, h: Haltung, j: ReturnType<typeof gelenke>, licht: number, ow: number, dick: number) => {
  const H = j.H, A = H.a, [cx, cy] = j.kopf, dreh = h.kopf.dreh, um = Math.abs(dreh) > 90, hin = Math.sign(dreh) || 1, hinter = um ? Math.min(1, (Math.abs(dreh) - 90) / 20) : 0, nick = Math.sin(h.kopf.nick * G), haut = o.skin!, haar = o.hair ?? "#5a3a2c", ha = mul(haar, [0.7, 0.68, 0.8]);
  p.rot = [h.kopf.neig * G, cx, cy];
  const lichtK = licht - h.kopf.neig * G, K = blobPts(cx, cy, { ...H, rot: 0 });
  /** Punkt auf dem Kopf: Länge (Grad, 0 = Gesichtsmitte) und Höhe (-1 Scheitel, 1 Kinn). `tief` = Tiefe zur Kamera */
  const auf = (lam: number, y: number, r = 1): P2 => { const Y = grenze(y + nick * 0.42 * Math.cos((lam + dreh) * G), -0.985, 0.985), q = (1 - Math.abs(Y) ** 2.15) ** (1 / 2.15); return [cx + A * r * q * Math.sin((lam + dreh) * G), cy + H.b * r * Y]; }, tief = (lam: number) => Math.cos((lam + dreh) * G);
  const ohr = (lam: number) => { const [x, y] = auf(lam, 0.1, 1.0), k = grenze(1 - Math.abs(tief(lam)) * 0.1, 0.6, 1), s = Math.sign(x - cx); p.ell(x + s * (tief(lam) < 0.35 ? 3 * U : 0), y, 7 * U * k, 9.5 * U, haut, 2.8 * U); p.arc(x + s * (tief(lam) < 0.35 ? 3.4 * U : 0), y, 3.2 * U, 4.8 * U, s > 0 ? 250 : 70, s > 0 ? 440 : 290, 1.6 * U, mix(haut, INK, 0.55)); };
  for (const l of [-93, 93]) if (tief(l) < 0.35 && tief(l) > -0.55) ohr(l);
  // Gesicht ab 90 Grad: gleitet über die Kante des Kopfes, die Nase verschwindet dahinter
  const dF = um ? hin * 90 : dreh, fort = um ? (hin * (Math.abs(dreh) - 90) * A) / 42 : 0, aufF = (lam: number, y: number, r = 1): P2 => { if (!um) return auf(lam, y, r); const Y = grenze(y + nick * 0.42 * Math.cos((lam + dF) * G), -0.985, 0.985), q = (1 - Math.abs(Y) ** 2.15) ** (1 / 2.15); return [cx + A * r * q * Math.sin((lam + dF) * G) + fort, cy + H.b * r * Y]; }, tiefF = (lam: number) => Math.cos((lam + dF) * G);
  const nase = () => { const [nx0, ny] = um ? auf(0, 0.23, 1.02) : aufF(0, 0.23, 1.02), sd = Math.sin(dreh * G), nX = nx0 + sd * 5 * U, ng = (o.leben?.nase ?? 1) * (ruhig(o) ? 0.86 : 1); p.ell(nX, ny, (6.4 + 2.2 * Math.abs(sd)) * U * ng, 5.6 * U * ng, mix(haut, "#e08a72", 0.42), 2.4 * U); if (o.leben && !ruhig(o)) p.ell(nX - 1.8 * U, ny - 2 * U, 1.8 * U, 1.3 * U, "#ffffff", 0); };
  if (um) nase();
  p.shadedFill(K, haut, mul(haut, o.stil === "C" ? [0.96, 0.86, 0.87] : HAUT), lichtK, H.a, 0.5, 0.95, 1.4);
  p.inkRing(K, ow, dick - h.kopf.neig * G);
  // Haare: Ansatz läuft über die Stirn, vor dem Ohr nach unten und um den Hinterkopf
  const ansatz = (l0: number) => { const l = l0 > 180 ? l0 - 360 : l0 < -180 ? l0 + 360 : l0, a = Math.abs(l); if (o.haar === "scheitel" && a < 52) return l > 22 ? -0.8 + (l - 22) * 0.004 : -0.8 + 0.3 * ((22 - l) / 74) ** 0.7; if (o.haar === "lang" && a < 48) return -0.5 - 0.05 * Math.cos(l * 5 * G) + 0.04 * Math.sin(l * 9 * G); if (o.haar === "locken" && a < 48) return -0.66 + 0.055 * Math.sin(l * 13 * G); return a < 48 ? -0.69 + 0.05 * Math.cos(l * 0.12) - 0.06 * Math.cos((l + 18) * 3 * G) : a < 72 ? -0.69 + ((a - 48) / 24) * 0.59 : o.koteletten && a < 88 ? 0.42 - 0.02 * (a - 72) : o.haar === "lang" ? (a < 104 ? 0.34 : 0.92) : a < 84 ? -0.1 : a < 104 ? -0.14 : Math.min(0.62, -0.14 + ((a - 104) / 26) * 0.76); };
  const L: P2[] = [], von = -90 - dreh, bis = 90 - dreh; for (let i = 0; i <= 44; i++) { const l = von + ((bis - von) * i) / 44; L.push(auf(l, ansatz(l), i === 0 || i === 44 ? 1.03 : 1)); }
  const yL = L[0][1], yR = L[44][1], oben: P2[] = [], wR = Math.asin(grenze((yR - cy) / (H.b * 1.04), -1, 1)), wL = -Math.PI - Math.asin(grenze((yL - cy) / (H.b * 1.04), -1, 1));
  // vom Bett zerzaust: Wirbel am Hinterkopf, der bei der Drehung mitwandert
  const wirbel = -Math.PI / 2 - Math.sin(dreh * G) * 0.75;
  for (let i = 0; i <= 60; i++) { const w = wR + ((wL - wR) * i) / 60, d = w - wirbel, z = o.frisur || o.haar ? 0 : (1 - Math.abs((((i * 0.31) % 1) + 1) % 1 - 0.35) * 1.5), st = Math.exp(-((d / 0.42) ** 2)) * 0.2 * Math.max(0, z) + 0.022 * Math.max(0, Math.sin(i * 1.7)) + (o.haar === "locken" ? 0.09 + 0.07 * Math.abs(Math.sin(i * 0.62)) : o.haar === "lang" ? 0.075 : 0), e = Math.abs(Math.cos(w)) ** (2 / 2.05), f = Math.abs(Math.sin(w)) ** (2 / (w < 0 ? 1.85 : 2.3)); oben.push([cx + Math.sign(Math.cos(w)) * e * A * (1.045 + st), cy + Math.sign(Math.sin(w)) * f * H.b * (1.05 + st)]); }
  if (o.frisur === "glatze") { // Haarkranz: nur seitlich und hinten
    const B: [P2, number][] = []; for (const s of [-1, 1]) { const e = 90 - s * dreh; if (e < 72) continue; for (let l = 90; l <= Math.max(90, e) + 1; l += 13) for (const [y, r] of [[-0.36, 8], [-0.17, 9.5], [0.06, 8.5]]) if (l > 95 || y < 0 || e < 100) B.push([auf(s * Math.min(l, e), y + 0.03 * Math.sin(l + y * 9), 1.0), r * U]); }
    for (const [c, r] of B) p.dot(...c, r + ow * 0.42, INK); for (const [c, r] of B) p.dot(...c, r, haar); for (const [c, r] of B) p.arc(c[0], c[1], r * 0.62, r * 0.62, 30, 110, 1.3 * U, ha);
    if (!um) { const g = () => p.stroke([auf(-26, -0.72), auf(-12, -0.79), auf(4, -0.8)], 2.4 * U, mix(haut, "#ffffff", 0.6)); if (h.rundum) p.clip(K, g); else g(); } else { p.g.globalAlpha = hinter; p.stroke([auf(-26 - dreh, -0.72), auf(-12 - dreh, -0.79), auf(4 - dreh, -0.8)], 2.4 * U, mix(haut, "#ffffff", 0.6)); p.g.globalAlpha = 1; }
  } else {
  const F = [...L, ...oben]; p.shadedFill(F, haar, ha, lichtK, H.a, 0.4, 0.8, 1.35); p.poly(F, null, ow * 0.72);
  if (!o.schlicht) p.clip(F, () => { for (const [l, y0, y1] of [[-38, -0.93, -0.66], [-12, -0.95, -0.72], [24, -0.94, -0.7], [52, -0.8, -0.5], [-70, -0.7, -0.3], [-112, -0.6, 0.1], [112, -0.6, 0.1], [-138, -0.5, 0.3], [138, -0.5, 0.3], ...(um ? [[180, -0.6, 0.4], [162, -0.2, 0.5], [-160, -0.3, 0.52]] : [])]) if (tief(l) > 0.1) p.stroke([auf(l * 0.8, y0), auf(l * 0.93, (y0 + y1) / 2), auf(l, y1)], 1.5 * U, mix(haar, "#ffffff", 0.22)); });
  }
  for (const l of [-93, 93]) if (tief(l) >= 0.35) ohr(l);
  const gesicht = () => {
  // Augen: weißes Oval, Pupille folgt dem Blick, Lider liegen darüber
  const M = h.miene, falte = mix(haut, INK, 0.9);
  ([-1, 1] as const).forEach((s, i) => {
    const l = s * 19.5; if (tiefF(l) < 0.12) return;
    const [x, y] = aufF(l, -0.02), k = grenze(tiefF(l) * 1.12, 0.45, 1), gr = ruhig(o) ? 1.16 : 1, rx = 10.4 * U * k * gr, ry = 12.6 * U * gr, rp = 4.7 * U * M.pupille * gr, oval: P2[] = []; for (let q = 0; q < 40; q++) oval.push([x + rx * Math.cos(q * 9 * G), y + ry * Math.sin(q * 9 * G)]);
    const offen = 1 - grenze(h.zu, 0, 1), lid = y - ry + 2 * ry * grenze(1 - (1 - grenze(lidStand(o, M.lid[i], h.blick[1]) - 0.02, 0, 1)) * offen, 0, 1), unter = y + ry - 2 * ry * M.unterlid[i], zu = lid >= unter - 2;
    if (zu) { p.arc(x, y + 2 * U, rx, 5 * U, 15, 165, 3.2 * U); } else {
      p.poly(oval, "#ffffff", 0);
      p.clip(oval, () => { /* im Profil läge ein Blick nach vorn unten hinter der Nase: dann bleibt die Pupille höher und ganz im Auge */ const eng = h.rundum ? grenze((0.95 - k) * 2.5, 0, 1) : 0, px = x + h.blick[0] * (1 - 0.3 * eng) * (rx - rp * 0.8), roh = y + Math.min(h.blick[1], 1 - 0.85 * eng) * (ry - rp * 0.95), py = eng && unter - lid > 3 ? roh + (grenze(roh, lid + rp * 0.5, Math.max(lid + rp * 0.5, unter - rp * 0.5)) - roh) * eng : roh; p.ell(px, py, rp * Math.max(0.75, k), rp * 1.16, INK, 0); if (o.leben && !o.schlicht) p.ell(px - rp * 0.32, py - rp * 0.42, rp * 0.34, rp * 0.36, "#ffffff", 0); p.poly([[x - rx - 9, y - ry - 9], [x + rx + 9, y - ry - 9], [x + rx + 9, lid], [x - rx - 9, lid]], mul(haut, [0.95, 0.86, 0.84]), 0); if (M.unterlid[i] > 0) p.poly([[x - rx - 9, y + ry + 9], [x + rx + 9, y + ry + 9], [x + rx + 9, unter + 2], [x, unter - 3], [x - rx - 9, unter + 2]], haut, 0); });
      p.poly(oval, null, 2.3 * U);
      const halb = (Y: number) => rx * Math.sqrt(Math.max(0, 1 - ((Y - y) / ry) ** 2)); if (lid > y - ry + 3) p.stroke([[x - halb(lid) - 1.5 * U, lid], [x + halb(lid) + 1.5 * U, lid]], 3.4 * U);
      if (M.unterlid[i] > 0) p.stroke([[x - halb(unter), unter + 2], [x, unter - 3], [x + halb(unter), unter + 2]], 2 * U);
    }
    // Braue als kräftiger, gebogener Strich
    const C = o.stil === "C", by = y - ry - (C ? 6.1 + M.braue[i] * 0.5 : o.schlicht ? 6.4 + M.braue[i] * 0.5 : 5.6 + M.braue[i] * 0.36) * U, bw = (C ? 11.6 : o.schlicht ? 12 : 10.5) * U * Math.max(0.62, k), n = Math.tan(M.brauenwinkel[i] * G) * bw * s, B: P2[] = []; for (let q = 0; q <= 8; q++) { const t = q / 4 - 1; B.push([x + bw * t, by + n * t - 2.4 * U * (1 - t * t)]); }
    p.poly(schlauch(s > 0 ? B : [...B].reverse(), (C ? 6.8 : o.schlicht ? 7.6 : 5.6) * U, (C ? 3.4 : o.schlicht ? 4 : 2.6) * U), mix(haar, INK, C ? 0.58 : o.schlicht ? 0.7 : 0.45), 1.2 * U);
  });
  // Nase: eigenes Merkmal unserer Figuren und klarster Zeiger der Blickrichtung
  if (o.leben?.wange && !o.schlicht) for (const s of [-1, 1]) if (tiefF(s * 34) > 0.3) { const [x, y] = aufF(s * 34, 0.33); p.g.globalAlpha = o.stil === "C" ? 0.26 : 0.42; p.ell(x, y, 10 * U * tiefF(s * 34), 6.4 * U, o.leben.wange, 0); p.g.globalAlpha = 1; }
  if (o.bart === "voll") { const B: P2[] = []; for (let i = 0; i <= 20; i++) { const l = -78 + i * 7.8, a = Math.abs(l); if (tiefF(l) > 0) B.push(aufF(l, a < 24 ? 0.4 + a * 0.0012 : a < 44 ? 0.43 + (a - 24) * 0.012 : 0.67 - (a - 44) * 0.0165, 1)); } const u: P2[] = []; for (let i = 20; i >= 0; i--) { const l = -78 + i * 7.8; if (tiefF(l) > 0) u.push(aufF(l, 0.97 - 0.32 * Math.max(0, (Math.abs(l) - 40) / 38) ** 1.5, 1.05)); } p.shadedFill([...B, ...u], haar, ha, lichtK, H.a, 0.4, 0.8, 1.35); p.poly([...B, ...u], null, 2.6 * U); }
  if (o.brille) { const q = [-1, 1].filter((s) => tiefF(s * 19.5) > 0.12).map((s) => ({ s, c: aufF(s * 19.5, 0.0, 1.03), k: grenze(tiefF(s * 19.5) * 1.12, 0.45, 1) })); for (const { c, k } of q) { p.g.globalAlpha = 0.16; p.ell(c[0], c[1], 14.5 * U * k, 14.5 * U, "#dff2ff", 0); p.g.globalAlpha = 1; p.arc(c[0], c[1], 14.5 * U * k, 14.5 * U, 0, 360, 4.6 * U); p.arc(c[0], c[1], 14.5 * U * k, 14.5 * U, 0, 360, 2.4 * U, o.brille); p.arc(c[0], c[1], 10.5 * U * k, 10.5 * U, 205, 250, 1.8 * U, "#ffffff"); } if (q.length === 2) p.stroke([[q[0].c[0] + 14.5 * U * q[0].k, q[0].c[1] - 2 * U], [q[1].c[0] - 14.5 * U * q[1].k, q[1].c[1] - 2 * U]], 3 * U, o.brille); }
  if (!um) nase();
  // Mund
  const mo = M.mund, [mx, my] = aufF(0, 0.57, 0.98), k = Math.max(0.5, Math.cos(dF * G)), b = (o.stil === "C" ? 14 : o.schlicht ? 14.5 : 13) * U * mo.breit * k, sch = Math.tan(mo.schief * G), lip = (t: number): P2 => [mx + b * t, my - mo.bogen * 5.4 * U * (t * t - 0.4) + b * t * sch];
  if (o.bart === "voll") p.ell(mx, my + 1.5 * U, b * 1.12, (6.5 + mo.offen * 9) * U, mix(haut, "#b0554a", 0.4), 0);
  const L1: P2[] = []; for (let i = 0; i <= 16; i++) L1.push(lip(i / 8 - 1));
  if (mo.offen > 0.05) {
    const O: P2[] = []; for (let i = 0; i < 36; i++) { const w = i * 10 * G; O.push([mx + b * Math.cos(w) * (Math.sin(w) > 0 ? 0.92 : 1), my + 2 * U + mo.offen * 11 * U * Math.sin(w) - mo.bogen * 2 * U * Math.cos(w) ** 2]); }
    p.poly(O, MUND, 0); p.clip(O, () => p.ell(mx, my + 2 * U + mo.offen * 11 * U, b * 0.7, mo.offen * 5.5 * U, ZUNGE, 0)); p.poly(O, null, 2.8 * U);
  } else { p.stroke(L1, 3.3 * U); if (mo.bogen > 0.5) for (const t of [-1, 1]) { const [x, y] = lip(t); p.stroke([[x - 1.2 * U * t, y - 2.6 * U], [x + 1.8 * U * t, y + 1.4 * U]], 1.9 * U, falte); } }
  if (o.moustache) { const q = Math.max(0.55, Math.cos(dF * G)), B: P2[] = [[0, -5], [7, -6], [14, -2], [18, 3], [12, 3.4], [5, 1.4], [0, 0.4], [-5, 1.4], [-12, 3.4], [-18, 3], [-14, -2], [-7, -6]].map(([x, y]) => [mx + x * U * q, my + (y - 6.5 - 2.5 * mo.offen - (mo.bogen - 0.1) * 5.5 * (x / 18) ** 2) * U] as P2); p.poly(B, o.moustache, 2.4 * U); }
  if (o.bart === "schmal") { const q = Math.max(0.5, Math.cos(dF * G)); for (const s of [-1, 1]) p.poly(schlauch([[mx + s * 1.6 * U * q, my - 8 * U], [mx + s * 8 * U * q, my - 8.4 * U - mo.bogen * 1.2 * U], [mx + s * 15 * U * q, my - 5.4 * U - mo.bogen * 3 * U]], 5 * U, 1.8 * U), mix(haar, INK, 0.35), 1.1 * U); }
  };
  if (!um) gesicht(); else if (Math.abs(fort) < 2.1 * A) p.clip(K, gesicht);
  if (o.hut) { // Kante läuft um die Stirn und wandert mit der Drehung; darüber die Haube
    const f = o.hutfarbe ?? "#26304f", fd = mul(f, [0.66, 0.64, 0.8]), rand = (y: number, r: number) => { const q: P2[] = []; for (let i = 0; i <= 28; i++) q.push(auf(von + ((bis - von) * i) / 28, y, r)); return q; }, bobby = o.hut === "bobby", y0 = bobby ? -0.5 : -0.4;
    const R = rand(y0, 1.07), a0 = Math.atan2((R[28][1] - cy) / H.b, (R[28][0] - cx) / A), a1 = -Math.PI - Math.atan2((R[0][1] - cy) / H.b, -(R[0][0] - cx) / A), S: P2[] = [], hoch = bobby ? 1.86 : 1.2;
    for (let i = 0; i <= 40; i++) { const w = a0 + ((a1 - a0) * i) / 40, sn = Math.sin(w), c = Math.cos(w); S.push(bobby ? [cx + Math.sign(c) * Math.abs(c) ** 0.72 * A * 1.05 * (1 - 0.1 * Math.max(0, -sn)), cy + sn * H.b * (1.07 + (hoch - 1.07) * Math.max(0, -sn) ** 1.4)] : [cx + c * A * (1.09 + 0.02 * Math.sin(i * 1.9)), cy + sn * H.b * (1.09 + (hoch - 1.09) * Math.max(0, -sn))]); }
    const F = [...R, ...S]; p.shadedFill(F, f, fd, lichtK, H.a * (bobby ? 1.25 : 1), 0.45, 0.85, 1.35); p.poly(F, null, ow * 0.8);
    if (bobby) {
      for (const l of [-46, 46]) if (tief(l) > 0) p.stroke([auf(l, -0.62, 1.08), [cx + (auf(l, -0.9, 1.05)[0] - cx) * 0.8, cy - H.b * 1.35], [cx + Math.sin(dreh * G) * 6 * U, cy - H.b * 1.78]], 1.5 * U, mix(f, "#ffffff", 0.16));
      if (um) { p.g.globalAlpha = hinter; for (const l of [-134, 180, 134]) if (tief(l) > 0) p.stroke([auf(l, -0.62, 1.08), [cx + (auf(l, -0.9, 1.05)[0] - cx) * 0.8, cy - H.b * 1.35], [cx + Math.sin(dreh * G) * 6 * U, cy - H.b * 1.78]], 1.5 * U, mix(f, "#ffffff", 0.16)); p.g.globalAlpha = 1; }
      p.band(rand(y0 - 0.12, 1.1), mix(f, INK, 0.4), 6 * U, 1.4 * U); const k = [...rand(y0 + 0.05, 1.13), ...rand(y0 - 0.06, 1.1).reverse()]; p.poly(k, mix(f, "#ffffff", 0.1), 2.4 * U);
      p.ell(cx + Math.sin(dreh * G) * 3 * U, cy - H.b * hoch - 1.5 * U, 5.5 * U, 4.4 * U, "#dfe5ee", 2 * U);
      if (tief(0) > 0.1) { const m: P2 = [auf(0, -0.9, 1.2)[0] + (cx - auf(0, -0.9, 1.2)[0]) * -0.5, cy - H.b * 1.12], n: P2[] = []; const kk = Math.max(0.5, tief(0)); for (let i = 0; i < 16; i++) { const w = (i * Math.PI) / 8 - Math.PI / 2, r = (i % 2 ? 8 : 13) * U; n.push([m[0] + r * Math.cos(w) * kk, m[1] + r * Math.sin(w)]); } p.poly(n, "#e6ebf2", 1.9 * U); p.ell(m[0], m[1], 4.6 * U * kk, 4.6 * U, "#5f7fc4", 1.3 * U); }
      const kinn = (s: number) => [auf(s * 74, -0.42, 1.03), auf(s * 70, 0.2, 1.03), auf(s * 46, 0.82, 1.02)] as P2[]; for (const s of [-1, 1]) if (tief(s * 72) > 0.05) p.stroke(kinn(s), 2.2 * U);
    } else { const u = [...rand(y0 + 0.13, 1.1), ...rand(y0 - 0.14, 1.11).reverse()]; p.poly(u, mix(f, "#ffffff", 0.14), 2.6 * U); for (let l = um ? -180 : -84; l <= (um ? 179 : 84); l += 12) if (tief(l - dreh * 0) > 0.06) p.stroke([auf(l, y0 + 0.1, 1.1), auf(l, y0 - 0.12, 1.11)], 1.4 * U, mix(f, INK, 0.4)); for (const l of um ? [-48, -16, 16, 48, 80, 112, 144, 176, 208, 240, 272] : [-48, -16, 16, 48]) if (tief(l) > 0.1) p.stroke([auf(l, y0 - 0.18, 1.1), [cx + (auf(l, -0.9, 1)[0] - cx) * 0.9, cy - H.b * 1.02]], 1.4 * U, mix(f, INK, 0.35)); }
  }
  if (o.helm) { // Schale über dem Haar, Krempe läuft um die Stirn, Rippe und Lampe wandern mit der Drehung
    const he = o.helm, hd = mul(he, [0.72, 0.68, 0.8]), rand = (y: number, r: number) => { const q: P2[] = []; for (let i = 0; i <= 28; i++) q.push(auf(von + ((bis - von) * i) / 28, y, r)); return q; };
    const R = rand(-0.5, 1.1), a0 = Math.atan2((R[28][1] - cy) / H.b, (R[28][0] - cx) / A), a1 = -Math.PI - Math.atan2((R[0][1] - cy) / H.b, -(R[0][0] - cx) / A), schale: P2[] = []; for (let i = 0; i <= 40; i++) { const w = a0 + ((a1 - a0) * i) / 40; schale.push([cx + Math.cos(w) * A * 1.13, cy + Math.sin(w) * H.b * 1.19]); }
    p.shadedFill([...R, ...schale], he, hd, lichtK, H.a, 0.45, 0.85, 1.35); p.poly([...R, ...schale], null, ow * 0.8);
    for (const l of [0, 180]) if (tief(l) > 0.1) { const g: P2[] = []; for (let i = 0; i <= 10; i++) { const y = -0.56 - 0.42 * (i / 10); g.push([auf(l, y, 1.1)[0] - Math.sin((l + dreh) * G) * 6 * U * (i / 10), cy + (auf(l, y, 1.12)[1] - cy) * (1 + 0.14 * (i / 10))]); } p.stroke(g, 7 * U, hd); p.stroke(g, 4 * U, mix(he, "#ffffff", 0.3)); }
    const u = rand(-0.44, 1.16), k = rand(-0.56, 1.15); p.poly([...u, ...k.reverse()], he, 2.6 * U);
    if (o.helmlampe && tief(0) > 0.1) { const [lx, ly] = auf(0, -0.7, 1.12); p.ell(lx, ly, 8.4 * U, 8.4 * U, "#4a4f66", 2.6 * U); p.ell(lx, ly, 5.4 * U, 5.4 * U, "#fff3b8", 1.4 * U); }
  }
  p.rot = null;
};

/** `lagen` = Arme, die als eigene Karte vor oder hinter einem Gegenstand liegen; sie fehlen dann im Körper */
export const zeichneFigur = (p: Pen, o: Anzug, h: Haltung, lage: Lage = "alles", opts: { licht?: number; seed?: number; lagen?: ("links" | "rechts")[] } = {}) => {
  const licht = opts.licht ?? -120 * G, sitzt = h.sitz > 0.35, j = gelenke(h, opts.seed), ow = (o.stil === "C" ? 5.6 : o.schlicht ? 5.8 : 5) * U, dick = thickAngle(licht), S = { links: -1, rechts: 1 } as const;
  const [teil, seite] = lage.split("_") as [string, "links" | "rechts" | undefined];
  if (o.stil === "D") { zeichneD(p, o, h, lage, licht, dick, j, opts.lagen); return; }
  if (o.stil === "E") { zeichneE(p, o, h, lage, licht, dick, j, opts.lagen); return; }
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
  const fern = h.dreh > 0 && h.dreh < 180 ? 1 : 0; for (const i of [fern, 1 - fern] as (0 | 1)[]) bein(p, o, j.beine[i], h.fuesse[i], i === fern && Math.abs(h.dreh) > 15 && Math.abs(h.dreh) < 165, sitzt, h.rundum);
  const kopfHinten = h.rundum && Math.cos(h.dreh * G) < -0.3 && h.neige > 22; if (kopfHinten) kopf(p, o, h, j, licht, ow, dick); // beugt sich von uns weg
  rumpf(p, o, h, j, licht, ow, dick);
  if (sitzt && o.mantel && Math.abs(h.dreh) <= 90) schossSitzend(p, o, h, j, licht);
  if (o.decke) decke(p, o, h, j, licht);
  if (o.kopfhoerer) { const c = j.hals, b = j.breite(0.8), d = Math.sin(h.dreh * G), y = c[1] + 5 * U; p.band([[c[0] - b * 0.74, y + 5 * U], [c[0] - b * 0.5, y - 8 * U], [c[0], y - 11 * U], [c[0] + b * 0.5, y - 8 * U], [c[0] + b * 0.74, y + 5 * U]], "#3b3f52", 4 * U, 1.6 * U); for (const s of [-1, 1]) { const x = c[0] + s * b * 0.72 + d * 5 * U; p.ell(x, y + 9 * U, 7 * U, 9.5 * U, o.kopfhoerer, 2.6 * U); p.ell(x + s * 1.5 * U, y + 9 * U, 3.4 * U, 5 * U, mix(o.kopfhoerer, INK, 0.4), 1.4 * U); } }
  if (!kopfHinten) kopf(p, o, h, j, licht, ow, dick);
  for (const s of da) if (!h[s].hinten) arm(p, o, j[s], h[s], S[s], licht, j.ruecken(0.55), "ganz");
};
