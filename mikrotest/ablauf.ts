// Bewegung der Tasse und des Kaffees, je Bild gerechnet. Reine Funktionen der Bildnummer: jedes Bild ist für sich gültig.
import { tropfen, type Strang } from "../src/lib/fluessig";
type V3 = [number, number, number];
export const HEBT = 50, OBEN = 77, KNACK = 82, BRUCH = 103, ENDE = 234;
const G = Math.PI / 180, SCHWERE = 7.6, TISCH = 0.79, KANTE = -0.146;
const k01 = (x: number) => Math.max(0, Math.min(1, x)), weich = (x: number) => { const u = k01(x); return u * u * u * (u * (6 * u - 15) + 10); }, aus = (x: number) => 1 - (1 - k01(x)) ** 3;
const mix = (a: number, b: number, u: number) => a + (b - a) * u, zufall = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const drehe = (x: number, y: number, w: number): [number, number] => [x * Math.cos(w * G) - y * Math.sin(w * G), x * Math.sin(w * G) + y * Math.cos(w * G)];
const GRIFF: [number, number] = [0.136, 0.078], ANSATZ: [number, number] = [0.066, 0.0315];

/** heile Tasse: steht, wird schwer angehoben, bleibt vor dem Mund. Danach nur noch gedachter Griffpunkt der Hand */
const START: V3 = [-0.6, TISCH, -0.62], HOCH: V3 = [-0.29, 1.085, -0.66];
export const tasse = (f: number): { bei: V3; dreh: V3 } => {
  const u = weich((f - HEBT) / (OBEN - HEBT)), h = weich((f - HEBT) / (OBEN - HEBT - 5)), ruck = f < KNACK ? 0 : 0.022 * (1 - Math.exp(-(f - KNACK) / 2)) * (1 + 0.5 * Math.exp(-(f - KNACK) / 5) * Math.cos((f - KNACK) * 0.8));
  return { bei: [mix(START[0], HOCH[0], u), mix(START[1], HOCH[1], h) - ruck, mix(START[2], HOCH[2], u)], dreh: [0, mix(-14, 0, u), f < KNACK ? -5 * Math.sin(Math.PI * k01((f - HEBT) / (OBEN - HEBT))) : 0] };
};
const griff = (f: number): V3 => { const t = tasse(Math.min(f, BRUCH)); return [t.bei[0] + GRIFF[0] * Math.cos(t.dreh[1] * G), t.bei[1] + GRIFF[1], t.bei[2] - GRIFF[0] * Math.sin(t.dreh[1] * G)]; };
export const henkel = (f: number) => ({ bei: griff(f), dreh: [0, 0, 0] as V3 });
/** oben abgerissen, hängt am unteren Ansatz: kippt, schwingt nach, gibt langsam weiter nach */
const kipp = (f: number) => { const t = Math.max(0, f - KNACK); return 24 * (1 - Math.exp(-t / 4.5) * Math.cos(t * 0.55)) + 9 * (t / (BRUCH - KNACK)) ** 3; };
export const haengt = (f: number): { bei: V3; dreh: V3 } => { const g = griff(f), w = kipp(f), [x, y] = drehe(...ANSATZ, w); return { bei: [g[0] - GRIFF[0] + ANSATZ[0] - x, g[1] - GRIFF[1] + ANSATZ[1] - y, g[2]], dreh: [0, 0, w] }; };
const M0 = (() => { const h = haengt(BRUCH), [x, y] = drehe(0, 0.075, h.dreh[2]); return [h.bei[0] + x, h.bei[1] + y, h.bei[2]] as V3; })();
const frei = (f: number): { bei: V3; dreh: V3; mitte: V3 } => { const t = Math.max(0, f - BRUCH) / 30, w = kipp(BRUCH) + 190 * t + 260 * t * t, m: V3 = [M0[0] - 0.3 * t, M0[1] + 0.12 * t - 0.5 * SCHWERE * t * t, M0[2] + 0.35 * t], [x, y] = drehe(0, 0.075, w); return { bei: [m[0] - x, m[1] - y, m[2]], dreh: [0, 0, w], mitte: m }; };
const tief = (f: number) => { const { bei, dreh } = frei(f); return Math.min(...[[-0.062, 0], [0.062, 0], [-0.08, 0.15], [0.08, 0.15]].map(([x, y]) => bei[1] + drehe(x, y, dreh[2])[1])); };
export const TREFFER = (() => { let f = BRUCH; while (tief(f) > TISCH) f++; return f; })();
export const faellt = (f: number) => { const { bei, dreh } = frei(Math.min(f, TREFFER)); return { bei: [bei[0], bei[1] + Math.max(0, TISCH - tief(Math.min(f, TREFFER))), bei[2]] as V3, dreh }; };
export const ORT: V3 = [frei(TREFFER).mitte[0] - 0.02, TISCH + 0.013, frei(TREFFER).mitte[2]];
/** Scherben springen vom Aufschlag weg, drehen sich, fallen, liegen still */
type Teil = { position: { x: number; y: number; z: number; set: (x: number, y: number, z: number) => void }; rotation: { x: number; y: number; z: number; set: (x: number, y: number, z: number) => void }; userData: Record<string, number[]> };
export const scherben = (g: { children: unknown[] }, f: number) => (g.children as Teil[]).forEach((c, i) => {
  const r = (c.userData.ruhe ??= [c.position.x, c.position.y, c.position.z, c.rotation.x, c.rotation.y, c.rotation.z]), dauer = i ? [0, 15, 12, 18][i] : 11, t = k01((f - TREFFER) / dauer), hoch = i ? [0, 0.2, 0.13, 0.26][i] : 0.05, u = i ? t : aus(t), w = (1 - t) ** 1.4;
  c.position.set(r[0] * u, r[1] + 4 * hoch * t * (1 - t) + (i ? 0.05 * (1 - t) : 0), r[2] * u); c.rotation.set(r[3] + (i ? 5 : 0) * w, r[4] + (i ? 3 : 0) * w, r[5] + (i ? 6 - i * 3 : 0.75) * w);
});

