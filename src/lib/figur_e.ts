// Variante E: Strichfiguren mit weichem Körper (docs/FIGUREN.md 14). Aus studien/variante_e.mjs übernommen. Nur die Zeichnung ist neu: Gelenke, Reichweite,
// Griffe und Lagen kommen aus figur.ts, deshalb laufen Gang, Kontakte, Reaktionen und Prüfungen unverändert weiter.
// Formensprache: heller, fast flacher Kopf · weißes Auge mit schwerem Lid · Rumpf ist eine Bohne, die sich mit der Haltung biegt · Arme und Beine sind
// EIN Strich ohne Ellbogen in einem dunklen Ton der eigenen Kleidung (kein Schwarz: vor dunklem Grund bleibt er sichtbar) · kleine runde Hand im Ton des Arms.
import { INK, blobPts, mix, mul, type Pen } from "../videos/pigeon/toon";
import { gelenke, type Anzug, type Hand, type Haltung, type Miene, type P2 } from "./figur";

const G = Math.PI / 180, A = 118, W = 236, U = 2.36, klemm = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), glatt = (x: number) => { const t = klemm(x, 0, 1); return t * t * (3 - 2 * t); };
const weg = (a: P2, w: number, l: number): P2 => [a[0] + Math.cos(w) * l, a[1] + Math.sin(w) * l], mitte = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
type J = ReturnType<typeof gelenke>; type Seite = "links" | "rechts";
/** Gesicht in Ruhe, auf jede Miene addiert: So schaut der eine immer wach und der andere immer prüfend */
export type Zug = { lid?: P2; braue?: P2; winkel?: P2; pupille?: number; schief?: number; /** schwitzt, wenn er sich sorgt */ tropfen?: boolean };
export const CREME_E = "#fcf3e4"; const CREME = CREME_E, LILA: [number, number, number] = [0.94, 0.91, 0.95];
const mitZug = (m: Miene, z?: Zug): Miene => { if (!z) return m; const plus = (a: P2, b: P2 = [0, 0]): P2 => [a[0] + b[0], a[1] + b[1]], l = plus(m.lid, z.lid); return { ...m, lid: [klemm(l[0], 0, Math.max(0.52, m.lid[0])), klemm(l[1], 0, Math.max(0.52, m.lid[1]))], braue: plus(m.braue, z.braue), brauenwinkel: plus(m.brauenwinkel, z.winkel), pupille: m.pupille * (z.pupille ?? 1), mund: { ...m.mund, schief: m.mund.schief + (z.schief ?? 0) } }; };
/** Anteil des Stofftons im Strich. Klein halten: Das Figurenlicht hebt dunkle Töne im Film fast auf das Doppelte (0.38 wurde graubraun, gemessen an Bild 92) */
export const TON = { arm: 0.18, bein: 0.22 };
/** Strichfarbe: dunkel, aber im Ton der Kleidung */
export const gliedfarbe = (stoff: string, k: number) => mix(INK, mix("#6b5a80", stoff, 0.5), k);
/** Aus einem Anzug wird eine Figur E. Dunkle Haut bleibt dunkel, alle anderen Köpfe werden cremeweiß */
export const alsE = (a: Anzug): Anzug => {
  if (a.stil === "E") return a; const n = parseInt((a.skin ?? CREME).slice(1), 16), hell = (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255, s = a.statur ?? {};
  return { ...a, stil: "E", skin: hell > 0.62 ? CREME : mix(a.skin!, CREME, 0.1), statur: { ...s, kopf: [1 + ((s.kopf?.[0] ?? 1) - 1) * 0.6, 1 + ((s.kopf?.[1] ?? 1) - 1) * 0.6] } };
};

export const zeichneE = (p: Pen, o: Anzug, h: Haltung, lage: string, licht: number, dick: number, j: J, lagen?: Seite[]) => {
  const S = { links: -1, rechts: 1 } as const, ow = 5 * U, ls = Math.cos(licht) > 0.02 ? 1 : -1;
  const mantel = !!o.mantel, hemd = o.hemd ?? "#f4eedf", tie = o.tie ?? "#7d2f3c", auf0 = o.aufschlag ?? "#8f6236", uni = o.schnitt === "uniform", pulli = o.schnitt && !mantel && !uni, stoff = o.mantel ?? o.jacket ?? "#7a6a88", ARM = gliedfarbe(stoff, TON.arm), BEIN = gliedfarbe(o.pants ?? stoff, TON.bein), FERN = mix(BEIN, INK, 0.45), falte = mix(stoff, INK, 0.55), a = Math.abs(h.dreh), v = Math.sign(h.dreh) || 1, sd = Math.sin(h.dreh * G), um = a > 90;

  // ---- Rumpf: eine weiche Bohne, die sich mit der Haltung biegt. Oben schmaler und unter dem Kopf versteckt, unten rund ----
  const B = 0.395 * W * (o.statur?.breit ?? 1) * (1 - 0.17 * Math.abs(sd)), unten = (mantel ? 0.44 : 0.1) * (1 - klemm(h.sitz, 0, 1) * 0.85), rund = mantel ? 0.07 : 0.3;
  const bauchig = o.statur?.bauch ?? 0, form = (t: number) => (1 + 0.55 * bauchig * Math.exp(-(((t - 0.32) / 0.28) ** 2))) * (mantel ? 1.13 - 0.44 * t ** 0.85 - 0.05 * Math.exp(-(((t - 0.45) / 0.12) ** 2)) : uni ? 0.98 - 0.16 * t : pulli ? 0.9 - 0.16 * t + 0.14 * Math.exp(-(((t - 0.34) / 0.3) ** 2)) : 0.74 - 0.06 * t + 0.34 * Math.exp(-(((t - 0.36) / 0.3) ** 2)));
  const T = (s: number, t0: number): P2 => { const t = klemm(t0, 0, 1), r = t * (1 + unten) - unten, c = j.ruecken(r), n = j.normal(Math.max(0, r)), k = (x: number) => Math.max(0, 1 - x ** 2.2) ** (1 / 2.2), e = t < rund ? k((rund - t) / rund) : t > 0.78 ? k((t - 0.78) / 0.225) : 1, b = form(t) * B * e * s, bauch = Math.sin(Math.PI * klemm(t * 1.15, 0, 1)) * 5 * U * sd, q = r < 0 ? -r / Math.max(0.01, unten) : 0; return [c[0] + n[0] * (b + bauch), c[1] + n[1] * (b + bauch) * (1 - 0.6 * glatt(q)) + (mantel && q ? 4 * Math.sin(s * 5 + 1) * q * (1 - Math.abs(s) * 0.4) : 0)]; };
  const K: P2[] = [];
  if (mantel) { for (let i = 0; i <= 34; i++) K.push(T(1, 1 - (0.95 * i) / 34)); for (let i = 0; i <= 16; i++) { const s = 1 - i / 8, c = T(s, 0.07), d = (1 - s ** 4) * 9 + 3 * Math.sin(s * 7); K.push([c[0], c[1] + d + 5]); } for (let i = 0; i <= 34; i++) K.push(T(-1, 0.05 + (0.95 * i) / 34)); }
  else { for (let i = 0; i <= 60; i++) K.push(T(1, (1 + Math.cos((i * Math.PI) / 60)) / 2)); for (let i = 1; i < 60; i++) K.push(T(-1, (1 - Math.cos((i * Math.PI) / 60)) / 2)); }

  // ---- Glieder: ein Strich gleicher Stärke, ein einziger Schwung, kein Ellbogen ----
  const zug = (q0: P2, q1: P2, q2: P2, w: number, c: string) => { const l: P2[] = []; for (let i = 0; i <= 22; i++) { const t = i / 22, s = 1 - t; l.push([s * s * q0[0] + 2 * s * t * q1[0] + t * t * q2[0], s * s * q0[1] + 2 * s * t * q1[1] + t * t * q2[1]]); } p.stroke(l, w, c); };
  const hand = (z: Hand, w0: number, s: number, teil: string, farbe: string) => {
    const g = z.griff ?? "locker", w = (z.finger ?? w0 / G) * G, d = -s * (Math.cos(w) * s >= 0 ? 1 : -1) || 1, at = (x: number, y: number): P2 => [z.zu[0] + (Math.cos(w) * x - Math.sin(w) * y * d) * U, z.zu[1] + (Math.sin(w) * x + Math.cos(w) * y * d) * U], vorn = teil !== "flaeche", hinten = teil !== "finger";
    if (g === "henkel") { if (hinten) p.dot(...at(-5, 0), 7 * U, farbe); if (vorn) for (const y of [-5.4, 0, 5.4]) { p.stroke([at(-6, y), at(3, y)], 5.9 * U, mix(farbe, INK, 0.7)); p.stroke([at(-6, y), at(3, y)], 4.5 * U, farbe); } return; }
    if (g === "spitz") { if (hinten) p.dot(...at(-9, 2), 6.4 * U, farbe); if (vorn) { p.stroke([at(-8, -2), at(-3, -4.4), at(1, -1.6)], 4.2 * U, farbe); p.stroke([at(-8, 4), at(-3, 4.4), at(1, 1.8)], 4.2 * U, farbe); } return; }
    if (!hinten) return; p.dot(...at(1, 0), (g === "offen" ? 5.2 : 5.9) * U, farbe);
    if (g === "offen") for (const q of [-42, -6, 30]) p.stroke([at(2, 0), at(2 + 11 * Math.cos(q * G), 11 * Math.sin(q * G))], 3.9 * U, farbe); if (g === "zeig") p.stroke([at(2, 0), at(15, -1)], 4 * U, farbe);
  };
  const arm = (q: Seite, teil = "ganz") => { const z = h[q], s = S[q], c = j[q], seit = klemm(Math.cos(h.dreh * G) * 2.2, -1, 1), farbe = z.hinten ? mix(ARM, INK, 0.35) : ARM, sch = T(s * seit * 0.9 + (1 - Math.abs(seit)) * 0.1, 0.8), fest = z.griff === "henkel" || z.griff === "spitz", ende: P2 = fest ? weg(z.zu, (z.finger ?? 0) * G + Math.PI, 7 * U) : z.zu, m = mitte(sch, ende, 0.5), ab = Math.hypot(c.e[0] - m[0], c.e[1] - m[1]) || 1, e = mitte(m, c.e, Math.min(1, (0.42 * Math.hypot(ende[0] - sch[0], ende[1] - sch[1]) + 8 * U) / ab)), w = Math.atan2(ende[1] - e[1], ende[0] - e[0]); if (teil !== "finger") zug(sch, e, ende, 5.3 * U, farbe); hand(z, w, s, teil, farbe); };
  const bein = (i: 0 | 1, fern: boolean) => { const b = j.beine[i], f = h.fuesse[i], c = fern ? FERN : BEIN, hf: P2 = mantel ? b.a : [b.a[0], b.a[1] - 4], m = mitte(hf, b.f, 0.52), kn = mitte(m, b.k, 1 + 0.85 * klemm(h.sitz, 0, 1)), fu: P2 = [b.f[0], b.f[1] + 5 * U], w = (f.ferse ?? 0) * G * f.zeh; zug(hf, kn, fu, 5.6 * U, c); p.stroke([fu, [fu[0] + 13 * U * f.zeh * Math.cos(w), fu[1] + 13 * U * Math.sin(w) * f.zeh + 1 * U]], 6.4 * U, c); };
  const [teil, seite] = lage.split("_") as [string, Seite | undefined];
  if (seite) { // Arm auf eigener Karte. Liegt er hinter dem Körper, fehlt, was Rumpf und Kopf verdecken
    arm(seite, teil === "finger" ? "finger" : "flaeche");
    if (h[seite].hinten && teil === "arm") { p.g.save(); p.g.globalCompositeOperation = "destination-out"; p.poly(K, "#000", 0); p.poly(blobPts(...j.kopf, { ...j.H, rot: 0 }), "#000", 0); p.g.restore(); }
    return;
  }
  const da = (["links", "rechts"] as const).filter((q) => lage === "alles" || !lagen?.includes(q)); for (const q of da) if (h[q].hinten) arm(q); const fern = h.dreh > 0 && h.dreh < 180 ? 1 : 0; bein(fern, a > 15); bein((1 - fern) as 0 | 1, false);

  // ---- Stoff: breiter weicher Verlauf, ein Lichtstreif, Kleidung aus drei bis vier Teilen ----
  const s0 = sd * 0.62, D = (L: P2[], c: string, r = 2) => p.poly(L.map(([s, t]) => T(s0 + s * (1 - 0.22 * Math.abs(sd)), t)), c, r * U), strich = (L: P2[], w = 1.9, c = falte) => p.stroke(L.map(([s, t]) => T(s, t)), w * U, c);
  const vl = p.g.createLinearGradient(...T(0.95 * ls, 0.75), ...T(-1 * ls, 0.15)); vl.addColorStop(0, mix(stoff, "#fff3d8", 0.14)); vl.addColorStop(0.36, stoff); vl.addColorStop(1, mul(stoff, [0.5, 0.42, 0.6])); // kräftiger als auf dem Papier: Das Fülllicht der Engine hebt den Schatten wieder an
  p.clip(K, () => {
    p.g.fillStyle = vl; p.g.fillRect(-300, -300, 1300, 1500);
    p.g.globalAlpha = 0.4; p.stroke([T(0.76 * ls, 0.3), T(0.77 * ls, 0.5), T(0.74 * ls, 0.72)], 5.5 * U, mix(stoff, "#ffffff", 0.65)); p.g.globalAlpha = 1;
    const quer = (t: number, w: number, c: string, r = 1.8) => { const l: P2[] = []; for (let i = -6; i <= 6; i++) l.push(T(i / 5.6, t - 0.022 * (1 - (i / 6) ** 2))); p.stroke(l, (w + 2 * r) * U); p.stroke(l, w * U, c); };
    if (um) { if (mantel) quer(0.5, 5.5, auf0); else if (uni) quer(0.25, 6.5, "#2a2434"); else if (pulli) quer(0.105, 11, mix(stoff, "#8a4b12", 0.3), 1.6); else strich([[0, 0.3], [0.02, 0]], 2); } // von hinten: nur Gürtel, Bund oder Schlitz
    else if (mantel) {
      quer(0.5, 5.5, auf0); const x = s0; strich([[x, 0.56], [x + 0.05, 0.3], [x + 0.03, 0]], 2.2); strich([[-0.55, 0.42], [-0.66, 0.1]], 1.6); strich([[0.62, 0.42], [0.7, 0.16]], 1.6);
      D([[-0.7, 0.99], [0.7, 0.99], [0, 0.6]], hemd); D([[-0.12, 0.9], [0.12, 0.9], [0.1, 0.72], [0, 0.66], [-0.1, 0.72]], tie, 1.7); for (const s of [-1, 1]) D([[s * 0.34, 1], [s * 1.02, 0.94], [s * 0.86, 0.74], [s * 0.6, 0.76], [0, 0.56], [s * 0.1, 0.66]], auf0, 2);
      const g = T(s0 - 0.04, 0.49), zipfel = (x: number, y: number, w: number, c: string) => p.stroke([g, [g[0] + x * U, g[1] + y * U]], w * U, c); for (const [x, y] of [[-9, 20], [5, 16]]) { zipfel(x, y, 6.6, INK); zipfel(x, y, 3.2, auf0); } p.ell(...g, 4.6 * U, 4.2 * U, auf0, 1.8 * U);
    } else if (uni) { strich([[s0, 0.9], [s0, 0.3]]); D([[-0.5, 1], [0.5, 1], [0, 0.78]], hemd); D([[-0.09, 0.9], [0.09, 0.9], [0.07, 0.8], [-0.07, 0.8]], tie, 1.4); quer(0.25, 6.5, "#2a2434"); D([[-0.13, 0.3], [0.13, 0.3], [0.13, 0.2], [-0.13, 0.2]], "#e3e6ec", 1.6); for (const t of [0.66, 0.52, 0.4]) p.ell(...T(s0 + 0.1, t), 2.5 * U, 2.5 * U, "#e3e6ec", 1.2 * U); const t = s0 > 0.1 ? -0.35 : 0.55; p.poly([T(t - 0.18, 0.66), T(t + 0.18, 0.66), T(t + 0.17, 0.53), T(t - 0.17, 0.53)], mix(stoff, INK, 0.12), 1.5 * U); }
    else if (pulli) { quer(0.105, 11, mix(stoff, "#8a4b12", 0.3), 1.6); for (let s = -0.9; s < 1; s += 0.2) strich([[s, 0.14], [s, 0.03]], 1.3); const q: P2[] = []; for (let i = -5; i <= 5; i++) q.push(T(s0 * 0.5 + i * 0.16, 0.9 + 0.004 * i * i)); p.stroke(q, 11 * U); p.stroke(q, 7.5 * U, mix(stoff, "#8a4b12", 0.3)); for (const s of [-1, 1]) D([[s * 0.02, 0.9], [s * 0.56, 0.92], [s * 0.34, 0.72]], hemd, 1.9); strich([[-0.8, 0.34], [-0.5, 0.3], [-0.3, 0.32]], 1.6); strich([[0.85, 0.4], [0.6, 0.35]], 1.6); }
    else { D([[-0.72, 0.99], [0.72, 0.99], [0, 0.42]], hemd); D([[-0.11, 0.88], [0.11, 0.88], [0.14, 0.6], [0, 0.5], [-0.14, 0.6]], tie, 1.8); D([[-0.13, 0.94], [0.13, 0.94], [0.07, 0.86], [-0.07, 0.86]], tie, 1.8); for (const s of [-1, 1]) D([[s * 0.44, 1], [s * 0.98, 0.93], [s * 0.82, 0.72], [s * 0.62, 0.74], [0, 0.38], [s * 0.14, 0.56]], mix(stoff, INK, 0.14), 2); strich([[s0, 0.38], [s0 + 0.03, 0.2], [s0 + 0.12, 0]], 2); p.dot(...T(s0 - 0.1, 0.33), 2.3 * U); const t = s0 > 0.1 ? -0.5 : 0.62; p.poly([T(t - 0.13, 0.6), T(t - 0.06, 0.69), T(t, 0.62), T(t + 0.08, 0.68), T(t + 0.13, 0.6)], o.tuch ?? hemd, 1.5 * U); }
    // wo der Körper sich beugt, staucht der Stoff
    const beug = klemm((Math.abs(h.beuge) + Math.abs(h.rund)) / 40, 0, 1); if (beug > 0.3) for (const t of [0.4, 0.48]) strich([[v * 0.98, t], [v * 0.62, t + 0.03]], 1.7);
  });
  p.inkRing(K, ow, dick, 0.38);

  // ================= Kopf =================
  const H = j.H, [cx, cy] = j.kopf, dreh = h.kopf.dreh, ku = Math.abs(dreh) > 90, kv = Math.sign(dreh) || 1, nick = Math.sin(h.kopf.nick * G), haut = o.skin ?? CREME, haar = o.hair ?? "#5a4038", X = mitZug(h.miene, o.zug), C = blobPts(cx, cy, { ...H, rot: 0 }), lk = licht - h.kopf.neig * G; p.rot = [h.kopf.neig * G, cx, cy];
  const auf = (l: number, y: number, r = 1, d = dreh): P2 => { const Y = klemm(y + nick * 0.42 * Math.cos((l + d) * G), -0.985, 0.985), q = (1 - Math.abs(Y) ** 2.15) ** (1 / 2.15); return [cx + H.a * r * q * Math.sin((l + d) * G), cy + H.b * r * Y]; }, tief = (l: number, d = dreh) => Math.cos((l + d) * G);
  p.shadedFill(C, haut, mul(haut, LILA), lk, H.a, 0.42, 0.9, 1.35); p.inkRing(C, ow * 1.05, dick - h.kopf.neig * G);
  const von = -90 - dreh, bis = 90 - dreh, locken = o.haar === "locken", norm = (l: number) => (l > 180 ? l - 360 : l < -180 ? l + 360 : l);
  // Haaransatz: Stirn, Kotelette, Bogen um die Ohrgegend, Nacken. Weich, ohne senkrechte Kante
  const ansatz = (l0: number) => { const l = norm(l0), b = Math.abs(l), stirn = locken ? -0.6 + 0.06 * Math.abs(Math.sin(l * 5 * G)) : o.haar === "scheitel" ? (l > 26 ? -0.7 : -0.7 + 0.24 * ((26 - l) / 86) ** 0.7) : -0.56 + 0.04 * Math.sin(l * 7 * G); if (b < 52) return stirn; const z = [[52, stirn], [66, -0.24], [78, 0.1], [88, 0.06], [100, -0.02], [116, 0.3], [140, 0.52], [181, 0.56]]; for (let i = 1; i < z.length; i++) if (b <= z[i][0]) return z[i - 1][1] + (z[i][1] - z[i - 1][1]) * glatt((b - z[i - 1][0]) / (z[i][0] - z[i - 1][0])); return 0.56; };
  if (o.frisur === "glatze") { const P: [P2, number][] = []; for (const s of [-1, 1]) for (let l = 94; l <= 180; l += 13) for (const [y, r] of [[-0.17, 9], [0.06, 10.5], [0.27, 8]]) if (tief(s * l) > -0.14) P.push([auf(s * l, y + 0.02 * Math.sin(l), 1.0), r * U]); for (const [c, r] of P) p.dot(...c, r + 2.2 * U); for (const [c, r] of P) p.dot(...c, r, haar); for (const [c, r] of P) p.arc(c[0], c[1], r * 0.6, r * 0.55, 35, 120, 1.5 * U, mul(haar, [0.72, 0.68, 0.78])); if (Math.abs(dreh) < 40) p.stroke([auf(-34, -0.66), auf(-22, -0.75), auf(-8, -0.79)], 3 * U, "#ffffff"); }
  else {
    const L: P2[] = []; for (let i = 0; i <= 60; i++) { const l = von + ((bis - von) * i) / 60; L.push(auf(l, ansatz(l), i === 0 || i === 60 ? 1.03 : 1)); } const w0 = Math.asin(klemm((L[60][1] - cy) / (H.b * 1.04), -1, 1)), w1 = -Math.PI - Math.asin(klemm((L[0][1] - cy) / (H.b * 1.04), -1, 1)), O: P2[] = [];
    for (let i = 0; i <= 110; i++) { const w = w0 + ((w1 - w0) * i) / 110, oben = Math.max(0, -Math.sin(w)), r = locken ? 1.05 + 0.1 * oben + 0.1 * Math.abs(Math.sin((i / 110) * Math.PI * 9 + 0.4)) ** 0.75 : 1.045 + 0.045 * oben; O.push([cx + Math.sign(Math.cos(w)) * Math.abs(Math.cos(w)) ** 0.97 * H.a * r, cy + Math.sin(w) * H.b * r]); }
    const F = [...L, ...O]; p.shadedFill(F, haar, mul(haar, [0.66, 0.62, 0.76]), lk, H.a, 0.4, 0.8, 1.3);
    p.clip(F, () => { const hell = mix(haar, "#ffd9a8", 0.34); if (locken) for (const [l, y, r] of [[-58, -0.72, 9], [-30, -0.9, 10], [0, -0.78, 9], [26, -0.94, 10], [52, -0.74, 9], [-84, -0.42, 8], [84, -0.42, 8], [112, -0.62, 10], [-112, -0.62, 10], [126, -0.1, 9], [-126, -0.1, 9], [150, -0.5, 10], [-150, -0.5, 10], [170, 0.1, 10], [-170, -0.1, 9]]) { if (tief(l) < 0.12) continue; const c = auf(l, y); p.arc(c[0], c[1], r * U * 0.8, r * U * 0.75, 190, 395, 1.9 * U, hell); } else for (const [l, a0, b0] of [[-44, -0.97, -0.62], [-16, -0.98, -0.66], [16, -0.98, -0.78], [48, -0.94, -0.6], [-96, -0.75, -0.1], [96, -0.75, -0.1], [-128, -0.7, 0.3], [128, -0.7, 0.3], [165, -0.7, 0.36], [-165, -0.7, 0.36]]) if (tief(l) > 0.08) p.stroke([auf(l * 0.72, a0), auf(l * 0.9, (a0 + b0) / 2), auf(l, b0)], 1.8 * U, hell); }); p.poly(F, null, ow * 0.74);
  }
  // ---- Gesicht ----
  const prof = glatt((Math.abs(dreh) - 58) / 26), dF = ku ? kv * 56 : 50 * Math.sin(dreh * G) * (0.78 + 0.22 * Math.abs(Math.sin(dreh * G))), fort = ku ? (kv * (Math.abs(dreh) - 90) * A) / 40 : 0, F2 = (l: number, y: number): P2 => { const q = auf(l, y, 1, dF); return [q[0] + fort, q[1]]; }, hut = o.hut ? 0.09 : 0, lacht = X.mund.bogen > 0.9 && X.mund.offen > 0.4;
  const gesicht = () => {
    [-1, 1].forEach((s, i) => {
      const l = s * (15.8 + 8 * prof); if (tief(l, dF) < 0.27) return; const k = klemm(tief(l, dF) * 1.18, 0.55, 1), [x, y] = F2(l, -0.04 + hut), gross = glatt((0.12 - X.lid[i]) / 0.12), rx = (10.2 + 1.1 * gross) * U * k, ry = (11.4 + 2 * gross) * U, lid = 1 - (1 - klemm(X.lid[i] * 1.0 + Math.max(0, h.blick[1]) * 0.05, 0, 1)) * (1 - h.zu), yl = y - ry + 2 * ry * lid, yu = y + ry - 2 * ry * X.unterlid[i] * 0.8, E: P2[] = []; for (let q = 0; q < 44; q++) E.push([x + rx * Math.cos((q * 360) / 44 * G), y + ry * Math.sin((q * 360) / 44 * G)]);
      const halb = (Y: number) => rx * Math.sqrt(Math.max(0, 1 - ((Y - y) / ry) ** 2)), lidf = mul(haut, [0.93, 0.87, 0.88]);
      if (lacht) { p.arc(x, y + 4 * U, 9 * U * k, 9 * U, 200, 340, 3.8 * U); } else if (yu - yl < 2.5 * U) p.arc(x, y, rx, 5 * U, 15, 165, 3.6 * U); else {
        p.poly(E, "#ffffff", 0); p.clip(E, () => { const rp = (4.9 - 1.2 * gross * (X.pupille < 0.8 ? 1 : 0)) * U, px = x + h.blick[0] * (rx - rp * 0.9), py = klemm(y + h.blick[1] * (ry - rp), Math.min(yl + rp * 0.55, yu - rp * 0.5), yu - rp * 0.5); p.ell(px, py, rp * Math.max(0.8, k), rp * 1.18, INK, 0); p.poly([[x - 70, y - 90], [x + 70, y - 90], [x + 70, yl], [x - 70, yl]], lid < 0.16 ? lidf : haut, 0); if (X.unterlid[i] > 0.02) p.poly([[x - 70, y + 90], [x + 70, y + 90], [x + 70, yu + 2], [x, yu - 3], [x - 70, yu + 2]], haut, 0); });
        if (lid < 0.16) p.poly(E, null, 2.4 * U); else { const q0 = Math.asin(klemm((yl - y) / ry, -1, 1)), b: P2[] = []; for (let q = 0; q <= 24; q++) { const w = q0 + ((Math.PI - 2 * q0) * q) / 24; b.push([x + rx * Math.cos(w), y + ry * Math.sin(w)]); } p.stroke(b, 2.4 * U); } if (lid > 0.05) { const b = halb(yl), n = Math.tan(klemm(X.brauenwinkel[i], -20, 20) * 0.35 * G) * b * s; p.stroke([[x - b - 0.6 * U, yl - n], [x, yl - 1 * U], [x + b + 0.6 * U, yl + n]], 3.9 * U); } if (X.unterlid[i] > 0.1) { const b = halb(yu); p.stroke([[x - b, yu + 2], [x, yu - 3], [x + b, yu + 2]], 1.9 * U); }
      }
      if (o.brille) { p.arc(x, y + 0.5 * U, 14.3 * U * k, 15 * U, 0, 360, 3.5 * U, mix(o.brille, INK, 0.25)); }
      const by = y - ry * (lid > 0.16 ? 0.8 : 1) - (4.6 + X.braue[i] * 0.5) * U, bw = 11 * U * (k < 0.75 ? k * 0.8 : k), n = Math.tan(X.brauenwinkel[i] * G) * bw * s, o1: P2[] = [], u1: P2[] = []; for (let q = 0; q <= 12; q++) { const t = q / 6 - 1, innen = (1 - s * t) / 2, d = (1.3 + 2 * innen) * U * Math.min(1, (1 - Math.abs(t)) * 5 + 0.35), y0 = by + n * t - 2.8 * U * (1 - t * t); o1.push([x + bw * t, y0 - d]); u1.unshift([x + bw * t, y0 + d]); } p.poly([...o1, ...u1], o.frisur === "glatze" ? mix(haar, INK, 0.38) : mix(haar, INK, 0.6), 0.8 * U);
    });
    if (o.brille && !prof) { const q = F2(0, -0.05 + hut); p.stroke([[q[0] - 3 * U, q[1] - 0.5 * U], [q[0], q[1] - 2 * U], [q[0] + 3 * U, q[1] - 0.5 * U]], 3.2 * U, mix(o.brille, INK, 0.25)); }
    if (o.brille && Math.abs(dreh) > 25) { const q = F2(-kv * (29 + 8 * prof), -0.05), r = auf(-kv * 92, -0.05); p.stroke([q, mitte(q, r, 0.9)], 3 * U, mix(o.brille, INK, 0.25)); }
    // Nase: nur ein kleiner Haken zur Blickseite. Er zeigt die Richtung, ohne ein eigenes Teil zu sein
    { const r = Math.abs(dreh) < 8 ? 1 : kv, q = F2(r * 3 + kv * 8 * prof, 0.19 + hut * 0.7 + (o.brille ? 0.1 : 0)); p.stroke([[q[0], q[1] - 4.4 * U], [q[0] + r * 4.4 * U, q[1] + 0.4 * U], [q[0] + r * 0.4 * U, q[1] + 2.4 * U]], 2.5 * U, mix(haut, INK, 0.78)); }
    if (o.zug?.tropfen && X.brauenwinkel[0] + X.brauenwinkel[1] > 26) { const [x, y] = F2(-kv * 34, -0.3 + hut), r = 5 * U; p.poly([[x, y - 2.5 * r], [x + 0.75 * r, y - 0.7 * r], [x + r, y + 0.2 * r], [x + 0.6 * r, y + 0.95 * r], [x, y + 1.15 * r], [x - 0.6 * r, y + 0.95 * r], [x - r, y + 0.2 * r], [x - 0.75 * r, y - 0.7 * r]], "#a9dcf2", 1.7 * U); }
    const m = X.mund, bart = o.moustache ?? (o.bart === "schmal" ? haar : null), [mx, my] = F2(kv * 2 * (Math.abs(dreh) > 8 ? 1 : 0) - kv * 4 * prof, (bart ? 0.57 : 0.5) + hut * 0.7), k = Math.max(0.58, Math.cos(dF * G)), b = 11.5 * U * m.breit * k, sch = Math.tan(m.schief * G);
    if (m.offen > 0.06) { const f = m.offen * 11 * U, froh = glatt(m.bogen * 1.4), O: P2[] = []; for (let i = 0; i < 44; i++) { const w = (i * 360) / 44 * G, sn = Math.sin(w); O.push([mx + b * 1.05 * Math.cos(w), my + (sn < 0 ? f * sn * (1 - 0.85 * froh) : f * sn * (1 + 0.5 * froh)) - m.bogen * 2.4 * U * Math.cos(w) ** 2]); } p.poly(O, "#4f1c26", 0); p.clip(O, () => { p.ell(mx, my + f * (1.05 + 0.5 * froh), b * 0.75, f * 0.6, "#d9707a", 0); if (froh > 0.5) p.poly([[mx - b, my - f], [mx + b, my - f], [mx + b * 0.9, my + 2 * U], [mx - b * 0.9, my + 2 * U]], "#ffffff", 0); }); p.poly(O, null, 2.8 * U); }
    else { const L: P2[] = []; for (let i = 0; i <= 16; i++) { const t = i / 8 - 1; L.push([mx + b * t, my - m.bogen * 5 * U * (t * t - 0.4) + b * t * sch]); } p.stroke(L, 3.3 * U); }
    if (bart) for (const s of [-1, 1]) { const y0 = my - (6.5 + 3 * m.offen) * U, P: P2[] = [[0, -4.5], [7, -5.4], [13, -2.4], [17.5, -3.6], [20, -6.5], [19.4, -0.6], [14, 3.2], [7, 3], [0, 0.8]]; p.poly(P.map(([x, y]) => [mx + s * x * U * k, y0 + y * U]), mix(bart, INK, 0.1), 1.9 * U); }
  };
  if (!ku) gesicht(); else if (Math.abs(fort) < 2.1 * A) p.clip(C, gesicht);
  if (o.hut) {
    const f = mix(mul(o.hutfarbe ?? "#26325a", [1.3, 1.3, 1.3]), "#7f8fd0", 0.1), rand = (y: number, r: number) => { const q: P2[] = []; for (let i = 0; i <= 30; i++) q.push(auf(von + ((bis - von) * i) / 30, y, r)); return q; }, R = rand(-0.36, 1.06), P: P2[] = [], a0 = Math.atan2((R[30][1] - cy) / H.b, (R[30][0] - cx) / H.a), a1 = -Math.PI - Math.atan2((R[0][1] - cy) / H.b, -(R[0][0] - cx) / H.a); for (let i = 0; i <= 44; i++) { const w = a0 + ((a1 - a0) * i) / 44, q = Math.max(0, -Math.sin(w)), c = Math.cos(w); P.push([cx + Math.sign(c) * Math.abs(c) ** 0.74 * H.a * 1.06 * (1 - 0.1 * q), cy + Math.sin(w) * H.b * (1.07 + 0.72 * q ** 1.5)]); }
    const F = [...R, ...P]; p.shadedFill(F, f, mul(f, [0.62, 0.58, 0.76]), lk, H.a * 1.25, 0.45, 0.8, 1.3); p.clip(F, () => { p.g.globalAlpha = 0.35; p.stroke([[cx - H.a * 0.62, cy - H.b * 0.8], [cx - H.a * 0.48, cy - H.b * 1.25]], 6 * U, mix(f, "#ffffff", 0.6)); p.g.globalAlpha = 1; }); p.poly(F, null, ow * 0.84); p.band(rand(-0.5, 1.07), mix(f, INK, 0.5), 5.5 * U, 1.5 * U); p.poly([...rand(-0.27, 1.13), ...rand(-0.42, 1.1).reverse()], mix(f, INK, 0.12), 2.6 * U); p.ell(cx, cy - H.b * 1.81, 5.5 * U, 4.4 * U, "#dfe3ec", 2 * U);
    if (tief(0) > 0.1) { const x = cx + Math.sin(dreh * G) * H.a * 0.66, y = cy - H.b * 1.06, k = Math.max(0.5, tief(0)), N: P2[] = []; for (let i = 0; i < 16; i++) { const w = (i * Math.PI) / 8 - Math.PI / 2, r = (i % 2 ? 8.5 : 13) * U; N.push([x + r * Math.cos(w) * k, y + r * Math.sin(w)]); } p.poly(N, "#e6ebf2", 1.9 * U); }
  }
  p.rot = null; for (const q of da) if (!h[q].hinten) arm(q);
};
