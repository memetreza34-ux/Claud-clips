// Der räumliche Körper der Probefigur. Er liest dieselbe Haltung wie die Karte (Plan, src/sets/auftritt.ts) und baut daraus Kopf, Rumpf und Glieder im Raum.
// Kein Speicher, kein Zufall: gleiche Haltung, gleiche Geometrie. Maße aus figur.ts und figur_e.ts, damit beide Varianten dieselben Proportionen haben.
import { headBlob, mix, type Pen } from "../../src/videos/pigeon/toon";
import { SU } from "../../src/videos/pigeon/cast";
import { gliedfarbe, TON } from "../../src/lib/figur_e";
import type { Anzug, P2 } from "../../src/lib/figur";
import type { HaltungPlan } from "../../src/lib/spiel";
import type { V3 } from "../../src/lib/room";
import type { Koerper } from "../../src/sets/auftritt";
import { ellipsoid, flaeche, gelenk, leer, roehre, schwung, v, type Teil, type V } from "./netz";
import { STOFF, WEIT, ansatz } from "./gesicht";

const NASE = (h: string) => mix(h, "#ef8f78", 0.34);
const G = Math.PI / 180, U = 2.36, A = 118, W = 236, BEIN = 318, ARM = 142, klemm = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), glatt = (x: number) => { const t = klemm(x, 0, 1); return t * t * (3 - 2 * t); };
/** Was eine flache Zeichnung nicht sagt und der Plan nur für den räumlichen Körper ergänzt. Richtungen: [zur Seite, nach oben, nach vorn] im Körper */
export type HandDrei = { /** wohin der Ellbogen zeigt */ pol?: V3; finger?: V3; /** Handpunkt im Körpermaß, wo die Karte nur die Bildseite kennt */ zu?: P2; weit?: number; /** Daumenseite */ daumen?: V3 };
/** Bauteil mit eigener Farbe, nur für die Kaffeefigur im Raum */
export type Extra = { t: Teil; farbe: string; ton: "haut" | "stoff" | "glied"; kontur: number };
export type Drei = { /** Ärmel, helle Hände, Hose, Schuhe, Mantel und Nase der Kaffeefigur statt schwarzer Glieder */ kaffee?: boolean; /** Brust gegen Hüfte gedreht, Grad */ brust?: number; links?: HandDrei; rechts?: HandDrei };
export type Koerper3D = { kopf: Teil; haar: Teil; /** helle Bögen auf den Locken, wie in der Zeichnung */ locken: Teil; /** Strich am Haaransatz: die Hülle allein franst dort aus */ ansatz: Teil; rumpf: Teil; glieder: Teil; hut: Teil | null; hutband: Teil | null; stern: Teil | null; kopfmass: { a: number; b: number }; knie: [V, V]; extra: Extra[];
  /** für Prüfung und Gesicht */ mitte: V; kopfAchsen: { r: V; o: V; n: V }; haende: { links: V; rechts: V }; zug: { links: number; rechts: number; beine: [number, number] }; sohlen: [V, V]; u: number };

