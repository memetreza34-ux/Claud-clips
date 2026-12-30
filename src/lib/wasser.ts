// Wasser für Seen, Meere, Flüsse und Überschwemmungen. Hier steht nur die Rechnung: Höhe, Neigung und Strömung an jeder Stelle zu jeder
// Zeit, dazu treibende Dinge und Spritzer. Alles folgt allein aus der Zeit t (Sekunden), nie aus dem vorigen Bild. Gezeichnet wird in
// wasserflaeche.ts, mit genau diesen Höhen: Was schwimmt, sitzt deshalb auf dem sichtbaren Wasser. Bedienung: docs/WASSER.md

/** fester Wert oder Verlauf [[Sekunde, Wert], …], dazwischen gerade, davor und danach der Randwert */
export type Verlauf = number | [t: number, wert: number][];
export const wert = (v: Verlauf, t: number): number => {
  if (typeof v === "number") return v;
  if (t <= v[0][0]) return v[0][1];
  for (let i = 1; i < v.length; i++) if (t < v[i][0]) { const [a, x] = v[i - 1], [b, y] = v[i]; return x + ((y - x) * (t - a)) / (b - a); }
  return v[v.length - 1][1];
};
/** Fläche unter dem Verlauf von 0 bis t. Damit läuft eine Bewegung ohne Sprung weiter, wenn sich ihr Tempo ändert */
export const summe = (v: Verlauf, t: number): number => {
  if (typeof v === "number") return v * t;
  const bis = (e: number) => { // von v[0] an, geschlossen gerechnet
    if (e <= v[0][0]) return (e - v[0][0]) * v[0][1];
    let s = 0;
    for (let i = 1; i < v.length; i++) { const a = v[i - 1][0], b = Math.min(e, v[i][0]); if (b > a) s += ((wert(v, a) + wert(v, b)) / 2) * (b - a); }
    const l = v[v.length - 1]; return e > l[0] ? s + (e - l[0]) * l[1] : s;
  };
  return bis(t) - bis(0);
};

export type Wellen = { /** Meter von Mittel bis Kamm, größte Welle */ hoehe: Verlauf; /** Meter von Kamm zu Kamm, längste Welle */ laenge: number; /** 1 = natürliches Tempo */ tempo: Verlauf;
  /** Grad, wohin sie laufen: 0 = nach rechts (+x), 90 = zur Kamera (+z) */ richtung: number; /** Grad Streuung der Richtungen: 0 = Dünung, 80 = kabbelig */ streuung: number; /** 0 = rund, 1 = spitze Kämme */ spitz: number };
export type Wirbel = { x: number; z: number; /** Meter, dahinter ist das Wasser unberührt */ radius: number; /** Meter bis zum schnellsten Ring */ kern: number;
  /** Meter, um die die Mitte tiefer liegt. Klein gegen den Radius halten: flache Mulde statt Trichter */ mulde: number; /** m/s am schnellsten Ring */ tempo: number;
  /** Anteil der Drehung, der nach innen zieht */ sog: number; /** 1 oder -1 */ sinn: 1 | -1; /** 0 = aus, 1 = voll */ staerke: Verlauf };
export type Wasser = { /** Höhe des ruhigen Wassers in Metern */ pegel: Verlauf; wellen: Wellen; /** Grad wie bei wellen, m/s */ stroemung: { richtung: number; tempo: Verlauf }; wirbel: Wirbel[] };
export type Vorgabe = { [K in keyof Wasser]?: K extends "wellen" | "stroemung" ? Partial<Wasser[K]> : Wasser[K] };

const RUHIG: Wasser = { pegel: 0, wellen: { hoehe: 0.05, laenge: 7, tempo: 1, richtung: 75, streuung: 50, spitz: 0.35 }, stroemung: { richtung: 0, tempo: 0.12 }, wirbel: [] };
/** Ausgangspunkte. Jeder Wert lässt sich einzeln überschreiben */
export const ARTEN: Record<"see" | "meer" | "fluss" | "flut", Wasser> = {
  see: RUHIG,
  meer: { ...RUHIG, wellen: { hoehe: 0.45, laenge: 19, tempo: 1, richtung: 80, streuung: 35, spitz: 0.7 } },
  fluss: { ...RUHIG, wellen: { hoehe: 0.07, laenge: 5, tempo: 1.1, richtung: 10, streuung: 40, spitz: 0.4 }, stroemung: { richtung: 0, tempo: 1.4 } },
  flut: { ...RUHIG, wellen: { hoehe: 0.12, laenge: 6, tempo: 1.2, richtung: 20, streuung: 70, spitz: 0.6 }, stroemung: { richtung: 10, tempo: 2.2 } },
};
export const wasser = (art: keyof typeof ARTEN, v: Vorgabe = {}): Wasser => {
  const b = ARTEN[art], w: Wasser = { ...b, ...v, wellen: { ...b.wellen, ...v.wellen }, stroemung: { ...b.stroemung, ...v.stroemung }, wirbel: v.wirbel ?? b.wirbel };
  if (!(w.wellen.laenge > 0)) throw new Error("Wasser: laenge muss größer als 0 sein");
  for (const k of [w.pegel, w.wellen.hoehe, w.wellen.tempo, w.stroemung.tempo, ...w.wirbel.map((x) => x.staerke)]) if (typeof k !== "number" && (!k.length || k.some((p, i) => i > 0 && p[0] <= k[i - 1][0]))) throw new Error("Wasser: Ein Verlauf braucht aufsteigende Zeiten");
  for (const x of w.wirbel) if (!(x.kern > 0 && x.radius > x.kern && x.sog > 0)) throw new Error("Wasser: Ein Wirbel braucht 0 < kern < radius und sog > 0");
  return w;
};

