// Kamera nach Plan (docs/REGIE.md, Abschnitt Kamera). Nur was im Plan steht, bewegt sich: keine Drehtabelle, kein automatischer
// Zoom, kein Wackeln. Eine Liste von Schritten ergibt zu jedem Bild genau eine Kamera, unabhängig davon, welches Bild vorher
// berechnet wurde. Schritte dürfen sich überlagern (vor + zoom = Dolly-Zoom). Hart geschnitten wird nur zwischen Einstellungen.
import { type Cam, type V3, type ShotRow, ease, glide, lerp3 } from "./room";
import type { Anker } from "./regie";

export type Punkt = string | V3;
/** Name eines Winkels aus der Bibliothek oder eine eigene Kamera */
export type Bild = string | { pos: V3; look: Punkt; fov: number; roll?: number; focus?: Punkt; blur?: number };
export type Kurve = "linear" | "weich" | "ausklang" | "anlauf" | "feder" | "impuls";
export type Schritt = {
  /** Ausgangsbild, nur im ersten Schritt */ von?: Bild;
  /** zu einem anderen Bild fahren */ zu?: Bild;
  /** Fahrten in Metern: vor (+) / zurück (-) auf den Blickpunkt zu, seit nach rechts, hoch nach oben */ vor?: number; seit?: number; hoch?: number;
  /** Drehen auf der Stelle in Grad: schwenk nach rechts, neigen nach oben */ schwenk?: number; neigen?: number;
  /** um den Blickpunkt herum in Grad: kreis nach rechts, heben nach oben */ kreis?: number; heben?: number;
  /** Zielwerte: Bildwinkel in Grad, Schräglage in Grad */ zoom?: number; rolle?: number;
  /** Schärfe auf einen Punkt ziehen, Stärke der Unschärfe */ schaerfe?: Punkt; unschaerfe?: number;
  /** Blick folgt einem Punkt; mit: die Kamera fährt mit */ folgen?: Punkt; mit?: boolean;
  /** kurzer Stoß bei einem Treffer, 1 = deutlich */ stoss?: number;
  /** Bewegungsunschärfe während des Schritts (Reißschwenk) */ wisch?: boolean;
  /** Beginn (sonst Anfang der Einstellung), Länge in Bildern oder Ende (sonst Ende der Einstellung) */ ab?: Anker; dauer?: number; bis?: Anker;
  /** Verlauf, sonst weich */ kurve?: Kurve;
};
const FELDER = ["von", "zu", "vor", "seit", "hoch", "schwenk", "neigen", "kreis", "heben", "zoom", "rolle", "schaerfe", "unschaerfe", "folgen", "mit", "stoss", "wisch", "ab", "dauer", "bis", "kurve"];
const ZAHLEN = ["vor", "seit", "hoch", "schwenk", "neigen", "kreis", "heben", "zoom", "rolle", "unschaerfe", "stoss"] as const;
/** impuls geht hin und wieder zurück, feder schwingt einmal leicht über und setzt sich */
export const KURVEN: Record<Kurve, (u: number) => number> = {
  linear: (u) => u, weich: (u) => glide(u), ausklang: (u) => ease.out(u), anlauf: (u) => u * u * u, feder: (u) => ease.back(u, 1.2), impuls: (u) => (u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2),
};
const STOSS = [1, -0.85, 0.7, -0.5, 0.32, -0.18, 0.08];
export const NAH = 0.25, FOV: [number, number] = [6, 90], STEIL = 86;

