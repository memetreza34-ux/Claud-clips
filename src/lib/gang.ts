// Gehen: Füße stehen auf festen Tritten, der Körper folgt ihnen. Hier entsteht nur der Ablauf entlang der Strecke (Meter und Bilder),
// in den Raum stellt ihn src/sets/auftritt.ts. Alles ist eine reine Funktion der Bildnummer.
// Gedanke „fester Tritt im Raum“ wie in WinkLore/ricksclips-style-shorts (MIT); Schrittdauer 9 bis 12 Bilder aus motion.md.
const k01 = (x: number) => Math.max(0, Math.min(1, x)), weich = (x: number) => { const u = k01(x); return u * u * (3 - 2 * u); }, sanft = (x: number) => { const u = k01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const streu = (i: number) => { const x = Math.sin(i * 91.7 + 4.3) * 24634.6345; return (x - Math.floor(x)) * 2 - 1; };

export type Wunsch = { /** Strecke und Beinlänge in Metern */ strecke: number; bein: number; /** Last 0 bis 1 */ schwer: number; /** erstes Bild */ ab: number; /** gewünschte Dauer; sonst aus Bein und Last */ dauer?: number; /** Fuß, der zuerst geht */ erst: 0 | 1; seed?: number };
export type Tritt = { fuss: 0 | 1; /** Ort auf der Strecke, von und nach */ von: number; nach: number; /** hebt ab, setzt auf */ hebt: number; auf: number };
export type Gang = Wunsch & { tritte: Tritt[]; /** Bild, ab dem der Körper wieder ruht */ ende: number; schritt: number; takt: number; knoten: [number, number][] };

/** Zahl, Länge und Takt der Schritte: möglichst nah an dem, was zu Bein und Last passt. Eine vorgegebene Dauer verschiebt beides gemeinsam */
export const planeGang = (w: Wunsch): Gang => {
  const L0 = w.bein * 0.66 * (1 - 0.38 * w.schwer), T0 = 11.5 * Math.sqrt(w.bein / 0.687) * (1 + 0.38 * w.schwer), vor = Math.round(3 + 5 * w.schwer), nach = Math.round(5 + 4 * w.schwer);
  let n = 2, best = Infinity;
  for (let k = 2; k <= 60; k++) { const L = w.strecke / (k - 1.2), T = w.dauer ? (w.dauer - vor - nach) / k : T0, wert = Math.abs(Math.log(L / L0)) + Math.abs(Math.log(Math.max(0.1, T) / T0)); if (wert < best) { best = wert; n = k; } }
  const L = w.strecke / (n - 1.2), takt = w.dauer ? (w.dauer - vor - nach) / n : T0, s = w.seed ?? 1;
  // erster Schritt kürzer und langsamer, letzter holt nur den Fuß nach; dazwischen ist kein Schritt genau wie der andere
  const g = Array.from({ length: n }, (_, i) => (i === 0 ? 1.1 : i === n - 1 ? 1.08 : 1) * (1 + 0.035 * streu(s + i))), gs = g.reduce((a, b) => a + b, 0);
  const l = Array.from({ length: n - 1 }, (_, i) => (i === 0 ? 0.8 : 1) * (1 + 0.04 * streu(s + 40 + i))), ls = l.reduce((a, b) => a + b, 0);
  const orte = [0, 0], zeiten = [w.ab + vor]; let a = 0, b = 0;
  for (let i = 0; i < n; i++) { a += (g[i] / gs) * n * takt; zeiten.push(w.ab + vor + a); if (i < n - 1) { b += (l[i] / ls) * w.strecke; orte.push(b); } else orte.push(w.strecke); }
  const tritte = Array.from({ length: n }, (_, i): Tritt => ({ fuss: ((w.erst + i) % 2) as 0 | 1, von: orte[i], nach: orte[i + 2], hebt: zeiten[i] + (i ? 0.13 : 0) * (zeiten[i + 1] - zeiten[i]), auf: zeiten[i + 1] }));
  tritte.forEach((t, i) => { t.von = i < 2 ? 0 : tritte[i - 2].nach; });
  const ende = zeiten[n] + nach, knoten: [number, number][] = [[w.ab, 0], [zeiten[0], 0.02 * L], ...tritte.slice(0, -1).map((t, i): [number, number] => [t.auf, ((i ? tritte[i - 1].nach : 0) + t.nach) / 2]), [tritte[n - 1].auf, w.strecke - 0.03 * L], [ende, w.strecke]];
  return { ...w, tritte, ende, schritt: L, takt, knoten };
};

/** Körper auf der Strecke: glatt durch die Mitten zwischen den Tritten, ohne Ruck und ohne Rückwärtsgang */
const koerperOrt = ({ knoten: K }: Gang, f: number) => {
  if (f <= K[0][0]) return 0; const e = K[K.length - 1]; if (f >= e[0]) return e[1];
  const i = K.findIndex((k, j) => j > 0 && f < k[0]) - 1, d = (j: number) => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]), v = (j: number) => (j === 0 || j === K.length - 1 ? 0 : (2 * d(j - 1) * d(j)) / (d(j - 1) + d(j) || 1));
  const h = K[i + 1][0] - K[i][0], t = (f - K[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][1] + (t3 - 2 * t2 + t) * h * v(i) + (-2 * t3 + 3 * t2) * K[i + 1][1] + (t3 - t2) * h * v(i + 1);
};