// ---------- Rechnung ----------
const RAD = Math.PI / 180, G = 9.81;
/** Teilwellen: Länge, Höhe und Richtung relativ zur Vorgabe. Krumme Verhältnisse, damit sich kein Muster wiederholt */
const TEIL = [[1, 1, 0], [0.63, 0.62, 0.8], [0.43, 0.42, -0.9], [0.29, 0.26, 0.35], [0.21, 0.17, -0.5]] as const;
const glatt = (u: number) => { const c = u < 0 ? 0 : u > 1 ? 1 : u; return c * c * (3 - 2 * c); };
const glattAb = (u: number) => (u <= 0 || u >= 1 ? 0 : 6 * u * (1 - u));

/** Drehgeschwindigkeit nahe der Mitte in Bogenmaß je Sekunde bei voller Stärke */
export const drehung = (x: Wirbel) => (2 * x.tempo) / x.kern;
/** Steilste Stelle der Mulde als Steigung (0,2 = 20 cm je Meter). Über 0,35 wirkt sie wie ein Trichter */
export const muldenSteigung = (x: Wirbel) => { let m = 0; for (let i = 1; i <= 400; i++) m = Math.max(m, Math.abs(mulde(x, (x.radius * i) / 400)[1])); return m; };
/** Tiefe der Mulde im Abstand r und ihre Steigung nach außen */
const mulde = (x: Wirbel, r: number): [number, number] => {
  if (r >= x.radius) return [0, 0];
  const q = r / x.kern, a = 1 / (1 + q * q), rand = 1 - glatt(r / x.radius);
  return [-x.mulde * a * rand, x.mulde * (((2 * q) / x.kern) * a * a * rand + (a * glattAb(r / x.radius)) / x.radius)];
};

export type Flaeche = { /** Meter */ y: number; /** Steigung in x und z */ dx: number; dz: number; /** nur Wellen, -1..1: 1 = Kamm */ kamm: number };
/** Was in einem Bild überall gleich ist, einmal gerechnet. Danach Höhe und Strömung an beliebig vielen Stellen */
export const stand = (w: Wasser, t: number) => {
  const pegel = wert(w.pegel, t), h = wert(w.wellen.hoehe, t), lauf = summe(w.wellen.tempo, t), s = w.stroemung, tempo = wert(s.tempo, t), weg = summe(s.tempo, t);
  const sx = Math.cos(s.richtung * RAD), sz = Math.sin(s.richtung * RAD), summeH = TEIL.reduce((a, x) => a + x[1], 0);
  const W = TEIL.map(([l, a, d], i) => { const k = (2 * Math.PI) / (w.wellen.laenge * l), r = (w.wellen.richtung + d * w.wellen.streuung) * RAD; return { a, kx: k * Math.cos(r), kz: k * Math.sin(r), p: Math.sqrt(G * k) * lauf + i * 2.4 }; });
  const wirbel = w.wirbel.map((x) => ({ ...x, s: wert(x.staerke, t), /** gelaufener Winkel */ winkel: drehung(x) * summe(x.staerke, t) }));
  const c2 = 0.32 * w.wellen.spitz;
  const flaeche = (x: number, z: number): Flaeche => {
    let y = 0, dx = 0, dz = 0, ruhe = 1, my = 0, mx = 0, mz = 0, rx = 0, rz = 0;
    for (const v of wirbel) if (v.s > 0) {
      const ex = x - v.x, ez = z - v.z, r = Math.hypot(ex, ez); if (r >= v.radius) continue;
      const [m, st] = mulde(v, r), q = r > 1e-6 ? 1 / r : 0; my += v.s * m; mx += v.s * st * ex * q; mz += v.s * st * ez * q;
      // im Wirbel glätten sich die Windwellen
      const u = r / v.radius, d = 0.75 * v.s * (1 - glatt(u)), dr = (-0.75 * v.s * glattAb(u)) / v.radius; rx = rx * (1 - d) - ruhe * dr * ex * q; rz = rz * (1 - d) - ruhe * dr * ez * q; ruhe *= 1 - d;
    }
    for (const v of W) { const p = v.kx * (x - sx * weg) + v.kz * (z - sz * weg) - v.p, c = Math.cos(p), n = Math.sin(p); y += v.a * (c + c2 * (2 * c * c - 1)); const g = -v.a * (n + 4 * c2 * n * c); dx += g * v.kx; dz += g * v.kz; }
    return { y: pegel + my + h * y * ruhe, dx: mx + h * (dx * ruhe + y * rx), dz: mz + h * (dz * ruhe + y * rz), kamm: y / summeH };
  };
  /** Wohin das Wasser zieht, m/s */
  const zug = (x: number, z: number): [number, number] => {
    let vx = sx * tempo, vz = sz * tempo;
    for (const v of wirbel) if (v.s > 0) {
      const ex = x - v.x, ez = z - v.z, r = Math.hypot(ex, ez); if (r >= v.radius || r < 1e-6) continue;
      const q = r / v.kern, b = ((v.s * v.tempo * 2 * q) / (1 + q * q)) * (1 - glatt(r / v.radius)) / r;
      vx += b * (-v.sinn * ez - v.sog * ex); vz += b * (v.sinn * ex - v.sog * ez);
    }
    return [vx, vz];
  };
  return { t, pegel, wirbel, versatz: [sx * weg, sz * weg] as [number, number], lauf, flaeche, zug };
};
export type Stand = ReturnType<typeof stand>;

