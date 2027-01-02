// Gezeichnetes Gesicht und gezeichnete Kleidung als Textur. Formen und Maße aus src/lib/figur_e.ts (Variante E) übernommen, nur von vorn:
// Drehung, Verkürzung und Verdeckung macht der Körper selbst. Maß: Zeichenmaße, Kopfmitte = 0.
import { INK, mix, mul, type Pen } from "../../src/videos/pigeon/toon";
import type { Anzug, Miene, P2 } from "../../src/lib/figur";
const G = Math.PI / 180, U = 2.36, klemm = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), glatt = (x: number) => { const t = klemm(x, 0, 1); return t * t * (3 - 2 * t); };
/** so weit reicht die Gesichtstextur über den Kopfrand hinaus (1 = Rand) */
export const WEIT = 1.25;
type Zug = NonNullable<Anzug["zug"]>;
const mitZug = (m: Miene, z?: Zug): Miene => { if (!z) return m; const plus = (a: P2, b: P2 = [0, 0]): P2 => [a[0] + b[0], a[1] + b[1]], l = plus(m.lid, z.lid); return { ...m, lid: [klemm(l[0], 0, Math.max(0.52, m.lid[0])), klemm(l[1], 0, Math.max(0.52, m.lid[1]))], braue: plus(m.braue, z.braue), brauenwinkel: plus(m.brauenwinkel, z.winkel), pupille: m.pupille * (z.pupille ?? 1), mund: { ...m.mund, schief: m.mund.schief + (z.schief ?? 0) } }; };
const norm = (l: number) => (l > 180 ? l - 360 : l < -180 ? l + 360 : l);
/** Haaransatz über dem Längengrad, -1 Scheitel bis 1 Kinn (figur_e.ts) */
export const ansatz = (o: Anzug, l0: number) => {
  const l = norm(l0), b = Math.abs(l), stirn = o.haar === "locken" ? -0.67 + 0.06 * Math.abs(Math.sin(l * 5 * G)) : o.haar === "scheitel" ? (l > 26 ? -0.7 : -0.72 + 0.16 * ((26 - l) / 86) ** 0.7) : -0.67 + 0.04 * Math.sin(l * 7 * G);
  if (b < 52) return stirn; const z = [[52, stirn], [66, -0.24], [78, 0.1], [88, 0.06], [100, -0.02], [116, 0.3], [140, 0.52], [181, 0.56]];
  for (let i = 1; i < z.length; i++) if (b <= z[i][0]) return z[i - 1][1] + (z[i][1] - z[i - 1][1]) * glatt((b - z[i - 1][0]) / (z[i][0] - z[i - 1][0])); return 0.56;
};
export type Kopfmass = { a: number; b: number };
/** `seite`: zu welcher Seite die Nase zeigt, von der Kamera aus die Blickseite */
export const maleGesicht = (p: Pen, o: Anzug, H: Kopfmass, miene: Miene, blick: P2, zu: number, seite: number) => {
  const haut = o.skin!, haar = o.hair ?? "#5a4038", X = mitZug(miene, o.zug), hut = o.hut ? 0.12 : 0;
  p.g.fillStyle = haut; p.g.fillRect(-H.a * WEIT, -H.b * WEIT, 2 * H.a * WEIT, 2 * H.b * WEIT);
  const F2 = (l: number, y: number): P2 => { const q = (1 - Math.abs(y) ** 2.15) ** (1 / 2.15); return [H.a * q * Math.sin(l * G), H.b * y]; }, lacht = X.mund.bogen > 0.9 && X.mund.offen > 0.4;
  const haarrand = (x: number) => { const l = Math.asin(klemm(x / (H.a * 0.9), -1, 1)) / G; return o.hut ? F2(l, -0.33)[1] : F2(l, ansatz(o, l))[1]; };
  [-1, 1].forEach((s, i) => {
    const [x, y] = F2(s * 15.8, -0.04 + hut), gross = glatt((0.12 - X.lid[i]) / 0.12), runter = Math.max(0, blick[1]), rx = (10.2 + 1.1 * gross) * U, ry = (11.4 + 2 * gross) * U, lid = 1 - (1 - klemm(X.lid[i] * (1 - 0.22 * runter) + runter * 0.03, 0, 1)) * (1 - zu), yl = y - ry + 2 * ry * lid, uL = X.unterlid[i] * (1 - 0.85 * runter), yu = y + ry - 2 * ry * uL * 0.8, E: P2[] = []; for (let q = 0; q < 44; q++) E.push([x + rx * Math.cos(((q * 360) / 44) * G), y + ry * Math.sin(((q * 360) / 44) * G)]);
    const halb = (Y: number) => rx * Math.sqrt(Math.max(0, 1 - ((Y - y) / ry) ** 2)), lidf = mul(haut, [0.93, 0.87, 0.88]);
    if (lacht) p.arc(x, y + 4 * U, 9 * U, 9 * U, 200, 340, 3.8 * U); else if (yu - yl < 2.5 * U) p.arc(x, y, rx, 5 * U, 15, 165, 3.6 * U); else {
      const spalt: P2[] = [[x - 70, yl], [x + 70, yl], [x + 70, yu + (uL > 0.02 ? 2 : 9)], [x, yu - (uL > 0.02 ? 3 : -9)], [x - 70, yu + (uL > 0.02 ? 2 : 9)]];
      p.clip(E, () => { if (lid < 0.16) p.poly([[x - 70, y - 90], [x + 70, y - 90], [x + 70, yl + 1], [x - 70, yl + 1]], lidf, 0); p.clip(spalt, () => { p.g.fillStyle = "#ffffff"; p.g.fillRect(x - 80, y - 90, 160, 180); const rp = (4.9 - 1.2 * gross * (X.pupille < 0.8 ? 1 : 0)) * U, px = x + blick[0] * (rx - rp * 0.9), py = klemm(y + blick[1] * (ry - rp), Math.min(yl + rp * 0.55, yu - rp * 0.5), yu - rp * 0.5); p.ell(px, py, rp, rp * 1.18, INK, 0); }); });
      if (lid < 0.16) p.poly(E, null, 2.4 * U); else { const q0 = Math.asin(klemm((yl - y) / ry, -1, 1)), b: P2[] = []; for (let q = 0; q <= 24; q++) { const w = q0 + ((Math.PI - 2 * q0) * q) / 24; b.push([x + rx * Math.cos(w), y + ry * Math.sin(w)]); } p.stroke(b, 2.4 * U); }
      if (lid > 0.05) { const b = halb(yl), n = Math.tan(klemm(X.brauenwinkel[i], -20, 20) * 0.35 * G) * b * s; p.stroke([[x - b - 0.6 * U, yl - n], [x, yl - 1 * U], [x + b + 0.6 * U, yl + n]], 3.9 * U); } if (uL > 0.1) { const b = halb(yu); p.stroke([[x - b, yu + 2], [x, yu - 3], [x + b, yu + 2]], 1.9 * U); }
    }
    const bw = 11 * U, n = Math.tan(X.brauenwinkel[i] * G) * bw * s, frei = Math.max(...[-1, -0.5, 0, 0.5, 1].map((t) => haarrand(x + bw * t) - n * t + 2.8 * U * (1 - t * t))) + 4.6 * U, by = Math.max(frei, y - ry * (lid > 0.16 ? 0.8 : 1) - (4.6 + X.braue[i] * 0.5) * U), o1: P2[] = [], u1: P2[] = []; for (let q = 0; q <= 12; q++) { const t = q / 6 - 1, innen = (1 - s * t) / 2, d = (1.3 + 2 * innen) * U * Math.min(1, (1 - Math.abs(t)) * 5 + 0.35), y0 = by + n * t - 2.8 * U * (1 - t * t); o1.push([x + bw * t, y0 - d]); u1.unshift([x + bw * t, y0 + d]); } p.poly([...o1, ...u1], mix(haar, INK, 0.6), 0.8 * U);
  });
  { const r = seite, q = F2(r * 3, 0.19 + hut * 0.7); p.stroke([[q[0], q[1] - 4.4 * U], [q[0] + r * 4.4 * U, q[1] + 0.4 * U], [q[0] + r * 0.4 * U, q[1] + 2.4 * U]], 2.5 * U, mix(haut, INK, 0.78)); }
  const m = X.mund, [mx, my] = F2(0, 0.5 + hut * 0.7), b = 11.5 * U * m.breit, sch = Math.tan(m.schief * G);
  if (m.offen > 0.06) { const f = m.offen * 11 * U, froh = glatt(m.bogen * 1.4), O: P2[] = []; for (let i = 0; i < 44; i++) { const w = ((i * 360) / 44) * G, sn = Math.sin(w); O.push([mx + b * 1.05 * Math.cos(w), my + (sn < 0 ? f * sn * (1 - 0.85 * froh) : f * sn * (1 + 0.5 * froh)) - m.bogen * 2.4 * U * Math.cos(w) ** 2]); } p.poly(O, "#4f1c26", 0); p.clip(O, () => { p.ell(mx, my + f * (1.05 + 0.5 * froh), b * 0.75, f * 0.6, "#d9707a", 0); if (froh > 0.5) p.poly([[mx - b, my - f], [mx + b, my - f], [mx + b * 0.9, my + 2 * U], [mx - b * 0.9, my + 2 * U]], "#ffffff", 0); }); p.poly(O, null, 2.8 * U); }
  else { const L: P2[] = []; for (let i = 0; i <= 16; i++) { const t = i / 8 - 1; L.push([mx + b * t, my - m.bogen * 5 * U * (t * t - 0.4) + b * t * sch]); } p.stroke(L, 3.3 * U); }
};