export type Stand = { pos: V3; look: V3; fov: number; roll: number; focus: V3 | null; blur: number };
export type Umfeld = {
  a: number; b: number;
  /** kritisch: eine unsichere Zeit ist ein Fehler (Stoß = Treffer) */ zeit: (k: Anker, wo: string, kritisch?: boolean) => number;
  winkel?: (name: string) => { pos: V3; look: V3; fov: number; focus?: V3; blur?: number };
  /** worauf scharf gestellt wird, wenn ein Winkel der Bibliothek nichts sagt (planKameras: das erste Motiv) */ scharf?: Punkt;
  /** Punkt mit Namen auf Bild f */ punkt?: (name: string, f: number) => V3;
};
const G = Math.PI / 180;
const plus = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const minus = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: V3) => Math.hypot(...a);
/** Richtung als Drehwinkel (0 = +z, + = im Uhrzeigersinn von oben gesehen umgekehrt) und Höhe */
const zuWinkel = (d: V3) => ({ r: len(d), az: Math.atan2(d[0], d[2]), el: Math.asin(Math.max(-1, Math.min(1, d[1] / (len(d) || 1)))) });
const vonWinkel = (r: number, az: number, el: number): V3 => [r * Math.cos(el) * Math.sin(az), r * Math.sin(el), r * Math.cos(el) * Math.cos(az)];
/** gleichmäßiger Zoom: gerechnet in Bildgröße, nicht in Grad */
const zoomen = (a: number, b: number, k: number) => (2 * Math.atan(Math.tan((a * G) / 2) ** (1 - k) * Math.tan((b * G) / 2) ** k)) / G;
const tripel = (x: unknown): x is V3 => Array.isArray(x) && x.length === 3 && x.every(Number.isFinite);

