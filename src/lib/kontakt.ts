// Kontakt- und Lampenschatten der Figuren (nur Clips mit Look). Figuren sind Karten, deshalb werden ihre Schatten am Boden gemalt.
// Die Farbe kommt aus dem Licht des Bildes, nicht aus einer festen Zahl. Schatten der Dinge und Ecken rechnet src/lib/ecken.ts.
import { fxBlob, fxContact, fxShadow } from "../videos/pigeon/toon";
import type { LightPreset } from "../videos/pigeon/lights";
import type { Stage, V3 } from "./room";

type RGB = [number, number, number];
const grenze = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const srgb = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
/** was ohne Hauptlicht übrig bleibt, je Farbkanal: Schatten geteilt durch Licht */
export const rest = (L: Pick<LightPreset, "lit" | "shade" | "lift">): RGB => [0, 1, 2].map((i) => grenze((L.shade[i] + L.lift[i]) / (L.lit[i] + L.shade[i]), 0.1, 0.85)) as RGB;
/** Malfarbe eines Schattens: k = Stärke 0 bis 1, eng = wie viel vom Restlicht der Körper selbst noch verdeckt. In 24 Stufen, damit ein Lichtwechsel nicht je Bild neu malt */
export const farbe = (L: Pick<LightPreset, "lit" | "shade" | "lift">, k: number, eng = 1) => { const s = Math.round(grenze(k, 0, 1) * 24) / 24; return s ? "#" + rest(L).map((r) => Math.round(255 * srgb(1 - (1 - r * eng) * s)).toString(16).padStart(2, "0")).join("") : null; };

export type Lampe = { bei: V3; /** Stärke mal Regler */ kraft: number; reichweite: number };
/** Lampe, die an dieser Stelle am stärksten wirkt, und ihr Anteil am Licht dort (0 bis 1) */
export const staerkste = (lampen: Lampe[], p: V3, L: Pick<LightPreset, "lit">) => {
  let best: Lampe | null = null, E = 0;
  for (const l of lampen) { const d = Math.hypot(l.bei[0] - p[0], l.bei[1] - p[1] - 1, l.bei[2] - p[2]), e = (l.kraft * grenze(1 - (d / l.reichweite) ** 4, 0, 1) ** 2) / Math.max(d * d, 0.25); if (e > E) { E = e; best = l; } }
  return best && { lampe: best, anteil: E / (E + (L.lit[0] + L.lit[1] + L.lit[2]) / 3) };
};
/** Schattenlänge einer Figur nach Strahlensatz, begrenzt: Eine tiefe Lampe würfe ihn sonst durch den ganzen Raum */
export const laenge = (abstand: number, lampe: number, groesse: number) => grenze(lampe > groesse * 1.05 ? (abstand * groesse) / (lampe - groesse) : 9, 0.3, 1.7);

export type Fuss = { bei: V3; hoch: number };
/** Schatten einer Figur: dunkler Kern je Fuß, weicher Hof unter dem Körper, dazu der Schatten der stärksten Lampe */
export const figurSchatten = (out: Stage, fuesse: Fuss[], scale: number, L: LightPreset, k: number, lampen: Lampe[]) => {
  if (!fuesse.length || k <= 0) return;
  const mal = (key: string, col: string | null, draw: typeof fxContact, x: number, y: number, z: number, w: number, h: number, rot = 0, ch = 128) => { if (col) out.fx.push({ key: `blob|${key}|${col}`, cw: 128, ch, draw: (p) => draw(p, col), x, y, z, w, h, flat: true, rot }); };
  const n = fuesse.length, m = [0, 1, 2].map((i) => fuesse.reduce((s, q) => s + q.bei[i], 0) / n) as V3, boden = Math.min(...fuesse.map((q) => q.bei[1])), luft = Math.min(...fuesse.map((q) => q.hoch));
  // in der Luft wird der Schatten blasser und breiter
  const nah = 1 - grenze(luft / 0.5, 0, 0.8), a = fuesse[0].bei, b = fuesse[n - 1].bei, weit = Math.hypot(b[0] - a[0], b[2] - a[2]), S = staerkste(lampen, m, L);
  if (S && S.anteil > 0.12) {
    const dx = m[0] - S.lampe.bei[0], dz = m[2] - S.lampe.bei[2], d = Math.hypot(dx, dz);
    // steht die Figur genau unter der Lampe, fällt der Schatten nach unten: Das ist schon der Hof
    const da = grenze((d - 0.1) / 0.3, 0, 1);
    if (da > 0) { const h = laenge(d, S.lampe.bei[1] - boden, 1.7 * scale) + 0.55 * scale, ox = dx / d, oz = dz / d; mal("lampe", farbe(L, 0.75 * k * nah * da * grenze(S.anteil * 1.4, 0, 1)), fxShadow, m[0] + ox * 0.3 * h, boden + 0.005, m[2] + oz * 0.3 * h, 0.8 * scale, h, Math.atan2(-ox, -oz), 256); }
  }
  mal("hof", farbe(L, 0.5 * k * nah), fxBlob, m[0], boden + 0.006, m[2], (0.42 * scale + weit) * (2 - nah), 0.36 * scale * (2 - nah), weit > 0.02 ? Math.atan2(-(b[2] - a[2]), b[0] - a[0]) : 0);
  for (const q of fuesse) { const f = 1 - grenze(q.hoch / 0.1, 0, 1); mal("kern", farbe(L, k * f, 0.55), fxContact, q.bei[0], boden + 0.007, q.bei[2], 0.25 * scale * (1 - 0.3 * (1 - f)), 0.18 * scale); }
};

/** Schatten unter einem beweglichen Ding, das steht oder abgestellt wird. `unten` = Umriss seiner Standfläche. Dinge fehlen im Tuschepass, deshalb gemalt. Hochgehoben verblasst er */
export const dingSchatten = (out: Stage, bei: V3, plaetze: V3[], unten: { x: number; z: number; w: number; h: number; y: number }, L: LightPreset, k: number) => {
  const p = plaetze.filter((q) => Math.hypot(q[0] - bei[0], q[2] - bei[2]) < 0.15 && bei[1] > q[1] - 0.02).sort((a, b) => b[1] - a[1])[0]; if (!p) return; // weiter weg ist die Platte vielleicht schon zu Ende
  const nah = (1 - grenze((bei[1] - p[1]) / 0.22, 0, 1)) * (1 - Math.hypot(p[0] - bei[0], p[2] - bei[2]) / 0.15), col = farbe(L, 0.9 * k * nah * nah, 0.7); if (!col) return;
  // etwas über der Platte: Unter einer Tasse liegt oft noch ein Deckchen
  out.fx.push({ key: `blob|ding|${col}`, cw: 128, ch: 128, draw: (q) => fxContact(q, col), x: bei[0] + unten.x, y: p[1] + unten.y + 0.009, z: bei[2] + unten.z, w: unten.w * (1.75 + 0.6 * (1 - nah)), h: unten.h * (1.75 + 0.6 * (1 - nah)), flat: true, rot: 0 });
};