/** Ruhiges Gesicht für die Kaffeefigur im Raum: kleiner, enger, weniger Striche. Die Nase ist eine eigene Form und wird hier nicht gezeichnet */
export const maleGesichtRuhig = (p: Pen, o: Anzug, H: Kopfmass, miene: Miene, blick: P2, zu: number, _seite: number) => {
  const haut = o.skin!, haar = o.hair ?? "#5a4038", X = mitZug(miene, o.zug), m = X.mund, F2 = (l: number, y: number): P2 => { const q = (1 - Math.abs(y) ** 2.15) ** (1 / 2.15); return [H.a * q * Math.sin(l * G), H.b * y]; };
  p.g.fillStyle = haut; p.g.fillRect(-H.a * WEIT, -H.b * WEIT, 2 * H.a * WEIT, 2 * H.b * WEIT);
  [-1, 1].forEach((s, i) => {
    const gross = glatt((0.12 - X.lid[i]) / 0.12), [x, y] = F2(s * 12.6, -0.03), rx = (7.4 + 1.6 * gross) * U, ry = (8.6 + 2.2 * gross) * U, lid = 1 - (1 - klemm(X.lid[i], 0, 1)) * (1 - zu), yl = y - ry + 2 * ry * lid, E: P2[] = []; for (let q = 0; q < 40; q++) E.push([x + rx * Math.cos(q * 9 * G), y + ry * Math.sin(q * 9 * G)]);
    if (lid > 0.86) p.arc(x, y - ry * 0.1, rx, ry * 0.5, 15, 165, 2.6 * U); else {
      p.clip(E, () => { p.g.fillStyle = "#ffffff"; p.g.fillRect(x - 60, yl, 120, 120); const rp = (4.3 - 0.9 * gross) * U, px = x + blick[0] * (rx - rp * 0.95), py = klemm(y + blick[1] * (ry - rp), yl + rp * 0.5, y + ry - rp * 0.6); p.clip([[x - 60, yl], [x + 60, yl], [x + 60, y + 60], [x - 60, y + 60]], () => p.ell(px, py, rp, rp * 1.25, INK, 0)); });
      const q0 = lid < 0.1 ? -90 : Math.asin(klemm((yl - y) / ry, -1, 1)) / G, b: P2[] = []; for (let q = 0; q <= 30; q++) { const w = (q0 + ((180 - 2 * q0) * q) / 30) * G; b.push([x + rx * Math.cos(w), y + ry * Math.sin(w)]); } p.stroke(b, 1.9 * U);
      if (lid >= 0.1) { const br = rx * Math.sqrt(Math.max(0, 1 - ((yl - y) / ry) ** 2)) + 1.4 * U, n = Math.tan(klemm(X.brauenwinkel[i], -20, 20) * 0.35 * G) * br * s; p.stroke([[x - br, yl - n], [x + br, yl + n]], 3.2 * U); }
    }
    const bw = 8.2 * U, n = Math.tan(X.brauenwinkel[i] * G) * bw * s, by = y - ry - (4.4 + X.braue[i] * 0.5) * U; p.stroke([[x - bw, by - n], [x, by - 2 * U], [x + bw, by + n]], 3.7 * U, mix(haar, INK, 0.62));
  });
  const [mx, my] = F2(0, 0.48), b = 7.6 * U * m.breit, sch = Math.tan(m.schief * G);
  if (m.offen > 0.06) { const f = m.offen * 10 * U; p.ell(mx, my + f * 0.3, b * 0.95, f, "#4f1c26", 2.4 * U); if (m.offen > 0.3) p.ell(mx, my + f * 0.85, b * 0.55, f * 0.32, "#d9707a", 0); }
  else { const L: P2[] = []; for (let i = 0; i <= 16; i++) { const t = i / 8 - 1; L.push([mx + b * t, my - m.bogen * 4 * U * (t * t - 0.4) + b * t * sch]); } p.stroke(L, 2.8 * U); }
};
/** Mantel: eine Farbe, heller Ausschnitt mit Aufschlag. Mehr nicht */
export const maleMantel = (p: Pen, o: Anzug) => {
  const T = (s: number, t: number): P2 => [STOFF.b * (0.5 + Math.asin(klemm(s, -1, 1)) / G / 360), STOFF.h * (1 - t)], D = (l: P2[], c: string, w: number) => p.poly(l.map(([s, t]) => T(s, t)), c, w * U);
  p.g.fillStyle = o.mantel ?? o.jacket ?? "#a63f4c"; p.g.fillRect(0, 0, STOFF.b, STOFF.h); D([[-0.44, 1.02], [0.44, 1.02], [0.44, 0.9], [0.09, 0.32], [-0.33, 0.9]], o.hemd ?? o.jacket ?? "#efe4cd", 0);
  for (const [a, b] of [[-0.44, 0.06], [0.44, 0.1]]) D([[a, 1.02], [a * 1.42, 0.9], [a * 1.25, 0.72], [b, 0.3], [a * 0.5, 0.74], [a * 0.62, 1.02]], o.aufschlag ?? "#e8c9a0", 1.7);
};