// ---------------- Kaffee ----------------
/** Strahl in der Luft: jedes Teilchen verlässt den Rand mit dessen Schwung und fällt frei; Nachbarn hängen zusammen, bis der Strahl reißt */
type P = { f: number; o: V3; v: [number, number]; r: number };
const strahl: P[] = [];
for (let f = KNACK + 3; f < TREFFER; f += 0.5) {
  const los = f >= BRUCH, L = los ? frei(f) : haengt(f), w = L.dreh[2], [x, y] = drehe(-0.066, 0.142, w), t = (f - KNACK) / (BRUCH - KNACK), menge = los ? 1.25 : f < KNACK + 12 ? Math.max(0, Math.sin(((f - KNACK - 2) / 10) * Math.PI)) : 0.35 + 0.5 * (t - 0.6);
  if (menge < 0.12) continue;
  const s = los ? (f - BRUCH) / 30 : 0;
  strahl.push({ f, o: [L.bei[0] + x, L.bei[1] + y, L.bei[2]], v: [-0.2 - 0.32 * menge - (los ? 0.3 : 0) + 0.05 * Math.sin(f * 1.3), los ? 0.55 - 5 * s : 0.12 * menge], r: 0.003 + 0.0095 * menge + 0.0028 * Math.sin(f * 2.1) + 0.0015 * Math.sin(f * 4.7) });
}
const wo = (p: P, f: number): [number, number] => { const t = (f - p.f) / 30; return [p.o[0] + p.v[0] * t, p.o[1] + p.v[1] * t - 0.5 * SCHWERE * t * t]; };
const spritzer = Array.from({ length: 20 }, (_, i) => { const w = (22 + 136 * zufall(i)) * G, v = 0.75 + 1.25 * zufall(i + 50); return { v: [Math.cos(w) * v * 0.8, Math.sin(w) * v], r: 0.005 + 0.0085 * zufall(i + 90), ab: Math.floor(2.4 * zufall(i + 30)) }; });
export const LUFT: V3 = [-0.4, 1.05, M0[2] + 0.004];
export const luft = (f: number): Strang[] => {
  const s: Strang[] = [], [cx, cy] = LUFT;
  let vor: [number, number, number, number] | null = null;
  for (const p of strahl) {
    if (p.f > f) break;
    const [x, y] = wo(p, f), r = p.r * (1 - 0.55 * k01((f - p.f) / 11)); if (y < TISCH + 0.004) { vor = null; continue; }
    const jetzt: [number, number, number, number] = [x - cx, y - cy, r, p.f];
    if (vor && p.f - vor[3] < 0.6 && Math.hypot(jetzt[0] - vor[0], jetzt[1] - vor[1]) < 0.058) s.push([vor[0], vor[1], vor[2], jetzt[0], jetzt[1], jetzt[2]]); else s.push(tropfen(jetzt[0], jetzt[1], r));
    vor = jetzt;
  }
  if (f >= TREFFER) {
    // Krone: kurze Zungen, die aus der Lache hochschlagen und zurückfallen
    const t = (f - TREFFER + 1) / 11; if (t < 1) for (let i = 0; i < 7; i++) { const w = (28 + i * 21) * G, l = (0.07 + 0.07 * zufall(i + 7)) * Math.sin(Math.PI * Math.sqrt(t)), x0 = ORT[0] - cx + 0.05 * Math.cos(w) * (1 + t), y0 = TISCH + 0.006 - cy; s.push([x0, y0, 0.015 * (1 - t), x0 + Math.cos(w) * l, y0 + Math.sin(w) * l, 0.011 * (1 - t) + 0.002]); }
    for (const d of spritzer) { const T = (f - TREFFER + 0.6 - d.ab) / 30; if (T <= 0) continue; const x = ORT[0] + d.v[0] * T, y = TISCH + 0.03 + d.v[1] * T - 0.5 * SCHWERE * T * T; if (y < (x > -0.16 ? 0.3 : TISCH + 0.004)) continue; const vy = d.v[1] - SCHWERE * T; s.push([x - cx, y - cy, d.r, x - cx - d.v[0] * 0.016, y - cy - vy * 0.016, d.r * 0.55]); }
  }
  return s;
};
/** erstes Bild, auf dem Kaffee den Tisch berührt. Nur Teilchen zählen, die schon geflossen sind */
export const AUFPRALL = (() => { let f = KNACK; while (!strahl.some((p) => p.f <= f && wo(p, f)[1] < TISCH + 0.004)) f++; return f; })();
/** Lache auf dem Tisch: wächst schnell, wird langsam, sucht sich zwei Wege zur Kante. Fläche liegt, y zeigt nach hinten */
export const LACHE: V3 = [-0.5, TISCH + 0.0135, -0.5];
const LAEUFE = [{ x: -0.335, ab: 17 }, { x: -0.555, ab: 27 }];
export const lache = (f: number): Strang[] => {
  const [cx, , cz] = LACHE, s: Strang[] = [], auf = (x: number, z: number, r: number) => { if (r > 0.004) s.push(tropfen(x - cx, -(z - cz), r)); };
  if (f >= AUFPRALL) { const t = k01((f - AUFPRALL + 1) / 22), x = wo(strahl[0], AUFPRALL)[0]; auf(x - 0.005, M0[2], 0.034 * aus(t)); auf(x - 0.04, M0[2] + 0.01, 0.024 * aus(t)); auf(x + 0.03, M0[2] + 0.012, 0.016 * aus(t * 1.3 - 0.3)); }
  const t = f - TREFFER; if (t < 0) return s;
  [[0, 0, 0.1, 9], [-0.1, 0.02, 0.085, 14], [0.09, 0.03, 0.075, 13], [-0.18, -0.02, 0.055, 22], [0.02, 0.1, 0.075, 20], [-0.09, 0.11, 0.06, 26], [0.15, -0.03, 0.045, 20], [-0.02, -0.08, 0.05, 18], [0.1, 0.11, 0.05, 24]].forEach(([x, z, r, d]) => { const u = aus((t + 1) / d); auf(ORT[0] + x * u, ORT[2] + z * u, r * u); });
  for (const L of LAEUFE) { const u = weich((t - L.ab + 14) / 14), z0 = ORT[2] + 0.1; if (u > 0) s.push([L.x + (ORT[0] - L.x) * 0.3 - cx, -(z0 - cz), 0.04 * u, L.x - cx, -(mix(z0, KANTE - 0.004, u) - cz), 0.026 * u]); }
  for (const [x, z, r] of [[-0.3, 0.08, 0.012], [-0.26, -0.1, 0.009], [0.22, 0.07, 0.01], [0.05, -0.2, 0.011], [-0.12, -0.17, 0.008]]) auf(ORT[0] + x, ORT[2] + z, r * aus((t - 9) / 3));
  return s;
};
/** Vorderkante: Kaffee läuft über die Platte, sammelt sich, ein Tropfen wird schwer und löst sich */
export const VORN: V3 = [-0.45, 0.42, KANTE + 0.004];
const PLATTE = 0.05, TROPF = LAEUFE.flatMap((L, i) => (i ? [27, 62] : [16, 34, 60, 94]).map((d) => ({ L, los: TREFFER + L.ab + d })));
export const vorn = (f: number): Strang[] => {
  const s: Strang[] = [], [cx, cy] = VORN;
  for (const L of LAEUFE) {
    const t = f - TREFFER - L.ab; if (t < 0) continue;
    const u = weich(t / 13), y = TISCH + 0.006 - (PLATTE + 0.012) * u, naechster = TROPF.filter((d) => d.L === L && d.los > f).map((d) => d.los)[0], letzter = Math.max(TREFFER + L.ab, ...TROPF.filter((d) => d.L === L && d.los <= f).map((d) => d.los)), voll = naechster ? ((f - letzter) / (naechster - letzter)) ** 2 : 0.35 * aus((f - letzter) / 40);
    s.push([L.x - cx, TISCH + 0.006 - cy, 0.012 * k01(u * 3), L.x - cx + 0.003, y - cy, 0.0055 * k01(u * 3)]); if (u > 0.9) s.push([L.x - cx + 0.003, y - cy, 0.005, L.x - cx + 0.003, y - 0.022 * voll - cy, 0.005 + 0.0075 * voll]);
  }
  for (const d of TROPF) { const T = (f - d.los) / 30; if (T < 0) continue; const y = TISCH - PLATTE - 0.034 - 0.5 * SCHWERE * T * T; if (y > 0.02) s.push([d.L.x - cx + 0.003, y - cy, 0.0125, d.L.x - cx + 0.003, y + 0.012 + 0.03 * T - cy, 0.004]); }
  return s;
};
const FALLZEIT = Math.sqrt((2 * (TISCH - PLATTE - 0.05)) / SCHWERE) * 30;
export const TROPFEN_AN = TROPF.map((d) => Math.round(d.los + FALLZEIT)).sort((a, b) => a - b);
/** Boden: jeder Tropfen macht den Fleck etwas größer */
export const BODEN: V3 = [-0.45, 0.0145, KANTE + 0.004];
export const boden = (f: number): Strang[] => TROPF.map((d, i) => { const t = f - d.los - FALLZEIT; return [d, i, t] as const; }).filter(([, , t]) => t > 0).map(([d, i, t]) => tropfen(d.L.x - BODEN[0] + 0.02 * (zufall(i) - 0.5), 0.014 * (zufall(i + 9) - 0.5), (0.03 + 0.012 * zufall(i + 4)) * aus(t / 5)));
