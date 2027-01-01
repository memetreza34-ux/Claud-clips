// Variante D: minimalistische Strichfiguren (docs/FIGUREN.md 13). Nur die Zeichnung ist neu. Gelenke, Reichweite, Griffe und Lagen kommen aus figur.ts,
// deshalb laufen Gang, Kontakte, Reaktionen und alle Prüfungen unverändert weiter.
// Formensprache: cremeweißer Kopf ohne Nase und Ohren · Arme und Beine sind EIN Tuschestrich · Rumpf ist EINE Grundform je Person ·
// Fäustling mit Daumen und ein farbiges Bündchen zeigen, wem die Hand gehört · Blick = die Augen wandern über den Kopf.
import { INK, blobPts, mix, mul, type Pen } from "../videos/pigeon/toon";
import { gelenke, lidStand, type Anzug, type Hand, type Haltung, type P2 } from "./figur";

export const CREME = "#fbf3e3";
const G = Math.PI / 180, A = 118, U = 2.36, klemm = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), glatt = (x: number) => { const t = klemm(x, 0, 1); return t * t * (3 - 2 * t); };
const weg = (a: P2, w: number, l: number): P2 => [a[0] + Math.cos(w) * l, a[1] + Math.sin(w) * l], mitte = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
type J = ReturnType<typeof gelenke>;
/** Aus einem Anzug wird eine Strichfigur. Dunkle Hauttöne bleiben als Ton des Kopfes erhalten, alle anderen werden cremeweiß */
export const alsD = (a: Anzug): Anzug => {
  if (a.stil === "D") return a;
  const n = parseInt((a.skin ?? CREME).slice(1), 16), hell = (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255, s = a.statur;
  /** dunkler Stoff wird heller: Arme und Kontur sind schon Tusche, sonst läuft alles zusammen */
  const klar = (c: string) => { const m = parseInt(c.slice(1), 16), l = (0.2126 * (m >> 16) + 0.7152 * ((m >> 8) & 255) + 0.0722 * (m & 255)) / 255; return l < 0.28 ? mix(mul(c, [1.45, 1.45, 1.45]), "#8f9ad0", 0.14) : c; };
  return { ...a, jacket: klar(a.jacket), ...(a.hutfarbe && { hutfarbe: klar(a.hutfarbe) }), stil: "D", skin: hell > 0.62 ? CREME : mix(a.skin!, CREME, 0.28), statur: { ...s, breit: (s?.breit ?? 1) * 0.97, kopf: [1 + ((s?.kopf?.[0] ?? 1) - 1) * 0.5, 1 + ((s?.kopf?.[1] ?? 1) - 1) * 0.5] } };
};
/** runde Linie durch ein Gelenk */
const bogen = (a: P2, g: P2, b: P2, r = 0.55): P2[] => { const p = mitte(g, a, r), q = mitte(g, b, r), o: P2[] = [a]; for (let i = 0; i <= 12; i++) { const t = i / 12, s = 1 - t; o.push([s * s * p[0] + 2 * s * t * g[0] + t * t * q[0], s * s * p[1] + 2 * s * t * g[1] + t * t * q[1]]); } return [...o, b]; };
/** Glied als ein Strich. Darunter liegt ein schmaler heller Saum: ohne ihn verschwindet dunkle Tusche vor dunklem Grund */
const GLIED = 6.6 * U, SAUM = "#665c84";
const glied = (p: Pen, l: P2[], w = GLIED) => { p.stroke(l, w + 1.5 * U, SAUM); p.stroke(l, w); };

/** Fäustling mit Daumen; einzelne Finger nur, wo sie etwas bedeuten (zeigen, abwehren, etwas Kleines halten) */
const hand = (p: Pen, z: Hand, unterarm: number, s: number, haut: string, lage: "ganz" | "flaeche" | "finger") => {
  const g = z.griff ?? "locker", w = (z.finger ?? unterarm / G) * G, d = -s * (Math.cos(w) * s >= 0 ? 1 : -1) || 1, at = (u: number, v: number): P2 => [z.zu[0] + (Math.cos(w) * u - Math.sin(w) * v * d) * U, z.zu[1] + (Math.sin(w) * u + Math.cos(w) * v * d) * U];
  const T: { l: P2[]; w: number; vorn?: boolean }[] = [], t = (w0: number, l: P2[], vorn = false) => T.push({ l, w: w0 * U, vorn });
  if (g === "locker") { t(12.5, [at(0, 0), at(6, 0)]); t(5.4, [at(1, 4), at(6.5, 7.6)]); }
  if (g === "flach") { t(9, [at(-3, 0), at(12, 0.6)]); t(5, [at(-2, 3), at(4, 7.4)]); }
  if (g === "offen") { t(12, [at(-1, 0), at(3, 0)]); for (const a of [-28, 2, 32]) t(5.8, [at(4, a / 8), at(4 + 11.5 * Math.cos(a * G), a / 8 + 12 * Math.sin(a * G))]); t(5.4, [at(0, 5), at(4, 12)]); }
  if (g === "zeig") { t(12, [at(-1, 1), at(3, 2)]); t(5, [at(3, -2.6), at(19, -3)]); t(5, [at(0, 5), at(5, 7)]); }
  if (g === "henkel") { t(12, [at(-6, -2), at(-6, 4)]); t(9.5, [at(-5, 1), at(2, 1)], true); t(5.4, [at(-6, -7), at(1, -8.6)], true); }
  if (g === "spitz") { t(11.5, [at(-12, 1), at(-9, 3)]); t(5.2, [at(-9, -3), at(-4, -5), at(0.6, -2)], true); t(5.6, [at(-9, 4), at(-4, 4.6), at(0.4, 1.8)], true); }
  const teil = T.filter((k) => lage === "ganz" || (lage === "finger") === !!k.vorn);
  for (const v of [false, true]) { const q = teil.filter((k) => !!k.vorn === v); for (const k of q) p.stroke(k.l, k.w + 4.6 * U); for (const k of q) p.stroke(k.l, k.w, haut); }
};
const arm = (p: Pen, o: Anzug, j: J["links"], z: Hand, s: number, lage: "ganz" | "flaeche" | "finger") => {
  const w = Math.atan2(j.h[1] - j.e[1], j.h[0] - j.e[0]), haut = o.handschuh ?? o.skin!; if (lage === "finger") { hand(p, z, w, s, haut, "finger"); return; }
  const fest = z.griff === "henkel" || z.griff === "spitz", ende = weg(j.h, fest ? (z.finger ?? w / G) * G + Math.PI : w + Math.PI, (fest ? 13 : 6) * U), w2 = Math.atan2(ende[1] - j.e[1], ende[0] - j.e[0]);
  const e = mitte(j.e, mitte(j.a, ende, 0.5), 0.5 * glatt((j.zug - 0.66) / 0.2)); // hängender Arm: ein Strich braucht keinen Henkelbogen
  glied(p, bogen(j.a, e, ende)); hand(p, z, w, s, haut, lage);
  // Bündchen in der Farbe der Kleidung: zeigt auf einen Blick, zu wem die Hand gehört
  const b0 = weg(ende, w2 + Math.PI, 6.5 * U), b1 = weg(ende, w2 + Math.PI, 1.5 * U); p.band([b0, b1], o.mantel ?? o.jacket, 10.5 * U, 2.2 * U);
};
const bein = (p: Pen, o: Anzug, j: J["beine"][number], f: Haltung["fuesse"][number], rundum: boolean) => {
  glied(p, bogen(j.a, j.k, j.f, 0.42)); const w = (f.ferse ?? 0) * G * f.zeh, S = (x: number, y: number): P2 => { const X = x * f.zeh * U, Y = y * U; return [j.f[0] + X * Math.cos(w) - Y * Math.sin(w), j.f[1] + X * Math.sin(w) + Y * Math.cos(w)]; };
  if (rundum) p.ell(j.f[0] + 5 * f.zeh * U, j.f[1] + 1 * U, 8 * U, 5.8 * U, o.boots, 2.8 * U); p.poly([S(-5, -2.5), S(4, -3), S(12, 0), S(17.5, 3), S(18, 6.6), S(-6, 6.6)], o.boots, 2.8 * U);
};

/** Grundform je Schnitt: halbe Breite zur Höhe (0 Saum, 1 Hals), dazu wie weit der Saum unter die Hüfte reicht (Anteil der Rumpflänge) */
type Form = { b: (t: number) => number; saum: number };
const FORM: Record<string, Form> = {
  pullover: { b: (t) => 1.02 - 0.2 * t * t, saum: 0.05 }, // weiches Fass
  uniform: { b: (t) => 0.98 - 0.06 * t, saum: 0.12 }, // stehendes Rechteck
  trench: { b: (t) => 1.34 - 0.62 * Math.max(0, t) ** 0.8, saum: 0.5 }, // Glocke bis zum Knie
  jackett: { b: (t) => 0.78 + 0.36 * Math.exp(-(((t - 0.3) / 0.36) ** 2)), saum: 0.1 }, // Birne
};
const formVon = (o: Anzug) => FORM[o.mantel ? "trench" : o.schnitt === "uniform" ? "uniform" : o.schnitt ? "pullover" : "jackett"];
const umriss = (o: Anzug, h: Haltung, j: J) => {
  const F = formVon(o), B = j.breite(0.5) * 0.98, unten = F.saum * (1 - klemm(h.sitz, 0, 1) * 0.9);
  /** s quer (-1 bis 1), t Höhe (0 Saum, 1 Hals). Unter der Hüfte hängt der Stoff senkrecht und schwingt nach */
  const T = (s: number, t: number): P2 => { const r = t * (1 + unten) - unten, c = j.ruecken(r), n = j.normal(Math.max(0, r)), q = r < 0 && unten ? -r / unten : 0, ecke = t > 0.72 ? Math.max(0.02, 1 - ((t - 0.72) / 0.28) ** 2.6) ** (1 / 2.3) : t < 0.06 ? 0.94 + t : 1, b = F.b(t) * B * Math.max(0, ecke) * s; return [c[0] + n[0] * b + q * (h.schwung ?? 0), c[1] + n[1] * b * (r < 0 ? 0.3 : 1)]; };
  const K: P2[] = []; for (let i = 0; i <= 30; i++) K.push(T(1, 1 - i / 30)); for (let i = 0; i <= 30; i++) K.push(T(-1, i / 30));
  return { T, K, B };
};
const rumpf = (p: Pen, o: Anzug, h: Haltung, j: J, licht: number, ow: number, dick: number) => {
  const { T, K, B } = umriss(o, h, j), stoff = o.mantel ?? o.jacket, dunkel = mix(stoff, INK, 0.5), a = Math.abs(h.dreh), v = Math.sign(h.dreh) || 1, um = a > 90, s0 = (um ? v : Math.sin(h.dreh * G)) * 0.74 + (um ? (v * (a - 90)) / 24 : 0);
  p.shadedFill(K, stoff, mul(stoff, [0.72, 0.68, 0.8]), licht, B * 1.5, 0.5, 0.9, 1.4);
  p.clip(K, () => {
    const quer = (t: number, w: number, c: string) => p.stroke([T(-1.1, t), T(0, t), T(1.1, t)], w * U, c), D = (L: [number, number][], c: string, r = 2.2) => p.poly(L.map(([s, t]) => T(s0 + s, t)), c, r * U);
    if (o.mantel) { quer(0.5, 10, INK); quer(0.5, 6, dunkel); if (!um || a < 125) { p.stroke([T(s0, 0.72), T(s0, -0.05)], 2.4 * U); D([[-1.1, 0.97], [0, 0.6], [1.1, 0.97]], o.hemd ?? CREME); for (const s of [-1, 1]) D([[s * 0.55, 0.96], [s * 1.25, 0.9], [s * 0.72, 0.68], [0, 0.55]], o.aufschlag ?? dunkel); } else p.stroke([T(0, 0.34), T(0, -0.05)], 2.4 * U); }
    else if (o.schnitt === "uniform") { quer(0.22, 10.5, INK); quer(0.22, 6.5, "#20202c"); if (!um || a < 125) { D([[-0.09, 0.27], [0.09, 0.27], [0.09, 0.17], [-0.09, 0.17]], "#dfe5ee", 1.6); p.stroke([T(s0, 0.9), T(s0, 0.3)], 2.2 * U); const c = T(s0 + 0.42, 0.66); p.ell(c[0], c[1], 5 * U, 5 * U, "#dfe5ee", 2 * U); } }
    else if (o.schnitt) { quer(0.03, 13, dunkel); quer(0.125, 2.2, INK); const q: P2[] = []; for (let i = -6; i <= 6; i++) q.push(T((i / 6) * 0.8 + (um ? 0 : s0 * 0.3), 0.9 + (um ? 0.02 : 0.06) * (i / 6) ** 2)); p.stroke(q, 9 * U, INK); p.stroke(q, 5 * U, dunkel); }
    else if (!um || a < 125) { D([[-0.95, 0.97], [0.95, 0.97], [0, 0.42]], o.hemd ?? CREME); if (o.tie) D([[-0.1, 0.94], [0.1, 0.94], [0.13, 0.62], [0, 0.5], [-0.13, 0.62]], o.tie); p.stroke([T(s0, 0.42), T(s0, -0.05)], 2.4 * U); }
    else p.stroke([T(0, 0.24), T(0, -0.05)], 2.4 * U);
  });
  p.inkRing(K, ow, dick, 0.4);
};

const kopf = (p: Pen, o: Anzug, h: Haltung, j: J, licht: number, ow: number, dick: number) => {
  const H = j.H, [cx, cy] = j.kopf, dreh = h.kopf.dreh, um = Math.abs(dreh) > 90, v = Math.sign(dreh) || 1, nick = Math.sin(h.kopf.nick * G), haut = o.skin!, haar = o.hair ?? "#5a3a2c", M = h.miene, lk = licht - h.kopf.neig * G, K = blobPts(cx, cy, { ...H, rot: 0 });
  p.rot = [h.kopf.neig * G, cx, cy];
  const auf = (lam: number, y: number, r = 1, d = dreh): P2 => { const Y = klemm(y + nick * 0.42 * Math.cos((lam + d) * G), -0.985, 0.985), q = (1 - Math.abs(Y) ** 2.15) ** (1 / 2.15); return [cx + H.a * r * q * Math.sin((lam + d) * G), cy + H.b * r * Y]; }, tief = (lam: number, d = dreh) => Math.cos((lam + d) * G);
  p.shadedFill(K, haut, mul(haut, [0.84, 0.82, 0.9]), lk, H.a, 0.5, 0.95, 1.4); p.inkRing(K, ow, dick - h.kopf.neig * G);

  // ---- Haar: eine Fläche, eine Kontur ----
  const von = -90 - dreh, bis = 90 - dreh, locken = o.haar === "locken", lang = o.haar === "lang", stirn = (l0: number) => { const l = l0 > 180 ? l0 - 360 : l0 < -180 ? l0 + 360 : l0, a = Math.abs(l); if (locken) return a < 62 ? -0.5 + 0.07 * Math.abs(Math.sin(l * 5.2 * G)) : a < 100 ? -0.5 + ((a - 62) / 38) * 0.42 : 0.3; if (o.haar === "scheitel" && a < 60) return l > 24 ? -0.72 : -0.72 + 0.26 * ((24 - l) / 84) ** 0.7; return a < 60 ? -0.62 : a < 92 ? -0.62 + ((a - 60) / 32) * (lang ? 0.95 : 0.55) : lang ? 0.66 : a > 130 ? 0.34 + ((a - 130) / 50) * 0.14 : 0.34; };
  if (o.frisur === "glatze") for (const s of [-1, 1]) { // zwei Haarbüschel über den Schläfen, hinten ein Kranz
    for (let l = 97; l <= 180; l += 15) if (tief(s * l) > -0.25) { const c = auf(s * l, 0.0, 1.02); p.dot(...c, 12.5 * U + ow * 0.4); } for (let l = 97; l <= 180; l += 15) if (tief(s * l) > -0.25) p.dot(...auf(s * l, 0.0, 1.02), 12.5 * U, haar);
  } else {
    const L: P2[] = []; for (let i = 0; i <= 48; i++) { const l = von + ((bis - von) * i) / 48; L.push(auf(l, stirn(l), i === 0 || i === 48 ? 1.04 : 1)); }
    const w0 = Math.asin(klemm((L[48][1] - cy) / (H.b * 1.05), -1, 1)), w1 = -Math.PI - Math.asin(klemm((L[0][1] - cy) / (H.b * 1.05), -1, 1)), O: P2[] = [];
    for (let i = 0; i <= 90; i++) { const w = w0 + ((w1 - w0) * i) / 90, r = locken ? 1.07 + 0.13 * Math.abs(Math.sin((i / 90) * Math.PI * 8)) ** 0.7 : lang ? 1.09 : 1.06; O.push([cx + Math.sign(Math.cos(w)) * Math.abs(Math.cos(w)) ** 0.97 * H.a * r, cy + Math.sin(w) * H.b * r * (locken ? 1.03 : 1)]); }
    const F = [...L, ...O]; p.shadedFill(F, haar, mul(haar, [0.72, 0.7, 0.8]), lk, H.a, 0.4, 0.8, 1.35); p.poly(F, null, ow * 0.78);
  }

  // ---- Gesicht: ohne Nase zeigt allein die Lage der Züge, wohin jemand schaut. Im Profil bleiben sie deshalb auf dem Kopf ----
  const prof = glatt((Math.abs(dreh) - 62) / 22), dF = um ? v * 52 : 52 * Math.sin(dreh * G) * (0.72 + 0.28 * Math.abs(Math.sin(dreh * G))), fort = um ? (v * (Math.abs(dreh) - 90) * A) / 40 : 0, aufF = (lam: number, y: number): P2 => { const q = auf(lam, y, 1, dF); return [q[0] + fort, q[1]]; }, lacht = glatt((M.mund.bogen - 0.85) / 0.2) * glatt((M.mund.offen - 0.3) / 0.25) > 0.5;
  const gesicht = () => {
    ([-1, 1] as const).forEach((s, i) => {
      const l = s * (18 + 12 * prof) + h.blick[0] * 10 * (1 - 0.6 * prof); if (tief(l, dF) < 0.26) return;
      const k = klemm(tief(l, dF) * 1.15, 0.5, 1), lid0 = klemm((lidStand(o, M.lid[i], h.blick[1]) - 0.19) / 0.81, 0, 1), lid = 1 - (1 - klemm(lid0, 0, 1)) * (1 - klemm(h.zu, 0, 1)), [x, y] = aufF(l, (o.hut ? 0.06 : -0.03) + h.blick[1] * (o.hut && h.blick[1] < 0 ? 0.05 : 0.15));
      // weit aufgerissen: Aus dem Punkt wird ein weißer Kreis mit kleinem Punkt
      const weit = glatt((0.1 - M.lid[i]) / 0.1) * glatt((0.84 - M.pupille) / 0.14), wach = glatt((0.12 - M.lid[i]) / 0.12), ux = (5.4 + 0.9 * wach + 6.2 * weit) * U * k, uy = (8.2 + 2.4 * wach + 3.2 * weit) * U, oben = y - uy + 2 * uy * lid, unter = y + uy - 2 * uy * M.unterlid[i] * 0.8, E: P2[] = []; for (let q = 0; q < 40; q++) E.push([x + ux * Math.cos(q * 9 * G), y + uy * Math.sin(q * 9 * G)]);
      if (lacht) p.arc(x, y + 3 * U, 8.4 * U * k, 8 * U, 200, 340, 4 * U); else if (unter - oben < 2.4 * U) p.arc(x, y, 8.4 * U * k, 4 * U, 15, 165, 3.8 * U);
      else {
        const auge = () => { if (weit > 0.02) { p.poly(E, "#ffffff", 0); p.poly(E, null, 3 * U); const r = (5.4 - 1.7 * weit) * U; p.ell(x + h.blick[0] * weit * 5 * U * k, y + h.blick[1] * weit * 6 * U, r * k, r * (1.5 - 0.4 * weit), INK, 0); } else p.poly(E, INK, 0); };
        p.clip([[x - 60, lid > 0.03 ? oben : y - 90], [x + 60, lid > 0.03 ? oben : y - 90], [x + 60, M.unterlid[i] > 0.03 ? unter : y + 90], [x - 60, M.unterlid[i] > 0.03 ? unter : y + 90]], auge);
        if (lid > 0.06) p.stroke([[x - (ux + 3.4 * U), oben], [x + (ux + 3.4 * U), oben]], 3.4 * U);
      }
      const by = y - uy - (6 + M.braue[i] * (o.hut ? 0.3 : 0.55)) * U, bw = 11.5 * U * k, n = Math.tan(M.brauenwinkel[i] * G) * bw * s, B: P2[] = []; for (let q = 0; q <= 8; q++) { const t = q / 4 - 1; B.push([x + bw * t, by + n * t - 2.6 * U * (1 - t * t)]); }
      p.stroke(B, 5 * U, mix(haar, INK, o.frisur === "glatze" ? 0.45 : 0.68));
      if (o.brille) { p.arc(x - h.blick[0] * 3 * U, y, 15.5 * U * k, 15.5 * U, 0, 360, 4 * U, mix(o.brille, INK, 0.5)); if (s > 0 || tief(-18 - 12 * prof, dF) >= 0.26) { const m = aufF(0, -0.05), r = s > 0 ? -1 : 1; if (tief(18 + 12 * prof, dF) >= 0.26 || s < 0) p.stroke([[x - h.blick[0] * 3 * U + r * 15.5 * U * k, y], [m[0], m[1] - 2 * U]], 3.4 * U, mix(o.brille, INK, 0.5)); } }
    });
    // Mund: Strich, Loch oder Lachen
    const mo = M.mund, [mx, my] = aufF(h.blick[0] * 4 * (1 - prof) - v * 9 * prof, (o.hut ? 0.58 : 0.54) + h.blick[1] * 0.05), k = Math.max(0.5, Math.cos(dF * G)), b = 12.5 * U * mo.breit * k, sch = Math.tan(mo.schief * G), lip = (t: number): P2 => [mx + b * t, my - mo.bogen * 5.6 * U * (t * t - 0.4) + b * t * sch];
    if (mo.offen > 0.06) { const O: P2[] = [], f = mo.offen * 11.5 * U, froh = glatt(mo.bogen * 1.4); for (let i = 0; i < 40; i++) { const w = i * 9 * G, sn = Math.sin(w); O.push([mx + b * 1.02 * Math.cos(w), my + (sn < 0 ? f * sn * (1 - 0.85 * froh) : f * sn * (1 + 0.5 * froh)) - mo.bogen * 2.4 * U * Math.cos(w) ** 2]); } p.poly(O, "#3a1520", 0); if (f > 6 * U) p.clip(O, () => p.ell(mx, my + f * (1 + 0.5 * froh), b * 0.72, f * 0.62, "#d0606a", 0)); if (froh > 0.5) p.clip(O, () => p.poly([[mx - b, my - f], [mx + b, my - f], [mx + b * 0.9, my + 2.2 * U], [mx - b * 0.9, my + 2.2 * U]], "#ffffff", 0)); p.poly(O, null, 3 * U); }
    else { const L: P2[] = []; for (let i = 0; i <= 16; i++) L.push(lip(i / 8 - 1)); p.stroke(L, 3.8 * U); }
    const bart = o.moustache ?? (o.bart === "schmal" ? haar : undefined); if (bart) { const g = o.moustache ? 1 : 0, y0 = my - (7 + 3.4 * mo.offen) * U; for (const s of [-1, 1]) { const S: P2[] = g ? [[0, -5], [9, -5.5], [17, 0], [18, 5], [8, 3.4], [0, 3]] : [[0.5, -4], [8, -5], [15, -1], [21, -5], [17, 3], [8, 3.4], [0.5, 1]]; p.poly(S.map(([x, y]) => [mx + s * x * U * k, y0 + y * U] as P2), mix(bart, INK, 0.2), 1.8 * U); } }
  };
  if (!um) gesicht(); else if (Math.abs(fort) < 2.1 * A) p.clip(K, gesicht);

  if (o.hut) { // Helm oder Mütze: Haube, Krempe, ein Zeichen
    const f = o.hutfarbe ?? "#26304f", bobby = o.hut === "bobby", y0 = bobby ? -0.46 : -0.42, rand = (y: number, r: number) => { const q: P2[] = []; for (let i = 0; i <= 28; i++) q.push(auf(von + ((bis - von) * i) / 28, y, r)); return q; }, R = rand(y0, 1.08), hoch = bobby ? 1.84 : 1.24, S: P2[] = [];
    const a0 = Math.atan2((R[28][1] - cy) / H.b, (R[28][0] - cx) / H.a), a1 = -Math.PI - Math.atan2((R[0][1] - cy) / H.b, -(R[0][0] - cx) / H.a); for (let i = 0; i <= 40; i++) { const w = a0 + ((a1 - a0) * i) / 40, q = Math.max(0, -Math.sin(w)), c = Math.cos(w); S.push([cx + Math.sign(c) * Math.abs(c) ** (bobby ? 0.7 : 1) * H.a * 1.07 * (bobby ? 1 - 0.12 * q : 1), cy + Math.sin(w) * H.b * (1.08 + (hoch - 1.08) * q ** 1.4)]); }
    const F = [...R, ...S]; p.shadedFill(F, f, mul(f, [0.7, 0.68, 0.82]), lk, H.a * 1.2, 0.45, 0.85, 1.35); p.poly(F, null, ow * 0.85); p.poly([...rand(y0 + 0.07, 1.17), ...rand(y0 - 0.08, 1.13).reverse()], mix(f, "#ffffff", 0.14), 2.8 * U);
    if (bobby && tief(0) > 0.1) { const x = cx + Math.sin(dreh * G) * H.a * 0.72; p.ell(x, cy - H.b * 1.06, 10 * U * Math.max(0.5, tief(0)), 11 * U, "#e6ebf2", 2.4 * U); }
  }
  p.rot = null;
};

/** Gegenstück zu zeichneFigur: gleiche Lagen, gleiche Reihenfolge */
export const zeichneD = (p: Pen, o: Anzug, h: Haltung, lage: string, licht: number, dick: number, j: J, lagen?: ("links" | "rechts")[]) => {
  const ow = 5.4 * U, S = { links: -1, rechts: 1 } as const, [teil, seite] = lage.split("_") as [string, "links" | "rechts" | undefined];
  if (seite) {
    arm(p, o, j[seite], h[seite], S[seite], teil === "finger" ? "finger" : "flaeche");
    if (h[seite].hinten && teil === "arm") { p.g.save(); p.g.globalCompositeOperation = "destination-out"; p.poly(umriss(o, h, j).K, "#000", 0); p.poly(blobPts(...j.kopf, { ...j.H, rot: 0 }), "#000", 0); p.g.restore(); } // abgewandter Arm: Was hinter Rumpf und Kopf liegt, fehlt
    return;
  }
  const da = (["links", "rechts"] as const).filter((s) => lage === "alles" || !lagen?.includes(s)), fern = h.dreh > 0 && h.dreh < 180 ? 1 : 0;
  for (const s of da) if (h[s].hinten) arm(p, o, j[s], h[s], S[s], "ganz");
  for (const i of [fern, 1 - fern] as (0 | 1)[]) bein(p, o, j.beine[i], h.fuesse[i], !!h.rundum);
  const hinten = h.rundum && Math.cos(h.dreh * G) < -0.3 && h.neige > 22; if (hinten) kopf(p, o, h, j, licht, ow, dick);
  rumpf(p, o, h, j, licht, ow, dick); if (!hinten) kopf(p, o, h, j, licht, ow, dick);
  for (const s of da) if (!h[s].hinten) arm(p, o, j[s], h[s], S[s], "ganz");
};