/** Maße der Stofftextur: ringsum (Länge -180 bis 180) und von unten nach oben, in Zeichenmaßen */
export const STOFF = { b: 540, h: 256 };
/** Kleidung wie in figur_e.ts: s = -1 bis 1 über die Brust, t = 0 Saum bis 1 Hals. Der Verlauf kommt aus dem Licht, nicht aus der Zeichnung */
export const maleStoff = (p: Pen, o: Anzug) => {
  const stoff = o.jacket ?? "#7a6a88", falte = mix(stoff, INK, 0.55), hemd = o.hemd ?? "#f4eedf", tie = o.tie ?? "#7d2f3c", bund = mix(stoff, "#8a4b12", 0.3);
  const L = (l: number, t: number): P2 => [STOFF.b * (0.5 + l / 360), STOFF.h * (1 - t)], T = (s: number, t: number) => L(Math.asin(klemm(s, -1, 1)) / G, t), D = (l: P2[], c: string, r = 2) => p.poly(l.map(([s, t]) => T(s, t)), c, r * U), strich = (l: P2[], w = 1.9, c = falte) => p.stroke(l.map(([s, t]) => T(s, t)), w * U, c);
  p.g.fillStyle = stoff; p.g.fillRect(0, 0, STOFF.b, STOFF.h);
  const quer = (t: number, w: number, c: string, r = 1.8) => { const l: P2[] = [L(-190, t), L(190, t)]; p.stroke(l, (w + 2 * r) * U); p.stroke(l, w * U, c); };
  if (o.schnitt === "uniform") {
    strich([[0, 0.9], [0, 0.3]]); D([[-0.5, 1], [0.5, 1], [0, 0.78]], hemd); D([[-0.09, 0.9], [0.09, 0.9], [0.07, 0.8], [-0.07, 0.8]], tie, 1.4); quer(0.25, 6.5, "#2a2434"); D([[-0.13, 0.3], [0.13, 0.3], [0.13, 0.2], [-0.13, 0.2]], "#e3e6ec", 1.6);
    for (const t of [0.66, 0.52, 0.4]) p.ell(...T(0.1, t), 2.5 * U, 2.5 * U, "#e3e6ec", 1.2 * U); D([[0.37, 0.66], [0.73, 0.66], [0.72, 0.53], [0.38, 0.53]], mix(stoff, INK, 0.12), 1.5); p.stroke([L(180, 0.22), L(180, 0)], 2 * U, falte); p.stroke([L(-180, 0.22), L(-180, 0)], 2 * U, falte);
  } else {
    quer(0.105, 11, bund, 1.6); for (let l = -180; l <= 180; l += 11.25) p.stroke([L(l, 0.14), L(l, 0.05)], 1.3 * U, falte);
    { const q: P2[] = []; for (let l = -190; l <= 190; l += 10) q.push(L(l, 0.9 - 0.02 * Math.cos(l * G))); p.stroke(q, 11 * U); p.stroke(q, 7.5 * U, bund); }
    for (const s of [-1, 1]) D([[s * 0.02, 0.9], [s * 0.56, 0.92], [s * 0.34, 0.72]], hemd, 1.9); strich([[-0.8, 0.34], [-0.5, 0.3], [-0.3, 0.32]], 1.6); strich([[0.85, 0.4], [0.6, 0.35]], 1.6);
  }
};