export const baue = (K: Koerper, plan: HaltungPlan, o: Anzug, ort: (z: V3 | string) => V3, d3: Drei = {}): Koerper3D => {
  const u = SU * K.k, h = K.roh, r = v(...K.A.r), n = v(...K.A.n), up = v(0, 1, 0), pos = v(...K.pos), st = o.statur ?? {}, uni = o.schnitt === "uniform";
  const H0 = headBlob(11, A, 1e-6), H = { a: A * (st.kopf?.[0] ?? 1), b: H0.b * (st.kopf?.[1] ?? 1), c: A * 0.95 * (st.kopf?.[0] ?? 1) }, rumpf = 1.04 * 2 * H0.b * (st.rumpf ?? 1);
  const imK = (x: number, y: number, z = 0) => pos.clone().addScaledVector(r, x * u).addScaledVector(up, y * u).addScaledVector(n, z * u), achse = ([x, y, z]: V3) => v().addScaledVector(r, x).addScaledVector(up, y).addScaledVector(n, z).normalize();
  const ng = h.neige, hueft = imK(h.becken[0], BEIN - 12 - h.becken[1], h.schub - ng * 1.5);

  const kaffee = !!d3.kaffee, extra: Extra[] = [], dazu = (farbe: string, ton: Extra["ton"], kontur: number) => { const t = leer(); extra.push({ t, farbe, ton, kontur }); return t; }, mantel = o.mantel ?? o.jacket ?? "#a63f4c", saumf = o.aufschlag ?? "#e8c9a0";

  // ---- Rückenlinie im Raum: unten steiler, oben stärker geneigt. Jeder Abschnitt hat eigene Achsen, der Rumpf biegt sich also wirklich
  const richt = (t: number) => { const a = (ng * (1 + 0.95 * (2 * t - 1))) * G, b = (h.beuge + h.rund * (2 * t - 1)) * G, d = v().addScaledVector(n, Math.sin(a)).addScaledVector(up, Math.cos(a) * Math.cos(b)).addScaledVector(r, Math.cos(a) * Math.sin(b)); const R0 = r.clone().addScaledVector(up, -Math.tan(b) * 0.999), tw = (d3.brust ?? 0) * t * G; R0.sub(d.clone().multiplyScalar(R0.dot(d))).normalize(); const F0 = R0.clone().cross(d); const R = R0.clone().multiplyScalar(Math.cos(tw)).addScaledVector(F0, -Math.sin(tw)); return { d, R, F: R.clone().cross(d) }; };
  const N = 40, linie: V[] = [hueft.clone()]; for (let i = 0; i < N; i++) linie.push(linie[i].clone().addScaledVector(richt((i + 0.5) / N).d, (rumpf * u) / N));
  const ruecken = (t: number) => { if (t <= 0) return hueft.clone().addScaledVector(richt(0).d, t * rumpf * u); const x = Math.min(0.9999, t) * N, i = Math.floor(x); return linie[i].clone().lerp(linie[i + 1], x - i); };

  // ---- Rumpf: weiche Bohne, unten rund
  const B = 0.395 * W * (st.breit ?? 1), bauchig = st.bauch ?? 0, unten = 0.1, rund = 0.3, TIEF = 0.84;
  const form = (t: number) => (1 + 0.55 * bauchig * Math.exp(-(((t - 0.32) / 0.28) ** 2))) * (uni ? 0.98 - 0.16 * t + 0.05 * Math.exp(-(((t - 0.36) / 0.3) ** 2)) : 0.9 - 0.16 * t + 0.14 * Math.exp(-(((t - 0.34) / 0.3) ** 2)));
  const halb = (t: number) => { const k = (x: number) => Math.max(0, 1 - Math.min(1, x) ** 2.2) ** (1 / 2.2); return B * form(t) * (t < rund ? k((rund - t) / rund) : t > 0.62 ? Math.max(0, 1 - ((t - 0.62) / 0.38) ** 2.4) ** (1 / 1.9) : 1); };
  const haut = (l: number, t: number, mal = 1): V => {
    const q = t * (1 + unten) - unten, c = ruecken(q), { R, F } = richt(klemm(q, 0, 1)), b = halb(t) * mal, falte = Math.max(0, ng / 60) * Math.exp(-(((t - 0.36) / 0.16) ** 2)) * Math.max(0, Math.cos(l)), vorn = Math.sin(Math.PI * klemm(t * 1.15, 0, 1)) * 5 * U * (1 + 1.1 * falte);
    return c.addScaledVector(R, Math.sin(l) * b * u).addScaledVector(F, (Math.cos(l) * b * TIEF * (1 + 0.1 * falte) + vorn * (b > 0 ? Math.min(1, b / (B * 0.5)) : 0)) * u);
  };
  const R_ = leer(); flaeche(56, 48, (x, y) => { const l = (x - 0.5) * 2 * Math.PI, t = (1 - Math.cos(y * Math.PI)) / 2; return { p: haut(l, t), uv: [x, t], ao: 1 - 0.2 * glatt((t - 0.74) / 0.16) - 0.1 * glatt((0.14 - t) / 0.14) }; }, R_);

  // ---- Kopf: runde, leicht abgeflachte Form mit schmalerem Kinn. Das Gesicht liegt als Zeichnung darauf
  const oben = richt(1), Th = ng * 1.95 * G, Ph = (h.beuge + h.rund) * G, hals = ruecken(0.99), kd = (h.kopf.dreh) * G, ni = h.kopf.nick * 0.62 * G, ne = h.kopf.neig * G;
  const mitte = hals.clone().addScaledVector(n, (Math.sin(0.6 * Th) * 0.85 * H.b + 0.5 * ng * 0.4) * u).addScaledVector(r, (h.kopf.vor + Math.sin(0.6 * Ph) * 0.85 * H.b) * u).addScaledVector(up, (0.86 * H.b * Math.cos(0.45 * Th) * Math.cos(0.45 * Ph) + h.kopf.hoch) * u);
  let kn = n.clone().multiplyScalar(Math.cos(kd)).addScaledVector(r, Math.sin(kd)), kr = r.clone().multiplyScalar(Math.cos(kd)).addScaledVector(n, -Math.sin(kd)), ko = up.clone();
  { const a = kn.clone().multiplyScalar(Math.cos(ni)).addScaledVector(ko, -Math.sin(ni)), b = ko.clone().multiplyScalar(Math.cos(ni)).addScaledVector(kn, Math.sin(ni)); kn = a; ko = b; const c = ko.clone().multiplyScalar(Math.cos(ne)).addScaledVector(kr, Math.sin(ne)), e = kr.clone().multiplyScalar(Math.cos(ne)).addScaledVector(ko, -Math.sin(ne)); ko = c; kr = e; }
  const amKopf = (x: number, y: number, z: number) => mitte.clone().addScaledVector(kr, x * u).addScaledVector(ko, -y * u).addScaledVector(kn, z * u);
  /** Radius auf Höhe Y (-1 Scheitel, 1 Kinn) */ const quer = (Y: number) => { const e = Y < 0 ? H0.nTop + 0.15 : H0.nBot; return Math.max(0, 1 - Math.abs(klemm(Y, -1, 1)) ** e) ** (1 / e) * (1 + H0.egg * Y); };
  const aufKopf = (l: number, Y: number, mal = 1): [number, number, number] => { const q = quer(Y) * mal; return [H.a * q * Math.sin(l), H.b * Y * mal, H.c * q * Math.cos(l)]; };
  const kopf = leer(); flaeche(64, 44, (x, y) => { const l = (x - 0.5) * 2 * Math.PI, Y = -Math.cos(y * Math.PI), q = quer(Y), s = Math.sin(l), g = Math.cos(l) >= 0 ? s : Math.sign(s || 1) * (2 - Math.abs(s)); return { p: amKopf(...aufKopf(l, Y)), uv: [0.5 + klemm((q * g) / (2 * WEIT), -0.5, 0.5), 0.5 - Y / (2 * WEIT)], ao: 1 - 0.1 * glatt((Y - 0.72) / 0.28) }; }, kopf);

  // ---- Haare: Schale um den Kopf, bei Locken aus Kugeln verschmolzen. Der Rand legt sich an den Kopf, darunter bleibt kein Spalt
  const locken = o.haar === "locken" && !o.hut, kugeln: { c: V3; r: number }[] = [];
  if (locken) for (const [Y, n0, v0] of [[-0.97, 1, 0], [-0.84, 7, 0.2], [-0.56, 11, 0.5], [-0.2, 12, 0], [0.16, 12, 0.5], [0.42, 12, 0.1]] as V3[]) for (let i = 0; i < n0; i++) { const l = ((i + v0) / n0) * 2 * Math.PI - Math.PI, g = l / G, rand = ansatz(o, g); if (Y > rand - 0.1) continue; const z = Math.sin(i * 7.3 + Y * 19), p = aufKopf(l + 0.06 * z, Y, 1.0); kugeln.push({ c: p, r: (27 + 3.5 * z) * (Y < -0.9 ? 1.15 : 1) }); }
  const haar = leer(), rundum = (l: number, Y: number): number => {
    const basis = kaffee && !o.hut ? 1.05 + 0.05 * glatt((-Y - 0.35) / 0.4) * (0.55 + 0.45 * Math.abs(Math.sin(l * 4.5 + 0.4))) : o.hut ? 1.035 : 1.05 + 0.045 * Math.max(0, -Y); if (!locken) return basis; const p = aufKopf(l, Y), L = Math.hypot(...p), e = p.map((x) => x / L); let weit = basis * L, zweit = 0;
    for (const k of kugeln) { const q = e[0] * k.c[0] + e[1] * k.c[1] + e[2] * k.c[2], D = q * q - (k.c[0] ** 2 + k.c[1] ** 2 + k.c[2] ** 2 - k.r ** 2); if (D > 0) { const t = q + Math.sqrt(D); if (t > weit) { zweit = weit; weit = t; } else zweit = Math.max(zweit, t); } }
    const d = weit - zweit, w = 5; return (weit + (d < w ? ((w - d) ** 2) / (4 * w) : 0)) / L; };
  if (o.frisur !== "glatze") flaeche(locken ? 150 : 90, locken ? 62 : 40, (x, y) => { const l = (x - 0.5) * 2 * Math.PI, e = ansatz(o, l / G), s = y < 0.9 ? y / 0.9 : 1, Y = -1 + (e + 1) * (1 - Math.cos((s * Math.PI) / 2 * 0.999)) ** 0.9, rand = y > 0.9 ? 1 - ((y - 0.9) / 0.1) ** 2 : 1, dick = rundum(l, Y); return { p: amKopf(...aufKopf(l, Y + (y > 0.9 ? 0.05 * (1 - rand) : 0), 0.97 + (dick - 0.97) * (y > 0.9 ? rand : 1))), uv: [x, s], ao: 0.86 + 0.14 * glatt((dick - 1.03) / 0.16) }; }, haar);

  const rand_ = leer(); if (o.frisur !== "glatze") { const L: V[] = []; for (let i = 0; i <= 180; i++) { const l = ((i * 2 - 180) * G), e = ansatz(o, l / G); L.push(amKopf(...aufKopf(l, e + 0.012, 1 + (rundum(l, e) - 1) * 0.55))); } roehre(L, 1.15 * U * u, rand_, 8); }
  const bogen = leer(); kugeln.forEach((k, i) => { if (i % 2 || !locken) return; const c = v(...k.c), e = c.clone().normalize(), a = v(0, -1, 0).addScaledVector(e, e.y).normalize(), b = e.clone().cross(a), w0 = (i * 2.4) % 1.2 - 0.6, L: V[] = []; for (let j = 0; j <= 10; j++) { const w = w0 - 1.5 + j * 0.3, q = c.clone().addScaledVector(a, Math.cos(w) * k.r * 0.5).addScaledVector(b, Math.sin(w) * k.r * 0.5).addScaledVector(e, k.r * 0.86), l = Math.atan2(q.x, q.z), Y = klemm(q.y / H.b / 1.06, -0.995, 0.9), m = Math.max(q.length(), Math.hypot(...aufKopf(l, Y)) * rundum(l, Y) * 0.99); L.push(amKopf(...(q.setLength(m).toArray() as V3))); } roehre(L, 0.85 * U * u, bogen, 6); });

  // ---- Helm wie in figur_e.ts: Kuppel, Krempe, Band, Stern. Die Krempe steht rundum vor und wirft deshalb selbst Schatten
  let hut: Teil | null = null, hutband: Teil | null = null, stern: Teil | null = null;
  if (o.hut) {
    hut = leer(); hutband = leer(); stern = leer(); const ring = (l: number, y: number, m: number): V => amKopf(H.a * quer(-0.42) * m * Math.sin(l), H.b * y, H.c * quer(-0.42) * m * Math.cos(l) * (Math.cos(l) > 0 ? 1 + 0.05 * Math.cos(l) ** 2 : 1));
    flaeche(56, 30, (x, y) => { const l = x * 2 * Math.PI, w = (y * Math.PI) / 2, m = Math.cos(w) ** 1.02 * 1.1, yy = -0.42 - 1.37 * Math.sin(w); return { p: y > 0.999 ? ring(0, yy, 0) : ring(l, yy, m), ao: 1 }; }, hut);
    { const Q: [number, number][] = [[1.02, -0.42], [1.12, -0.47], [1.2, -0.4], [1.245, -0.33], [1.23, -0.29], [1.16, -0.32], [1.02, -0.37]]; flaeche(56, Q.length - 1, (x, y) => { const q = Q[Math.round(y * (Q.length - 1))]; return { p: ring(x * 2 * Math.PI, q[1], q[0]) }; }, hut); }
    ellipsoid(amKopf(0, -H.b * 1.82, 0), kr.clone().multiplyScalar(6 * U * u), ko.clone().multiplyScalar(5 * U * u), kn.clone().multiplyScalar(6 * U * u), stern);
    { const Q: [number, number][] = [[1.1, -0.47], [1.135, -0.49], [1.13, -0.6], [1.08, -0.62]]; flaeche(56, 3, (x, y) => { const q = Q[Math.round(y * 3)]; return { p: ring(x * 2 * Math.PI, q[1], q[0]) }; }, hutband); }
    const yS = -1.02, m0 = ring(0, yS, Math.cos(Math.asin((-yS - 0.42) / 1.37)) ** 1.02 * 1.1), vornS = kn.clone().addScaledVector(ko, 0.28).normalize(), obenS = ko.clone().addScaledVector(vornS, -ko.dot(vornS)).normalize(); flaeche(16, 3, (x, y) => { const w = x * 2 * Math.PI, i = Math.round(x * 16), rr = (i % 2 ? 8.5 : 13.5) * U * u * [0, 1, 1, 0][Math.round(y * 3)], t = [3.4, 2.2, -1, -1][Math.round(y * 3)] * U * u; return { p: m0.clone().addScaledVector(vornS, t).addScaledVector(obenS, Math.cos(w) * rr).addScaledVector(kr, Math.sin(w) * rr) }; }, stern);
  }

  // ---- Arme: ein Schwung ohne Knick. Schulter geht beim Greifen mit, der Ellbogen hat eine Richtung im Raum
  const glieder = leer(), ra = 5.3 * U * 0.5 * u, rb = 5.6 * U * 0.5 * u, haende = {} as Koerper3D["haende"], zug = { links: 0, rechts: 0, beine: [0, 0] as [number, number] };
  for (const q of ["links", "rechts"] as const) {
    const s = q === "links" ? -1 : 1, P = { ...plan[q] }, D = d3[q] ?? {}, z = h[q], X = P.an !== undefined ? v(...ort(P.an)) : imK((D.zu ?? z.zu)[0] - 300, 975 - (D.zu ?? z.zu)[1], D.weit ?? z.weit ?? 0);
    const gr0 = kaffee ? 1.3 : 1, S = haut(s * 84 * G, 0.77, 0.84).addScaledVector(up, h.schulter * u), w0 = (z.finger ?? 90) * G, f = D.finger ? achse(D.finger) : v().addScaledVector(r, Math.cos(w0)).addScaledVector(up, -Math.sin(w0)).normalize(), griff = z.griff ?? "locker";
    const y = (D.daumen ? achse(D.daumen) : up.clone().multiplyScalar(Math.abs(f.y) > 0.8 ? 0 : 1).addScaledVector(n, Math.abs(f.y) > 0.8 ? 1 : 0)); y.sub(f.clone().multiplyScalar(y.dot(f))).normalize(); const t = f.clone().cross(y), at = (a: number, b: number, c: number) => X.clone().addScaledVector(f, a * gr0 * U * u).addScaledVector(y, b * gr0 * U * u).addScaledVector(t, c * gr0 * U * u);
    const fest = griff === "henkel" || griff === "spitz", ende = fest ? at(-8, 0, 0) : X.clone(), weg = ende.clone().sub(S), L = weg.length(), mehr = Math.max(0, L - 0.84 * 2 * ARM * u); S.addScaledVector(weg.normalize(), Math.min(20 * u, mehr * 0.55));
    const { g, zug: zg } = gelenk(S, ende, ARM * u, ARM * u, D.pol ? achse(D.pol) : achse([s * 0.7, -1, -0.5])), m = S.clone().lerp(ende, 0.5), ab = g.distanceTo(m) || 1, e = m.clone().lerp(g, Math.min(1.25, (0.5 * S.distanceTo(ende) + 12 * U * u) / ab)); zug[q] = zg; haende[q] = X.clone();
    const H_ = kaffee ? dazu(o.skin!, "haut", 0.62) : glieder, gr = kaffee ? 1.3 : 1;
    if (!kaffee) roehre(schwung(S, e, ende), ra, glieder); else { const L = schwung(S, e, ende, 24), k = L.length - 1, hand = fest ? 2 : 4; roehre(L.slice(0, k - hand + 1), (t) => (7.4 - 0.9 * t) * U * u, dazu(mantel, "stoff", 0.8), 16); roehre(L.slice(k - hand - 2, k - hand + 1), 7.5 * U * u, dazu(saumf, "stoff", 0.6), 16); roehre(L.slice(k - hand), 3.6 * U * u, H_); }
    const finger = (l: V3[], d: number) => roehre(schwung(at(...l[0]), at(...l[1]), at(...l[2]), 8), d * 0.5 * gr * U * u, H_, 8), balle = (c: V3, a: number, b: number, d: number) => ellipsoid(at(...c), f.clone().multiplyScalar(a * gr * U * u), y.clone().multiplyScalar(b * gr * U * u), t.clone().multiplyScalar(d * gr * U * u), H_);
    if (griff === "henkel") { balle([-7.5, 0, 0.5], 5.6, 7, 4.4); for (const b of [-4.6, 0, 4.6]) finger([[-6, b, 3], [0, b, 6.4], [5.4, b, 1.4]], 3.9); finger([[-7, 5, -1], [-3, 8.8, -3.2], [2.4, 7.2, -2]], 3.9); }
    else if (griff === "spitz") { balle([-13, 1, 0], 6, 5.4, 4.6); finger([[-10, 2, 1], [-5, 6.4, 1.4], [1, 2.2, 0.6]], 3.9); finger([[-11, -3, 0], [-4, -4.6, 1], [1.5, -1.8, 0]], 3.7); finger([[-12, -4, -2], [-7, -9, -2], [-4, -8, -1]], 3.6); }
    else if (griff === "flach") { balle([0, 0, 0], 6.2, 5.6, 3.2); for (const b of [-4, 0, 4]) finger([[3, b * 0.8, 0], [8, b, 0.4], [11.5, b * 1.1, 0]], 3.5); finger([[-2, 4, 0], [1, 8.5, 0], [4, 9.5, 0]], 3.5); }
    else if (griff === "offen") { balle([0, 0, 0], 5.4, 5.2, 3.8); for (const w of [-34, 0, 32]) finger([[2, 0, 0], [7 * Math.cos(w * G), 7 * Math.sin(w * G), 1], [13 * Math.cos(w * G), 13 * Math.sin(w * G), 0]], 3.4); finger([[0, 3, 0], [2, 8, 0.6], [5, 11.5, 0]], 3.4); }
    else if (griff === "zeig") { balle([0, 0, 0], 5.4, 5.2, 4.4); finger([[2, 1, 0], [10, 1.6, 0], [17, 2, 0]], 3.6); finger([[0, 4, 0], [3, 8, 0], [5, 8, 0]], 3.4); }
    else { balle([1, 0, 0], 6, 5, 4.2); for (const b of [-2.8, 0.8]) finger([[3, b, 0.6], [9, b, 1.4], [9, b * 0.8, -2.4]], 3.8); finger([[-1, 3.4, 0], [3, 7, 0.4], [7, 5, 0]], 3.5); }
  }

  // ---- Beine und Füße: Knie nach vorn zur Fußspitze hin, Sohle auf dem Boden
  const sohlen: [V, V] = [v(), v()], knie: [V, V] = [v(), v()];
  K.fuesse.forEach((F, i) => {
    const s = i ? 1 : -1, gr = (F.grad ?? 0) * G, zu = v(Math.sin(gr), 0, Math.cos(gr)), w = F.ferse * G, boden = v(...F.bei).addScaledVector(up, F.hoch), b = 14 * U, R0 = richt(0), knapp = 3.4 * U;
    const spitze = boden.clone().addScaledVector(zu, b * u), vom = (x: number, y: number) => spitze.clone().addScaledVector(zu, (Math.cos(w) * x - Math.sin(w) * -y) * u).addScaledVector(up, (-Math.sin(w) * x + Math.cos(w) * y) * u), kn = vom(-b, 17), a = hueft.clone().addScaledVector(R0.R, s * 27 * u).addScaledVector(up, 4 * u);
    const d = a.distanceTo(kn) / u, l0 = Math.min(BEIN / 2 + 1, (d + 2 + Math.max(0, BEIN - d - 30)) / 2), pol = zu.clone().multiplyScalar(0.8).addScaledVector(n, 0.5).addScaledVector(r, s * 0.14), { g } = gelenk(a, kn, l0 * u, l0 * u, pol), m = a.clone().lerp(kn, 0.5), knick = glatt((BEIN - 40 - d) / 60); zug.beine[i] = d / BEIN; knie[i] = g;
    const schenkel = schwung(a, m.clone().lerp(g, 1.1 + 0.75 * knick), vom(-b, knapp + 2));
    if (kaffee) { roehre(schenkel, (t) => (6.3 - 0.6 * t) * U * u, dazu(o.pants, "stoff", 0.75), 14); ellipsoid(vom(-b * 0.42, 5.2 * U), vom(1, 5.2 * U).sub(vom(0, 5.2 * U)).multiplyScalar(11.5 * U), v().crossVectors(zu, up).normalize().multiplyScalar(6.2 * U * u), vom(0, 1).sub(vom(0, 0)).multiplyScalar(5 * U), dazu(o.boots, "stoff", 0.75)); }
    else roehre(schenkel, rb, glieder);
    if (!kaffee) roehre([vom(-b - 3.5 * U, knapp), vom(-b * 0.5, knapp), vom(0.5 * U, knapp)], (t) => (3.3 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.1))) * U * u, glieder); sohlen[i] = boden;
  });
  if (kaffee) {
    // Mantelschoß: hängt vom Gürtel senkrecht, auch wenn der Rücken sich neigt. Vorn ein Strich als Öffnung
    const c0 = ruecken(0.2), q0 = richt(0.2), mf = sohlen[0].clone().add(sohlen[1]).multiplyScalar(0.5), weit = Math.abs(sohlen[1].clone().sub(sohlen[0]).dot(r)) / u, tief2 = Math.abs(sohlen[1].clone().sub(sohlen[0]).dot(n)) / u, y1 = hueft.y - 0.5 * rumpf * u, b0 = halb(0.27) * 1.02, unten2 = c0.clone().lerp(mf, 0.3); unten2.y = y1;
    const R1 = r.clone(), F1 = n.clone(), schoss = (l: number, t: number, mal = 1) => { const k = glatt(t * 1.4), R = q0.R.clone().lerp(R1, k).normalize(), F = q0.F.clone().lerp(F1, k).normalize(), b = (b0 + (b0 * 0.12 + weit * 0.1) * t ** 0.8) * mal, d = (b0 * TIEF + (b0 * 0.1 + tief2 * 0.18) * t ** 0.8) * mal * (1 + 0.1 * (1 - t)); return c0.clone().lerp(unten2, t).addScaledVector(R, Math.sin(l) * b * u).addScaledVector(F, (Math.cos(l) * d + 5 * (1 - t)) * u).addScaledVector(up, 2.2 * u * Math.sin(l * 5) * t); };
    flaeche(48, 20, (x, y) => { const l = (x - 0.5) * 2 * Math.PI; return y > 0.9 ? { p: schoss(l, 1, (1 - y) / 0.1) } : { p: schoss(l, y / 0.9), ao: 0.86 + 0.14 * glatt(y * 4) }; }, dazu(mantel, "stoff", 1));
    roehre(Array.from({ length: 12 }, (_, i) => schoss(0.12, i / 11, 1.015)), 0.8 * U * u, dazu("#241726", "glied", 0), 6);
    const ring = (l: number, m = 1.05) => haut(l, 0.29, m); flaeche(48, 8, (x, y) => { const l = x * 2 * Math.PI, w = y * 2 * Math.PI, p = ring(l), a = p.clone().sub(ruecken(0.2)).normalize(); return { p: p.addScaledVector(a, Math.cos(w) * 1.3 * U * u).addScaledVector(q0.d, Math.sin(w) * 3.1 * U * u) }; }, dazu(saumf, "stoff", 0.55));
    const kno = ring(0.12, 1.1), sch = dazu(saumf, "stoff", 0.5); ellipsoid(kno, q0.R.clone().multiplyScalar(4.6 * U * u), q0.d.clone().multiplyScalar(4 * U * u), q0.F.clone().multiplyScalar(3 * U * u), sch); for (const [dx, dy] of [[-6, 20], [6, 25]]) roehre(schwung(kno, kno.clone().addScaledVector(r, dx * 0.5 * U * u).addScaledVector(up, -dy * 0.5 * U * u).addScaledVector(n, 2 * U * u), kno.clone().addScaledVector(r, dx * U * u).addScaledVector(up, -dy * U * u).addScaledVector(n, 1.5 * U * u), 8), 2.1 * U * u, sch, 8);
    // Nase und Ohren: unser eigenes Merkmal und der klarste Zeiger der Blickrichtung
    const mal3 = (x: V, k: number) => x.clone().multiplyScalar(k * U * u); ellipsoid(amKopf(...aufKopf(0, 0.17, 1.02)), mal3(kr, 6.6), mal3(ko, 5.6), mal3(kn, 6.2), dazu(NASE(o.skin!), "haut", 0.55)); if (!o.hut) for (const s of [-1, 1]) ellipsoid(amKopf(...aufKopf(s * 97 * G, 0.1, 1.01)), mal3(kr, 4.4), mal3(ko, 9), mal3(kn, 6.4), dazu(o.skin!, "haut", 0.6));
  }
  return { extra, knie, kopf, haar, locken: bogen, ansatz: rand_, rumpf: R_, glieder, hut, hutband, stern, kopfmass: { a: H.a, b: H.b }, mitte, kopfAchsen: { r: kr, o: ko, n: kn }, haende, zug, sohlen, u };
};
/** Blick zu einem Raumpunkt als Ausschlag der Pupille, -1 bis 1 */
export const blickVon = (B: Koerper3D, X: V3): P2 => { const d = v(...X).sub(B.mitte), x = d.dot(B.kopfAchsen.r), y = -d.dot(B.kopfAchsen.o), z = Math.max(0.05, d.dot(B.kopfAchsen.n)); return [klemm(Math.atan2(x, z) / (36 * G), -1, 1), klemm(Math.atan2(y, z) / (34 * G), -1, 1)]; };
export const gliedTon = (o: Anzug) => gliedfarbe(o.mantel ?? o.jacket ?? "#7a6a88", TON);
export type Zeichner = (b: number, h: number, mal: (p: Pen) => void, schluessel: string) => import("three").Texture;
export { STOFF };