export type FussStand = { /** Ort auf der Strecke, Meter */ s: number; /** Anteil am Weg zur neuen Standstellung, für seitlichen Versatz: 0 Start, 1 Ziel */ rest: number; hoch: number; ferse: number; steht: boolean; /** Zehen: 0 wie am Start, 1 in Laufrichtung, 2 wie am Ziel */ zeh: number };
export type GangStand = { s: number; fuesse: [FussStand, FussStand]; /** wie sehr gerade gegangen wird, 0 bis 1 */ geht: number; /** 1 beim Aufsetzen, 0 beim Vorbeischwingen */ tritt: number; /** Fuß vor (+) oder hinter (-) dem Körper, in halben Schritten */ weit: [number, number] };
export const gangStand = (g: Gang, f: number): GangStand => {
  const s = koerperOrt(g, f), letzte = g.tritte.length - 1;
  const fuss = (i: 0 | 1): FussStand => {
    const eigene = g.tritte.map((t, j) => ({ t, j })).filter((x) => x.t.fuss === i), jetzt = eigene.filter((x) => f >= x.t.hebt).pop(), naechst = eigene.find((x) => f < x.t.hebt);
    const schluss = (j: number) => j >= letzte - 1;
    // Abrollen: Ferse steigt, bevor der Fuß abhebt
    const roll = naechst && naechst.j > 0 ? 30 * (1 - 0.35 * g.schwer) * sanft((f - naechst.t.hebt + 5) / 5) : 0;
    if (!jetzt) return { s: 0, rest: 0, hoch: 0, ferse: roll, steht: true, zeh: 0 };
    const { t, j } = jetzt, q = k01((f - t.hebt) / (t.auf - t.hebt)), ende = schluss(j), zehVon = j < 2 ? 0 : 1, zehNach = ende ? 2 : 1;
    if (q >= 1) return { s: t.nach, rest: ende ? 1 : 0.5, hoch: 0, ferse: Math.max(roll, 0) - (ende && j === letzte ? 0 : 13 * (1 - 0.5 * g.schwer)) * (1 - weich((f - t.auf) / 3)), steht: true, zeh: zehNach };
    const u = sanft(q), ab = 30 * (1 - 0.35 * g.schwer) * (j > 0 ? 1 : 0), hoch = (0.075 - 0.035 * g.schwer) * Math.min(1, (t.nach - t.von) / g.bein + 0.35) * Math.sin(Math.PI * q ** 0.85);
    return { s: t.von + (t.nach - t.von) * u, rest: (j < 2 ? 0 : 0.5) + ((ende ? 1 : 0.5) - (j < 2 ? 0 : 0.5)) * u, hoch, ferse: ab * (1 - weich(q / 0.55)) + (j === letzte ? 0 : -13 * (1 - 0.5 * g.schwer)) * weich((q - 0.55) / 0.45), steht: false, zeh: zehVon + (zehNach - zehVon) * weich(q / 0.8) };
  };
  const fuesse: [FussStand, FussStand] = [fuss(0), fuss(1)], a = g.tritte[0].hebt, b = g.tritte[letzte].auf, geht = weich((f - g.ab) / (a - g.ab + g.takt * 0.6)) * (1 - weich((f - b + g.takt * 0.5) / (g.ende - b + g.takt * 0.5)));
  const i = g.tritte.findIndex((t) => f < t.auf), t = g.tritte[i < 0 ? letzte : i], von = i > 0 ? g.tritte[i - 1].auf : g.tritte[0].hebt, p = k01((f - von) / (t.auf - von));
  return { s, fuesse, geht, tritt: Math.cos(Math.PI * p) ** 2, weit: fuesse.map((x) => Math.max(-1.2, Math.min(1.2, (x.s - s) / (g.schritt / 2)))) as [number, number] };
};

/** Körper unter plötzlicher Last: gibt nach, schwingt einmal über, trägt dann. Beginnt ohne Ruck */
export const nachgeben = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-t / 7) * (Math.cos(0.36 * t) + 0.397 * Math.sin(0.36 * t)));