/** Kamera einer Einstellung. Wirft mit allen Fehlern auf einmal; geprüft wird jedes Bild der Einstellung. */
export const fahrt = (schritte: Schritt[], U: Umfeld, wo = "Kamera", hinweis: (t: string) => void = () => {}) => {
  const fehler: string[] = [], versuch = <X,>(tu: () => X, sonst: X): X => { try { return tu(); } catch (e) { fehler.push((e as Error).message); return sonst; } };
  const punktVon = (p: Punkt, w: string): ((f: number) => V3) => {
    if (tripel(p)) return () => p;
    if (typeof p !== "string" || !U.punkt) { fehler.push(`${w}: Punkt ${JSON.stringify(p)} ist ungültig`); return () => [0, 0, 0]; }
    versuch(() => U.punkt!(p, U.a), [0, 0, 0] as V3);
    return (f) => U.punkt!(p, f);
  };
  const bildVon = (b: Bild, w: string): ((f: number) => Stand) => {
    if (typeof b === "string") {
      if (!U.winkel) { fehler.push(`${w}: Winkelnamen gibt es nur für Orte der Bibliothek`); return () => ({ pos: [0, 0, 1], look: [0, 0, 0], fov: 40, roll: 0, focus: null, blur: 5 }); }
      // 1.45: so stark zeichnet die Bibliothek ihre Winkel seit jeher (dofOf in room.ts)
      const x = versuch(() => U.winkel!(b), { pos: [0, 0, 1] as V3, look: [0, 0, 0] as V3, fov: 40, focus: undefined as V3 | undefined, blur: 5 });
      const scharf = x.focus || U.scharf === undefined ? null : punktVon(U.scharf, w);
      return (f) => ({ pos: [...x.pos], look: [...x.look], fov: x.fov, roll: 0, focus: x.focus ?? (scharf && scharf(f)), blur: 1.45 * (x.blur ?? 5) });
    }
    if (!tripel(b?.pos) || !Number.isFinite(b?.fov)) { fehler.push(`${w}: braucht pos [x, y, z], look und fov`); return () => ({ pos: [0, 0, 1], look: [0, 0, 0], fov: 40, roll: 0, focus: null, blur: 5 }); }
    const look = punktVon(b.look, w), focus = b.focus === undefined ? null : punktVon(b.focus, w);
    return (f) => ({ pos: [...b.pos], look: [...look(f)], fov: b.fov, roll: b.roll ?? 0, focus: focus && focus(f), blur: b.blur ?? 5 });
  };

  const start = bildVon(schritte[0]?.von ?? "", `${wo}, Schritt 1`);
  type Op = { a: number; b: number; nr: number; wisch: boolean; kurve: (u: number) => number; tu: (s: Stand, k: number, f: number) => Stand };
  const ops: Op[] = [];
  schritte.forEach((s, i) => {
    const w = `${wo}, Schritt ${i + 1}`;
    Object.keys(s).filter((k) => !FELDER.includes(k)).forEach((k) => fehler.push(`${w}: Feld „${k}“ gibt es nicht (${FELDER.join(", ")})`));
    ZAHLEN.filter((k) => s[k] !== undefined && !Number.isFinite(s[k])).forEach((k) => fehler.push(`${w}: ${k} ist keine Zahl`));
    if (!i && s.von === undefined) fehler.push(`${w}: „von“ fehlt, womit beginnt das Bild?`);
    if (i && s.von !== undefined) fehler.push(`${w}: „von“ geht nur im ersten Schritt. Hart schneiden heißt: neue Einstellung`);
    if (s.kurve !== undefined && !Object.hasOwn(KURVEN, s.kurve)) fehler.push(`${w}: Kurve „${s.kurve}“ gibt es nicht (${Object.keys(KURVEN).join(", ")})`);
    if (s.dauer !== undefined && (!Number.isInteger(s.dauer) || s.dauer < 1)) fehler.push(`${w}: dauer muss eine ganze Zahl ab 1 sein`);
    if (s.dauer !== undefined && s.bis !== undefined) fehler.push(`${w}: dauer oder bis, nicht beides`);
    if (s.zoom !== undefined && (s.zoom < FOV[0] || s.zoom > FOV[1])) fehler.push(`${w}: zoom ${s.zoom} liegt außerhalb ${FOV[0]} bis ${FOV[1]} Grad`);
    const tut = FELDER.slice(1, 16).filter((k) => k !== "mit" && s[k as keyof Schritt] !== undefined);
    if (!tut.length) { if (i) fehler.push(`${w}: tut nichts`); return; }
    const a = s.ab === undefined ? U.a : versuch(() => U.zeit(s.ab!, w, !!s.stoss), U.a);
    const b = s.bis !== undefined ? versuch(() => U.zeit(s.bis!, `${w}, bis`), U.b) : a + (s.dauer ?? (s.stoss !== undefined && tut.length === 1 ? STOSS.length : s.folgen !== undefined && tut.length === 1 ? (a > U.a ? 12 : 0) : U.b - a));
    if (a < U.a || a >= U.b) fehler.push(`${w}: beginnt bei Bild ${a}, die Einstellung geht von ${U.a} bis ${U.b}`);
    else if (b < a) fehler.push(`${w}: endet (Bild ${b}) vor dem Beginn (Bild ${a})`);
    else if (b > U.b && tut.some((k) => k !== "stoss")) hinweis(`${w}: Bewegung wird vom Schnitt bei Bild ${U.b} abgebrochen (sie bräuchte bis ${b})`);
    const zu = s.zu === undefined ? null : bildVon(s.zu, w), schaerfe = s.schaerfe === undefined ? null : punktVon(s.schaerfe, w), folgen = s.folgen === undefined ? null : punktVon(s.folgen, w);
    const grundlage = (k: number, l: number, m: number) => k + (l - k) * m;
    ops.push({ a, b, nr: i, wisch: !!s.wisch, kurve: KURVEN[s.kurve ?? "weich"] ?? glide, tu: (st, k, f) => {
      let { pos, look, fov, roll, focus, blur } = st;
      if (zu) {
        const z = zu(f), fo = k <= 0 ? focus : k >= 1 ? z.focus : focus || z.focus ? lerp3(focus ?? look, z.focus ?? z.look, k) : null;
        pos = lerp3(pos, z.pos, k); look = lerp3(look, z.look, k); fov = zoomen(fov, z.fov, k); roll = grundlage(roll, z.roll, k); blur = grundlage(blur, z.blur, k); focus = fo;
      }
      if (folgen) { const p = folgen(f); if (s.mit) pos = plus(pos, minus(p, folgen(a)), k); look = lerp3(look, p, k); }
      if (s.kreis || s.heben) { const d = zuWinkel(minus(pos, look)); pos = plus(look, vonWinkel(d.r, d.az + (s.kreis ?? 0) * G * k, d.el + (s.heben ?? 0) * G * k)); }
      if (s.schwenk || s.neigen) { const d = zuWinkel(minus(look, pos)); look = plus(pos, vonWinkel(d.r, d.az - (s.schwenk ?? 0) * G * k, d.el + (s.neigen ?? 0) * G * k)); }
      if (s.vor) { const d = minus(look, pos); pos = plus(pos, d, (s.vor * k) / (len(d) || 1)); }
      if (s.seit) { const d = minus(look, pos), h = Math.hypot(d[0], d[2]) || 1, r: V3 = [-d[2] / h, 0, d[0] / h]; pos = plus(pos, r, s.seit * k); look = plus(look, r, s.seit * k); }
      if (s.hoch) { pos = plus(pos, [0, s.hoch * k, 0]); look = plus(look, [0, s.hoch * k, 0]); }
      if (s.zoom !== undefined) fov = zoomen(fov, s.zoom, k);
      if (s.rolle !== undefined) roll = grundlage(roll, s.rolle, k);
      if (schaerfe) focus = lerp3(focus ?? look, schaerfe(f), k);
      if (s.unschaerfe !== undefined) blur = grundlage(blur, s.unschaerfe, k);
      const n = f - a;
      if (s.stoss && n >= 0 && n < STOSS.length) { const x = STOSS[Math.floor(n)] * s.stoss, d = len(minus(look, pos)); roll += 0.35 * x; pos = plus(pos, [0, 0.006 * d * x, 0]); look = plus(look, [0, 0.006 * d * x, 0]); }
      return { pos, look, fov, roll, focus, blur };
    } });
  });
  if (fehler.length) throw new Error(fehler.join("\n"));
  ops.sort((x, y) => x.a - y.a || x.nr - y.nr);
  const fortschritt = (o: Op, f: number) => o.kurve(o.b > o.a ? Math.max(0, Math.min(1, (f - o.a) / (o.b - o.a))) : 1);
  const stand = (f: number): Stand => ops.reduce((s, o) => (f >= o.a ? o.tu(s, fortschritt(o, f), f) : s), start(f));
  let davor: V3 | null = null;
  for (let f = U.a; f < U.b && !fehler.length; f++) {
    const s = stand(f), d = minus(s.look, s.pos), hoehe = Math.abs(zuWinkel(d).el) / G;
    if (![...s.pos, ...s.look, s.fov, s.roll, s.blur, ...(s.focus ?? [])].every(Number.isFinite)) fehler.push(`${wo}: ungültige Zahl auf Bild ${f}`);
    else if (len(d) < NAH) fehler.push(`${wo}: Kamera erreicht auf Bild ${f} ihren Blickpunkt (${len(d).toFixed(2)} m, mindestens ${NAH}). Kürzer fahren, oder mit kreis herum`);
    else if (davor && d[0] * davor[0] + d[1] * davor[1] + d[2] * davor[2] < 0) fehler.push(`${wo}: Blick kippt auf Bild ${f} um mehr als 90 Grad, die Kamera fährt durch ihren Blickpunkt oder dreht zu schnell`);
    else if (hoehe > STEIL) fehler.push(`${wo}: auf Bild ${f} senkrecht nach ${d[1] > 0 ? "oben" : "unten"} (${hoehe.toFixed(0)} Grad), das Bild würde kippen (höchstens ${STEIL})`);
    else if (s.fov < FOV[0] || s.fov > FOV[1]) fehler.push(`${wo}: Bildwinkel ${s.fov.toFixed(1)} auf Bild ${f} liegt außerhalb ${FOV[0]} bis ${FOV[1]} Grad`);
    davor = d;
  }
  if (fehler.length) throw new Error(fehler.join("\n"));
  const wischt = (f: number) => ops.some((o) => o.wisch && f > o.a && f < o.b);
  return { stand, cam: (f: number): Cam => { const s = stand(f); return { pos: s.pos, look: s.look, fov: s.fov, roll: s.roll * G, whip: wischt(f) }; },
    dof: (f: number) => { const s = stand(f); return { cInf: s.blur, focus: () => s.focus ?? s.look }; } };
};
export type Fahrt = ReturnType<typeof fahrt>;

/** Kameras aller Einstellungen eines Ortes: cam für den Ort (RoomWorld), dof für CodeShort */
export const kameras = (F: Record<number, Fahrt>, shots: Pick<ShotRow, "id">[]) => {
  const da = (id: number) => { if (!F[id]) throw new Error(`Einstellung ${id} (von ${shots.length}) hat an diesem Ort keine Kamera`); return F[id]; };
  return { cam: (id: number, f: number) => da(id).cam(f), dof: (id: number, f: number) => da(id).dof(f) };
};
