// Licht auf einer spielenden Figur, je Figur und Bild gerechnet (docs/LICHT.md 10). Nur für Clips mit "figuren" im Plan; E bekommt keine Lichtkante.
// Warum: Das Grundlicht einer Nachtszene (0,36) traf Figuren allein, Lampen verstärkten nur, was schon da war, und die Bildkurve drückt alles unter
// etwa 0,3 fast auf Schwarz. Wer zwei Meter von der Lampe stand, verlor sein Gesicht. Hier kommt dazu, was ein Raum zurückwirft:
//   Fülllicht  hebt das Gesicht bis zu einem Mindestwert seiner Rolle, in der Farbe der Lampen und Wände. Wer schon hell ist, bekommt nichts
//   Schleier   ein Hauch davon auf dunklem Stoff, damit er nicht im Schwarz verschwindet
//   Kante      schmaler Lichtsaum auf der Seite der stärksten Lampe, kräftiger, wenn sie hinter der Figur steht
// Skizze und Prüfung rechnen mit denselben Zahlen wie der Shader (cardshade.ts). Kein three.js, keine Vorgeschichte.
export type RGB = [number, number, number];
export type Quelle = { /** Lage von der Figur aus: rechts im Bild, oben, zur Kamera, in Metern */ v: RGB; /** Farbe mal Stärke */ farbe: RGB; weit: number; abfall: number };
export const ROLLEN = ["haupt", "neben", "hinten"] as const;
export type Rolle = (typeof ROLLEN)[number];
/** Mindestlicht im Gesicht. 1 = Hautfarbe wie gezeichnet. Nachts liegen die Rollen weiter auseinander */
export const SOLL: Record<"nacht" | "tag", Record<Rolle, number>> = { nacht: { haupt: 0.92, neben: 0.72, hinten: 0.5 }, tag: { haupt: 0.95, neben: 0.86, hinten: 0.75 } };
export type Lage = { quellen: Quelle[]; /** Himmel oder Raumton mal Stärke */ raum: RGB; /** Ton, Grundhelligkeit und Anteil der Lampen, wie im Shader */ ton: RGB; hell: number; lampen: number; nacht: boolean; rolle: Rolle; haut: string; /** Regler im Plan, 1 = Standard */ fuell?: number; kante?: number };
export type Figurlicht = { fuell: RGB; /** Seite des Lichts im Bild, -1 links bis 1 rechts */ seite: number; schleier: RGB; kante: { x: number; y: number; farbe: RGB }; /** Licht im Gesicht vorher und nachher */ vorher: RGB; gesicht: RGB };

const W: RGB = [0.2126, 0.7152, 0.0722], k01 = (x: number) => Math.max(0, Math.min(1, x));
export const hell = (c: readonly number[]) => c[0] * W[0] + c[1] * W[1] + c[2] * W[2];
export const linear = (hex: string): RGB => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((x) => (x / 255) ** 2.2) as RGB; };
const TON = 0.55, NORM = 0.7, GESAMT = 1.03; // TINT_K, uNorm, uGain aus cardshade.ts
const auf1 = (c: RGB): RGB => { const l = Math.max(1e-4, hell(c)); return c.map((x) => x / l) as RGB; };

export const figurlicht = (L: Lage): Figurlicht => {
  const t = L.ton.map((x) => 1 + (x - 1) * TON), n = Math.max(hell(t), 0.2) ** NORM, summe: RGB = [0, 0, 0], umher: RGB = L.raum.map((x) => x * 0.5) as RGB; let seite = 0, gewicht = 1e-4, best = 0, K = { x: 0, y: 0, farbe: [0, 0, 0] as RGB };
  for (const q of L.quellen) {
    const d = Math.max(0.05, Math.hypot(...q.v)), g = d ** -q.abfall * (d < q.weit ? (1 - (d / q.weit) ** 4) ** 2 : 0), a = g * 0.625 * (0.7 + (0.3 * q.v[2]) / d), h = hell(q.farbe);
    // zurückgeworfenes Licht reicht weiter als der Strahl und fällt langsamer ab
    const r = (1 / (1 + d)) * k01(1.6 - d / (q.weit * 1.25)); for (let i = 0; i < 3; i++) { summe[i] += q.farbe[i] * a; umher[i] += q.farbe[i] * r; }
    seite += (q.v[0] / d) * h * r; gewicht += h * r; const s = h * r * (0.45 + 0.55 * k01(0.25 - q.v[2] / d)), e = Math.hypot(q.v[0], q.v[1] * 0.5) || 1;
    if (s > best) { best = s; K = { x: q.v[0] / e, y: (q.v[1] * 0.5) / e, farbe: auf1(q.farbe).map((x) => x * Math.min(0.5, 0.55 * s)) as RGB }; }
  }
  const vorher = t.map((x, i) => (x / n) * L.hell * GESAMT * (1 + summe[i] * L.lampen)) as RGB, haut = Math.max(0.05, hell(linear(L.haut)));
  // dunkle Haut braucht mehr Licht, um gleich gut lesbar zu sein: Die Bildkurve trifft sie härter
  const soll = SOLL[L.nacht ? "nacht" : "tag"][L.rolle] * Math.min(1.75, Math.max(1, (0.6 / haut) ** 0.36)) * (L.fuell ?? 1), fehlt = Math.max(0, soll - hell(vorher)), farbe = auf1(umher).map((x) => 0.6 * x + 0.4) as RGB;
  const fuell = farbe.map((x) => x * fehlt) as RGB, rest = { haupt: 1, neben: 0.75, hinten: 0.5 }[L.rolle];
  return { fuell, seite: Math.max(-1, Math.min(1, seite / gewicht)), schleier: farbe.map((x) => x * 0.075 * rest * (L.fuell ?? 1)) as RGB, kante: { ...K, farbe: K.farbe.map((x) => x * rest * (L.kante ?? 1)) as RGB }, vorher, gesicht: vorher.map((x, i) => x + fuell[i]) as RGB };
};

/** Was aus einem Lichtwert nach Bildkurve und Farbstimmung wird, 0 bis 255. Angepasst an acht Gesichter aus sechs gerenderten Bildern (Look „lampen“, Nacht), Abweichung meist unter 15 */
export const bildton = (x: number) => 255 * Math.min(1, x <= 0 ? 0 : (0.93 * x * x * x) / (x * x + 0.06) / (1 + 0.16 * Math.max(0, x - 0.6) * 2)) ** (1 / 2.2);
/** gezeichnete Farbe im fertigen Bild */
export const imBild = (c: RGB, F: Pick<Figurlicht, "gesicht" | "schleier">): RGB => { const s = k01((hell(c) - 0.01) / 0.03); return c.map((x, i) => bildton(Math.min(0.98, x * F.gesicht[i] + F.schleier[i] * s * (1 - hell(c))))) as RGB; };