// ---------- schwimmende Dinge ----------
export type Lage = { pos: [number, number, number]; /** Bug hoch, Bogenmaß */ nick: number; /** Seite +z des Rumpfs hoch, Bogenmaß */ roll: number; /** wohin der Bug zeigt, Bogenmaß um y, 0 = +x */ dreh: number };
/** Lage eines Rumpfs auf dem Wasser: gemittelt über fünf mal drei Punkte. Ein großer Kahn reitet deshalb ruhiger als ein Brett */
export const schwimmt = (s: Stand, x: number, z: number, dreh: number, o: { laenge: number; breite: number; tiefgang: number }): Lage => {
  const c = Math.cos(dreh), n = Math.sin(dreh); let y = 0, a = 0, b = 0, aa = 0, bb = 0;
  for (let i = -2; i <= 2; i++) for (let k = -1; k <= 1; k++) { const l = (i / 2) * o.laenge * 0.45, q = k * o.breite * 0.45, h = s.flaeche(x + c * l + n * q, z - n * l + c * q).y; y += h; a += h * l; b += h * q; aa += l * l; bb += q * q; }
  return { pos: [x, y / 15 - o.tiefgang, z], nick: Math.atan(a / aa), roll: Math.atan(b / bb), dreh };
};
/** Wohin ein Ding von t0 bis t treibt. Immer vom Start an gerechnet, mit festem Schritt: jedes Bild ergibt für sich denselben Ort.
 *  `mit`: wie stark es dem Wasser folgt (1 = Blatt, 0,5 = schwerer Kahn). `dreh` folgt der Drehung des Wassers an seiner Stelle */
export const treibt = (w: Wasser, start: { x: number; z: number; dreh?: number }, t0: number, t: number, mit = 1): { x: number; z: number; dreh: number } => {
  let { x, z } = start, dreh = start.dreh ?? 0; const H = 1 / 15, e = 0.25;
  for (let i = 0; t0 + i * H < t - 1e-9; i++) {
    const a = t0 + i * H, d = Math.min(H, t - a), S = stand(w, a + d / 2), v = S.zug(x, z), mx = x + (v[0] * mit * d) / 2, mz = z + (v[1] * mit * d) / 2, u = S.zug(mx, mz);
    const wx = (S.zug(mx + e, mz)[1] - S.zug(mx - e, mz)[1] - S.zug(mx, mz + e)[0] + S.zug(mx, mz - e)[0]) / (2 * e); // Wirbelstärke
    x += u[0] * mit * d; z += u[1] * mit * d; dreh -= (wx / 2) * mit * d;
  }
  return { x, z, dreh };
};

// ---------- Spritzer ----------
export type Spritzer = { ort: [number, number, number]; /** Sekunde des Aufschlags */ ab: number; zahl: number; /** m/s nach oben */ hoch: number; /** m/s zur Seite */ weit: number; groesse: number; saat: number };
const zufall = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Tropfen in der Luft: Startort, Tempo und Größe aus der Saat, danach Wurfbahn. Zurück im Wasser sind sie weg */
export const spritzer = (q: Spritzer, t: number): [x: number, y: number, z: number, r: number][] => {
  const out: [number, number, number, number][] = [];
  for (let i = 0; i < q.zahl; i++) {
    const z = (k: number) => zufall(q.saat * 97 + i * 7 + k), u = t - q.ab - z(0) * 0.12; if (u < 0) continue;
    const w = z(1) * Math.PI * 2, seit = q.weit * (0.35 + 0.65 * z(2)), v = q.hoch * (0.45 + 0.55 * z(3)), y = v * u - (G / 2) * u * u; if (y < 0) continue;
    out.push([q.ort[0] + Math.cos(w) * seit * u, q.ort[1] + y, q.ort[2] + Math.sin(w) * seit * u, q.groesse * (0.45 + 0.55 * z(4)) * (1 - (0.4 * u * G) / (2 * v))]);
  }
  return out;
};
