// Regie: ein Plan (projects/<name>/shots.json, "fassung": 2) wird zu Bildnummern. Handbuch: docs/REGIE.md.
// Reihenfolge: Sprachzeiten -> Ereignisse -> Einstellungen. Es gibt keine zweite Uhr: Alle Zeiten kommen aus lines.json und
// words.json, alle Werkzeuge (auch Python, über scripts/export_shots.mjs) lesen das Ergebnis von hier.
// Intervalle sind immer [a, b): a gehört dazu, b nicht mehr. Pläne ohne "fassung" laufen unverändert über makeTiming.
import type { SzenenLicht } from "./look";
import { FPS, type Line, type Shot, type Word, strip } from "./timing";

/** Ein Zeitpunkt. Text = Name eines Ereignisses (dessen Beginn). Sonst genau ein Bezug, dazu `plus` in Bildern.
 *  Zeilen zählen ab 0 wie "lines" und lines.json, `nr` (welches Vorkommen) ab 1. */
export type Anker = string | {
  /** Zeile: Beginn, mit `ende` ihr Ende, mit `wort` das Wort darin */ zeile?: number;
  /** mit `wort`: das Wort irgendwo in den Zeilen dieser Szene */ szene?: string;
  /** Sprechgruppe, zu der diese Zeile gehört: Beginn oder `ende` */ gruppe?: number;
  /** Pause nach dieser Zeile: Beginn oder `ende` (= Beginn der nächsten Zeile) */ pause?: number;
  /** Ende eines Ereignisses (Beginn plus Dauer) */ nach?: string;
  /** feste Stelle im Film; gilt nur für diese Aufnahme */ bild?: number; sekunde?: number;
  wort?: string; nr?: number; ende?: boolean; plus?: number;
  /** geprüfte Stelle für den Fall, dass die Wortzeit unsicher ist */ ersatz?: Anker;
};
export type Ereignis = {
  ab: Anker; /** Länge in Bildern */ dauer?: number; /** oder: Ende als Zeitpunkt */ bis?: Anker;
  /** Bild und Ton müssen genau sitzen: unsichere Wortzeiten sind dann ein Fehler */ treffer?: boolean;
  was?: string; /** neuer Zustand von Gegenständen, gilt ab Ende des Ereignisses */ setzt?: Record<string, string>;
  ton?: TonPlan; /** warum ein Zustand zurückgeht */ grund?: string;
};
export type Szene = { zeilen?: [number, number] } & Partial<Record<Notiz, string>>;
export type RegieShot = {
  /** Beginn: `ab`, oder kurz `lines` (Beginn der ersten genannten Zeile). Das Ende ist immer der Beginn der nächsten Einstellung. */
  lines?: number[]; ab?: Anker; szene?: string; place: string; light?: string;
  /** Look und Licht, geprüft in src/lib/look.ts */ look?: string; licht?: SzenenLicht;
  /** dieselbe Bühne wie die Einstellung davor (Figuren, Effekte, Licht laufen weiter), nur eine andere Kamera */ weiter?: boolean;
  uebergang?: "schnitt" | { blende: number }; /** Zustände, die am Anfang der Einstellung zu sehen sind */ zustand?: Record<string, string>;
  blick?: Record<string, Seite>; richtung?: Record<string, Seite>; /** Hinweise, die hier Absicht sind */ bewusst?: string[];
  /** gewolltes stehendes Bild, gilt für Vor- und Endprüfung */ ruhe?: RuhePlan[]; /** wichtige Griffe: wer tut womit was (scripts/kontakte_pruefen.mjs) */ handlungen?: HandlungPlan[];
} & Partial<Record<Notiz, string>>;
export type Seite = "links" | "rechts";
export type RuhePlan = { ab: Anker; dauer: number; grund: string };
/** Eine Handlung, die stimmen muss. Kontakt von `ab` an, `dauer` Bilder lang */
export type HandlungPlan = {
  wer: string; hand: Seite; ab: Anker; dauer: number; /** Punkt am gehaltenen Ding, "schluesselbund.bart". Fehlt er, berührt die Hand selbst */ mit?: string;
  /** Ziel: Ding, Körperteil oder Punkt im Raum */ an: string | [number, number, number]; /** erlaubter Abstand in Metern (0,04) */ weit?: number;
  /** wohin das Ding zeigen muss, vom Griff zum Kontaktpunkt */ richtung?: [number, number, number]; /** Kontakt darf verdeckt oder außerhalb sein */ unsichtbar?: true;
  /** Stand eines Dings zu Beginn und am Ende: {"vertrag.zug": 0} */ vorher?: Record<string, number>; nachher?: Record<string, number>;
};
/** Punkt im Raum für Kamera und Bildprüfung, in Metern. weg: von Stelle zu Stelle, davor und danach steht er. */
export type PunktPlan = { pos?: [number, number, number]; weg?: { ab: Anker; pos: [number, number, number] }[]; /** Breite, Höhe, Tiefe um den Punkt */ groesse?: [number, number, number] };
export type RegiePlan = {
  fassung?: number; /** Look-Profil (docs/LICHT.md) */ look?: string; /** Untertitel anders als gesprochen (docs/UNTERTITEL.md) */ schreibweise?: Record<string, string>; vorlauf?: number; ende?: Anker; zustaende?: Record<string, string>;
  szenen?: Record<string, Szene>; ereignisse?: Record<string, Ereignis>; punkte?: Record<string, PunktPlan>; shots: RegieShot[];
};
/** redaktionelle Notizen, alle freiwillig */
export const NOTIZEN = ["zweck", "blickwinkel", "motiv", "handlung", "vorher", "nachher", "schwerpunkt", "frage", "reaktion", "bildton", "anschluss", "notiz"] as const;
export type Notiz = (typeof NOTIZEN)[number];
export const BEWUSST = ["achse", "anschnitt", "sprung", "zustand", "bewegung", "kurz", "blende", "drehung", "naehe", "licht", "unschaerfe", "leere", "verdeckt"];

const BEZUG = ["zeile", "szene", "gruppe", "pause", "nach", "bild", "sekunde"] as const;
const ERLAUBT = {
  plan: ["fassung", "look", "vorlauf", "ende", "zustaende", "szenen", "ereignisse", "shots", "people", "bewegung", "raumfest", "figuren", "klang", "schreibweise", "punkte", "raender"],
  anker: [...BEZUG, "wort", "nr", "ende", "plus", "ersatz"],
  ereignis: ["ab", "dauer", "bis", "treffer", "was", "setzt", "ton", "grund"], ton: ["sfx", "gain", "pan", "plus", "raum", "trifft", "dauer"], szene: ["zeilen", ...NOTIZEN],
  shot: ["lines", "ab", "szene", "place", "light", "uebergang", "zustand", "blick", "richtung", "bewusst", ...NOTIZEN,
    "ruhe", "handlungen", "reaktionen", "lesen", "weiter", "mood", "ambience", "kamera", "cast", "requisiten", "crowd", "fx", "text", "motive", "look", "licht"],
};
/** Kamera-Automatik alter Pläne; in Fassung 2 wird jede Bewegung als Schritt in `kamera` geplant */
const ALT: Record<string, string> = { cam: "kamera", beats: "kamera", punch: "kamera: zoom", kick: "kamera: stoss" };
export const LICHT = ["day", "golden", "night", "warm"] as const;
const BUEHNE = ["cast", "requisiten", "crowd", "fx", "text", "light"] as const;
const bild = (s: number) => Math.round(s * FPS);
const ganz = (x: unknown): x is number => Number.isInteger(x);

type Punkt = { f: number; unsicher?: string };
/** unsicher gehört zu a, unsicherEnde zu b: Nur wer den jeweiligen Zeitpunkt benutzt, ist davon betroffen */
export type Zeitpunkt = { name: string; a: number; b: number; unsicher?: string; unsicherEnde?: string; treffer: boolean };
/** raum, trifft, dauer: nur mit „klang“ im Plan (docs/KLANG.md) */
export type TonPlan = { sfx: string; gain?: number; pan?: number; plus?: number; raum?: string; trifft?: "spitze" | "anfang"; dauer?: number };
export type Ton = { ereignis: string; bild: number } & Omit<TonPlan, "plus">;

export const regie = (lines: (Line & { gruppe?: number; unsicher?: { grund: string } })[], words: (Word & { unsicher?: { grund: string } })[], plan: RegiePlan) => {
  if (plan.fassung === undefined) throw new Error('regie: Plan ohne "fassung": 2. Alte Pläne laufen über makeTiming (src/lib/timing.ts)');
  const fehler: string[] = [], hinweise: string[] = [];
  const f0 = (t: string) => { if (!fehler.includes(t)) fehler.push(t); }, h0 = (t: string) => { if (!hinweise.includes(t)) hinweise.push(t); };
  const halt = () => { if (fehler.length) throw new Error("shots.json, Regie:\n" + fehler.join("\n")); };
  const felder = (wo: string, o: object, erlaubt: readonly string[]) => Object.keys(o).filter((k) => !erlaubt.includes(k)).forEach((k) => f0(`${wo}: Feld „${k}“ gibt es nicht${ALT[k] ? ` (jetzt: ${ALT[k]})` : ""}`));

  if (plan.fassung !== 2) f0(`fassung ${plan.fassung} gibt es nicht (nur 2)`);
  if (!lines.length || !plan.shots?.length) f0(lines.length ? "keine Einstellungen" : "lines.json ist leer");
  halt();
  felder("Plan", plan, ERLAUBT.plan);
  // Wörter gehören der Reihe nach zu ihren Zeilen. Passt der Text nicht, stammen die Zeiten aus einer anderen Aufnahme.
  const soll = lines.flatMap((l, z) => l.text.split(/\s+/).filter(Boolean).map((w) => ({ w, z })));
  const schief = soll.findIndex((x, i) => words[i]?.w !== x.w);
  if (soll.length !== words.length || schief >= 0) f0(`words.json passt nicht zu lines.json (${schief >= 0 ? `„${words[schief]?.w}“ statt „${soll[schief].w}“` : `${words.length} statt ${soll.length} Wörter`}): scripts/words.py`);
  lines.forEach((l, i) => { if (!(l.start >= 0 && l.end >= l.start)) f0(`Zeile ${i} hat keine gültige Zeit`); });
  words.forEach((x, i) => { if (!Number.isFinite(x.s) || (i && x.s < words[i - 1].s)) f0(`Wort ${i} („${x.w}“) hat keine gültige Zeit`); });
  for (const k of Object.keys(plan.schreibweise ?? {})) if (!words.some((w) => w.w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "") === k)) f0(`schreibweise: „${k}“ wird nicht gesprochen (Groß- und Kleinschreibung zählt)`);
  const VOR = plan.vorlauf ?? 0;
  if (!ganz(VOR) || VOR < 0) f0(`vorlauf muss eine ganze Zahl ab 0 sein (Bilder), ist ${VOR}`);
  halt();

  const zeit = (s: number) => bild(s) + VOR;
  const SPRACHENDE = Math.ceil(lines[lines.length - 1].end * FPS) + VOR;
  const zeileDa = (n: unknown, wo: string) => (ganz(n) && lines[n] ? true : (f0(`${wo}: Zeile ${n} gibt es nicht (0 bis ${lines.length - 1})`), false));
  const inZeilen = (von: number, bis: number, wort: string) => soll.flatMap((x, i) => (x.z >= von && x.z <= bis && strip(words[i].w) === strip(wort) ? [i] : []));
  for (const [n, s] of Object.entries(plan.szenen ?? {})) {
    felder(`Szene ${n}`, s, ERLAUBT.szene);
    if (s.zeilen && (!(s.zeilen.length === 2) || !lines[s.zeilen[0]] || !lines[s.zeilen[1]] || s.zeilen[0] > s.zeilen[1])) f0(`Szene ${n}: zeilen [von, bis] ungültig: [${s.zeilen}]`);
  }
  halt();

  // ---------- Zeitpunkte ----------
  const EV = plan.ereignisse ?? {}, fertig = new Map<string, Zeitpunkt | null>();
  const ereignis = (name: string, wo: string, weg: string[]): Zeitpunkt | null => {
    if (!Object.hasOwn(EV, name)) { f0(`${wo}: Ereignis „${name}“ gibt es nicht${Object.keys(EV).length ? ` (da: ${Object.keys(EV).join(", ")})` : ""}`); return null; }
    if (weg.includes(name)) { f0(`Kreis: ${[...weg.slice(weg.indexOf(name)), name].join(" -> ")}. Einer davon braucht einen Bezug zur Sprache`); return null; }
    if (fertig.has(name)) return fertig.get(name)!;
    const e = EV[name], hier = `Ereignis ${name}`, w2 = [...weg, name];
    felder(hier, e, ERLAUBT.ereignis); if (e.ton) felder(`${hier}, ton`, e.ton, ERLAUBT.ton);
    if (e.dauer !== undefined && e.bis !== undefined) f0(`${hier}: dauer oder bis, nicht beides`);
    if (e.dauer !== undefined && (!ganz(e.dauer) || e.dauer < 1)) f0(`${hier}: dauer muss eine ganze Zahl ab 1 sein`);
    const a = punkt(e.ab, hier, !!(e.treffer || e.ton), w2), b = e.bis === undefined ? a && { ...a, f: a.f + (e.dauer ?? 0) } : punkt(e.bis, `${hier}, bis`, false, w2);
    const z = a && b ? { name, a: a.f, b: b.f, treffer: !!e.treffer, ...(a.unsicher ? { unsicher: a.unsicher } : {}), ...(b.unsicher ? { unsicherEnde: b.unsicher } : {}) } : null;
    if (z && z.b < z.a) f0(`${hier}: endet (Bild ${z.b}) vor seinem Beginn (Bild ${z.a})`);
    fertig.set(name, z);
    return z;
  };
  /** Zeilenende: am Ende einer Sprechgruppe ist es das Ende der Aufnahme, sonst nur so sicher wie das letzte Wort (words.py) */
  const endeVon = (n: number): { unsicher?: { grund: string } } => {
    const l = lines[n], nach = lines[n + 1];
    if (!nach || (l.gruppe !== undefined && nach.gruppe !== l.gruppe)) return {};
    return { unsicher: words[soll.map((x) => x.z).lastIndexOf(n)]?.unsicher ?? (nach.unsicher?.grund === "ohne Pause" ? nach.unsicher : undefined) };
  };
  const roh = (k: Exclude<Anker, string>, wo: string, weg: string[]): Punkt | null => {
    const art = BEZUG.filter((x) => k[x] !== undefined);
    if (art.length !== 1) { f0(`${wo}: genau ein Bezug nötig (${BEZUG.join(", ")}), da: ${art.join(", ") || "keiner"}`); return null; }
    const uns = (x: { unsicher?: { grund: string } }, was: string) => (x.unsicher ? { unsicher: `${was} (${x.unsicher.grund})` } : {});
    if (k.wort !== undefined) {
      let von: number, bis: number;
      if (art[0] === "zeile") { if (!zeileDa(k.zeile, wo)) return null; von = bis = k.zeile!; }
      else if (art[0] === "szene") {
        const s = plan.szenen?.[k.szene!];
        if (!s?.zeilen) { f0(`${wo}: Szene „${k.szene}“ ${s ? "hat keine Zeilen" : "gibt es nicht"}`); return null; }
        [von, bis] = s.zeilen;
      } else { f0(`${wo}: „wort“ geht nur mit zeile oder szene`); return null; }
      const ort = art[0] === "zeile" ? `Zeile ${k.zeile}` : `Szene ${k.szene}`, da = inZeilen(von, bis, k.wort);
      if (!da.length) { f0(`${wo}: Wort „${k.wort}“ steht nicht in ${ort}`); return null; }
      if (k.nr === undefined && da.length > 1) { f0(`${wo}: „${k.wort}“ steht ${da.length}-mal in ${ort}, bitte nr angeben (1 bis ${da.length})`); return null; }
      const i = da[(k.nr ?? 1) - 1];
      if (i === undefined) { f0(`${wo}: „${k.wort}“ Nr. ${k.nr} gibt es nicht in ${ort} (${da.length} Vorkommen)`); return null; }
      return { f: zeit(k.ende ? words[i].e : words[i].s), ...uns(words[i], `Wort „${k.wort}“`) };
    }
    if (k.nr !== undefined) f0(`${wo}: „nr“ geht nur mit wort`);
    if (art[0] === "szene") { f0(`${wo}: szene braucht ein wort`); return null; }
    const zl = (n: number, ende?: boolean) => ({ f: zeit(ende ? lines[n].end : lines[n].start), ...(ende ? uns(endeVon(n), `Ende von Zeile ${n}`) : uns(lines[n], `Beginn von Zeile ${n}`)) });
    if (art[0] === "zeile") return zeileDa(k.zeile, wo) ? zl(k.zeile!, k.ende) : null;
    if (art[0] === "pause") {
      if (!zeileDa(k.pause, wo)) return null;
      if (k.pause! + 1 >= lines.length) { f0(`${wo}: nach der letzten Zeile gibt es keine Pause. Den Schluss legt „ende“ im Plan fest`); return null; }
      return k.ende ? zl(k.pause! + 1) : zl(k.pause!, true);
    }
    if (art[0] === "gruppe") {
      if (!zeileDa(k.gruppe, wo)) return null;
      const g = lines[k.gruppe!].gruppe;
      if (g === undefined) { f0(`${wo}: lines.json kennt keine Sprechgruppen (Aufnahme von früher), bitte zeile benutzen`); return null; }
      const drin = lines.flatMap((l, i) => (l.gruppe === g ? [i] : []));
      return k.ende ? zl(drin[drin.length - 1], true) : zl(drin[0]);
    }
    if (k.ende) f0(`${wo}: „ende“ passt nicht zu ${art[0]}`);
    if (art[0] === "nach") { const e = ereignis(k.nach!, wo, weg); return e && { f: e.b, ...(e.unsicherEnde ? { unsicher: e.unsicherEnde } : {}) }; }
    const v = art[0] === "bild" ? k.bild! : k.sekunde! * FPS;
    if (!(v >= 0) || (art[0] === "bild" && !ganz(v))) { f0(`${wo}: ${art[0]} ${k[art[0]]} ist ungültig`); return null; }
    h0(`${wo}: feste Stelle (${art[0]} ${k[art[0]]}) wandert bei einer neuen Aufnahme nicht mit`);
    return { f: Math.round(v) };
  };
  /** kritisch: Schnitt oder Treffer. Eine unsichere Wortzeit ist dann ein Fehler, außer `ersatz` nennt eine geprüfte Stelle. */
  const punkt = (k: Anker, wo: string, kritisch: boolean, weg: string[] = []): Punkt | null => {
    let p: Punkt | null;
    if (typeof k === "string") { const e = ereignis(k, wo, weg); p = e && { f: e.a, ...(e.unsicher ? { unsicher: e.unsicher } : {}) }; }
    else if (k && typeof k === "object") {
      felder(wo, k, ERLAUBT.anker);
      if (k.plus !== undefined && !ganz(k.plus)) f0(`${wo}: plus muss eine ganze Zahl sein (Bilder)`);
      p = roh(k, wo, weg);
      if (p?.unsicher && k.ersatz !== undefined) p = punkt(k.ersatz, `${wo}, ersatz`, true, weg);
      else if (p) p = { ...p, f: p.f + (k.plus ?? 0) };
    } else { f0(`${wo}: Zeitpunkt fehlt`); return null; }
    if (p?.unsicher) (kritisch ? f0 : h0)(`${wo}: ${p.unsicher} hat keine sichere Zeit${kritisch ? ", bitte anhören und mit „ersatz“ eine geprüfte Stelle nennen" : ""}`);
    return p;
  };
  const EREIGNISSE = Object.keys(EV).map((n) => ereignis(n, `Ereignis ${n}`, [])).filter((x): x is Zeitpunkt => !!x);

  // ---------- Ende und Einstellungen ----------
  const ende = plan.ende === undefined ? null : punkt(plan.ende, "ende", true);
  const TOTAL = ende ? ende.f : SPRACHENDE + 10;
  if (ende && TOTAL < SPRACHENDE) f0(`ende (Bild ${TOTAL}) liegt vor dem Ende der Sprache (Bild ${SPRACHENDE})`);
  const a = plan.shots.map((s, i) => {
    const wo = `Einstellung ${i + 1}`;
    felder(wo, s, ERLAUBT.shot);
    if (!s.place) f0(`${wo}: place fehlt`);
    if (s.szene !== undefined && !plan.szenen?.[s.szene]) f0(`${wo}: Szene „${s.szene}“ gibt es nicht`);
    (s.bewusst ?? []).filter((x) => !BEWUSST.includes(x)).forEach((x) => f0(`${wo}: bewusst „${x}“ gibt es nicht (${BEWUSST.join(", ")})`));
    if (s.lines && s.ab !== undefined) f0(`${wo}: lines oder ab, nicht beides`);
    s.lines?.forEach((n) => zeileDa(n, wo));
    if (i && !s.lines?.length && s.ab === undefined) { f0(`${wo}: Beginn fehlt (ab oder lines)`); return null; }
    if (!i && s.ab === undefined) return 0;
    if (!i && s.lines) return 0;
    if (s.lines && !lines[s.lines[0]]) return null;
    const p = punkt(s.ab ?? { zeile: s.lines![0] }, wo, true);
    if (!i && p && p.f !== 0) f0(`${wo}: der Film beginnt immer bei Bild 0, nicht bei ${p.f}`);
    return p?.f ?? null;
  });
  halt();
  const st = a as number[];
  st.forEach((x, i) => {
    if (i && x <= st[i - 1]) f0(`Einstellung ${i + 1} beginnt bei Bild ${x}, Einstellung ${i} aber erst bei ${st[i - 1]}: Reihenfolge prüfen`);
    if (x >= TOTAL) f0(`Einstellung ${i + 1} beginnt bei Bild ${x}, der Film endet bei ${TOTAL}: „ende“ im Plan verlängern`);
  });
  EREIGNISSE.forEach((e) => {
    if (e.a < 0 || e.a >= TOTAL) f0(`Ereignis ${e.name} liegt bei Bild ${e.a}, der Film geht von 0 bis ${TOTAL}: „ende“ im Plan verlängern`);
    else if (e.b > TOTAL) h0(`Ereignis ${e.name} ist beim Filmende (Bild ${TOTAL}) noch nicht fertig (Bild ${e.b})`);
  });
  const TOENE: Ton[] = EREIGNISSE.filter((e) => EV[e.name].ton).map((e) => { const { plus = 0, ...t } = EV[e.name].ton!; return { ereignis: e.name, bild: e.a + plus, ...t }; });
  TOENE.forEach((t) => { if (!t.sfx) f0(`Ereignis ${t.ereignis}: ton braucht sfx`); if (!ganz(t.bild) || t.bild < 0 || t.bild >= TOTAL) f0(`Ereignis ${t.ereignis}: Ton liegt außerhalb des Films (Bild ${t.bild})`); });
  halt();
  const b = (i: number) => st[i + 1] ?? TOTAL;
  const wf = words.map((x) => zeit(x.s));
  const wortIn = (von: number, bis: number) => words.flatMap((_, i) => (wf[i] >= von && wf[i] < bis ? [i] : []));
  const SHOTS: Shot[] = st.map((x, i) => ({ id: i + 1, a: x, b: b(i), lines: [...new Set(wortIn(x, b(i)).map((n) => soll[n].z))] }));

  // ---------- Bühne und Licht: `weiter` übernimmt beides von der Einstellung davor ----------
  const QUELLE: number[] = [], LICHTER: (typeof LICHT)[number][] = [];
  plan.shots.forEach((s, i) => {
    const wo = `Einstellung ${i + 1}`, vor = plan.shots[i - 1];
    if (s.weiter) {
      if (!vor || vor.place !== s.place) f0(`${wo}: weiter geht nur am selben Ort wie die Einstellung davor`);
      BUEHNE.filter((k) => (s as Record<string, unknown>)[k] !== undefined).forEach((k) => f0(`${wo}: ${k} kommt mit weiter von der Einstellung davor. Änderungen dort über "@ereignis" eintragen`));
    }
    if (s.light !== undefined && !(LICHT as readonly string[]).includes(s.light)) f0(`${wo}: light „${s.light}“ gibt es nicht (${LICHT.join(", ")})`);
    QUELLE.push(s.weiter && i ? QUELLE[i - 1] : i + 1);
    LICHTER.push(s.weiter && i ? LICHTER[i - 1] : ((s.light ?? "warm") as (typeof LICHT)[number]));
  });
  // ---------- Punkte ----------
  const orte: Record<string, { f: number; pos: [number, number, number] }[]> = {};
  const drei = (x: unknown) => Array.isArray(x) && x.length === 3 && x.every(Number.isFinite);
  for (const [n, p] of Object.entries(plan.punkte ?? {})) {
    const wo = `Punkt ${n}`; felder(wo, p, ["pos", "weg", "groesse"]);
    if ((p.pos === undefined) === (p.weg === undefined)) { f0(`${wo}: braucht pos oder weg`); continue; }
    if (p.groesse && !drei(p.groesse)) f0(`${wo}: groesse ist [Breite, Höhe, Tiefe]`);
    if (![p.pos, ...(p.weg ?? []).map((x) => x.pos)].filter((x) => x !== undefined).every(drei) || p.weg?.length === 0) { f0(`${wo}: jede Stelle braucht [x, y, z]`); continue; }
    orte[n] = p.pos ? [{ f: 0, pos: p.pos }] : p.weg!.map((x, i) => ({ f: punkt(x.ab, `${wo}, Stelle ${i + 1}`, false)?.f ?? i, pos: x.pos }));
    orte[n].forEach((x, i, w) => { if (i && x.f <= w[i - 1].f) f0(`${wo}: Stelle ${i + 1} (Bild ${x.f}) liegt nicht nach Stelle ${i} (Bild ${w[i - 1].f})`); });
  }
  /** Stelle eines Punkts auf Bild f */
  const ortVon = (n: string, f: number): [number, number, number] => {
    const w = orte[n]; if (!w) throw new Error(`Punkt „${n}“ gibt es nicht${Object.keys(orte).length ? ` (da: ${Object.keys(orte).join(", ")})` : ""}`);
    let i = 0; while (i + 1 < w.length && f >= w[i + 1].f) i++;
    const x = w[i], y = w[i + 1]; if (!y || f <= x.f) return [...x.pos];
    const u = (f - x.f) / (y.f - x.f); return x.pos.map((v, k) => v + (y.pos[k] - v) * u) as [number, number, number];
  };

  // ---------- Blenden ----------
  const BLENDEN: Record<number, number> = {};
  plan.shots.forEach((s, i) => {
    const u = s.uebergang, id = i + 1;
    if (u === undefined || u === "schnitt") return;
    const d = typeof u === "object" && u ? u.blende : NaN;
    if (!ganz(d) || d < 1 || d > 60) { f0(`Einstellung ${id}: uebergang ist "schnitt" oder {"blende": 1 bis 60 Bilder}`); return; }
    if (!i) { f0("Einstellung 1: vor dem ersten Bild gibt es nichts zu überblenden"); return; }
    if (st[i] - d < st[i - 1]) { f0(`Einstellung ${id}: Blende (${d} Bilder) ist länger als Einstellung ${i} (${st[i] - st[i - 1]} Bilder), drei Bilder lägen übereinander`); return; }
    BLENDEN[id] = d;
  });

  // ---------- Zustände und Anschlüsse ----------
  const wechsel: Record<string, { f: number; wert: string; name: string }[]> = {};
  EREIGNISSE.forEach((e) => Object.entries(EV[e.name].setzt ?? {}).forEach(([o, wert]) => (wechsel[o] ??= []).push({ f: e.b, wert, name: e.name })));
  Object.values(wechsel).forEach((w) => w.sort((x, y) => x.f - y.f));
  /** Zustand eines Gegenstands auf Bild f. Hängt nur von f ab, nicht davon, was vorher berechnet wurde. */
  const zustand = (objekt: string, f: number): string | undefined => {
    const w = wechsel[objekt], start = plan.zustaende?.[objekt];
    if (!w && start === undefined) throw new Error(`zustand: „${objekt}“ kommt im Plan nicht vor`);
    return (w ?? []).filter((x) => x.f <= f).pop()?.wert ?? start;
  };
  for (const [o, w] of Object.entries(wechsel)) {
    const war = [plan.zustaende?.[o]];
    for (const x of w) {
      if (x.wert === war[war.length - 1]) h0(`Ereignis ${x.name}: ${o} ist schon „${x.wert}“, es ändert sich nichts`);
      else if (war.includes(x.wert) && !EV[x.name].grund) h0(`Ereignis ${x.name}: ${o} wird wieder „${x.wert}“. Warum? (grund)`);
      war.push(x.wert);
    }
  }
  plan.shots.forEach((s, i) => {
    const id = i + 1, vor = plan.shots[i - 1], ok = (n: string) => s.bewusst?.includes(n), len = b(i) - st[i];
    for (const [o, wert] of Object.entries(s.zustand ?? {})) {
      const ist = wechsel[o] || plan.zustaende?.[o] !== undefined ? zustand(o, st[i]) : undefined;
      if (ist !== wert && !ok("zustand")) h0(`Einstellung ${id}: ${o} soll „${wert}“ sein, ist nach dem Plan aber ${ist === undefined ? "nirgends festgelegt" : `„${ist}“`}`);
    }
    if (vor && vor.place === s.place && !ok("achse")) for (const art of ["blick", "richtung"] as const) for (const [wer, seite] of Object.entries(s[art] ?? {}))
      if (vor[art]?.[wer] && vor[art]![wer] !== seite) h0(`Einstellung ${id}: ${art} von ${wer} springt von ${vor[art]![wer]} nach ${seite}`);
    if (len < 8 && !ok("kurz")) h0(`Einstellung ${id}: nur ${len} Bilder lang`);
    if (!s.zweck && !(s.szene && plan.szenen?.[s.szene]?.zweck) && !EREIGNISSE.some((e) => e.a < b(i) && Math.max(e.b, e.a + 1) > st[i])) h0(`Einstellung ${id}: kein Ereignis und kein zweck. Was ändert sich hier?`);
  });
  // ---------- gewollte Ruhe und wichtige Griffe ----------
  const spanne = (x: { ab: Anker; dauer: number }, i: number, wo: string) => {
    const p = punkt(x.ab, wo, false), n = x.dauer; if (!ganz(n) || n < 1) { f0(`${wo}: dauer muss eine ganze Zahl ab 1 sein (Bilder)`); return null; } if (!p) return null;
    if (p.f < st[i] || p.f + n > b(i)) f0(`${wo}: Bild ${p.f} bis ${p.f + n} liegt nicht ganz in der Einstellung (${st[i]} bis ${b(i)})`);
    return { id: i + 1, a: p.f, b: p.f + n - 1 };
  };
  const RUHE = plan.shots.flatMap((s, i) => (s.ruhe ?? []).flatMap((r, k) => { const wo = `Einstellung ${i + 1}, ruhe ${k + 1}`; felder(wo, r, ["ab", "dauer", "grund"]); if (!r.grund || r.grund.trim().length < 12) f0(`${wo}: grund fehlt. Was soll man in der Ruhe sehen oder begreifen?`); const z = spanne(r, i, wo); return z ? [{ ...z, grund: r.grund }] : []; }));
  const HANDLUNGEN = plan.shots.flatMap((s, i) => (s.handlungen ?? []).flatMap((h, k) => {
    const wo = `Einstellung ${i + 1}, handlung ${k + 1}`; felder(wo, h, ["wer", "hand", "ab", "dauer", "mit", "an", "weit", "richtung", "unsichtbar", "vorher", "nachher"]);
    if (!h.wer || (h.hand !== "links" && h.hand !== "rechts")) f0(`${wo}: braucht wer und hand ("links" oder "rechts")`);
    if (typeof h.an !== "string" && !drei(h.an)) f0(`${wo}: an ist ein Ding ("telefon.scheibe"), ein Körperteil oder [x, y, z]`);
    if (h.richtung && !drei(h.richtung)) f0(`${wo}: richtung ist [x, y, z]`); if (h.weit !== undefined && !(h.weit > 0)) f0(`${wo}: weit ist ein Abstand in Metern`);
    const z = spanne(h, i, wo); return z ? [{ ...h, ...z }] : [];
  }));
  halt();

  // ---------- was der Clip benutzt ----------
  const einst = (id: number) => { const s = SHOTS[id - 1]; if (!s) throw new Error(`Einstellung ${id} gibt es nicht`); return s; };
  const da = (name: string) => { const e = EREIGNISSE.find((x) => x.name === name); if (!e) throw new Error(`Ereignis „${name}“ gibt es nicht`); return e; };
  /** Zeitpunkt aus dem Code oder aus kamera/cast. Fehler sofort, unsichere Zeit wird zum Hinweis oder (kritisch) zum Fehler. */
  const frame = (k: Anker, wo = "Zeitpunkt", kritisch = false) => { fehler.length = 0; const p = punkt(k, wo, kritisch); if (fehler.length || !p) throw new Error(fehler.join("\n")); return p.f; };
  /** Wort (oder "@ereignis", "@ereignis.ende") in den Einstellungen von..bis. Mehrere Treffer ohne nth sind ein Fehler; nth zählt ab 0. */
  const wortZeit = (von: number, bis: number, w: string, nth?: number, kritisch = false) => {
    if (w.startsWith("@")) { const [n, e] = w.slice(1).split("."), z = da(n), u = e === "ende" ? z.unsicherEnde : z.unsicher; if (kritisch && u) throw new Error(`${w}: ${u} hat keine sichere Zeit, bitte im Ereignis „ersatz“ nennen`); return e === "ende" ? z.b : z.a; }
    const wo = von === bis ? `Einstellung ${von}` : `Einstellung ${von} bis ${bis}`, key = strip(w), hits = wortIn(einst(von).a, einst(bis).b).filter((i) => strip(words[i].w) === key);
    if (!hits.length) throw new Error(`no word ${w} in shot ${von}: „${w}“ steht nicht in ${wo}`);
    if (nth === undefined && hits.length > 1) throw new Error(`„${w}“ steht ${hits.length}-mal in ${wo}, bitte nth angeben (ab 0) oder ein Ereignis benutzen`);
    const i = hits[nth ?? 0];
    if (i === undefined) throw new Error(`no word ${w} (#${nth}) in shot ${von}`);
    if (words[i].unsicher) { const t = `${wo}: Wort „${w}“ hat keine sichere Zeit (${words[i].unsicher!.grund})`; if (kritisch) throw new Error(`${t}, bitte ein Ereignis mit „ersatz“ benutzen`); h0(t); }
    return wf[i];
  };
  return {
    FPS, TOTAL, SHOTS, SCHREIBWEISE: plan.schreibweise, fassung: 2 as const, VORLAUF: VOR, SPRACHENDE, QUELLE, LICHT: LICHTER, ortVon, groesse: (n: string) => plan.punkte?.[n]?.groesse, BLENDEN, EREIGNISSE, TOENE, RUHE, HANDLUNGEN, hinweise, frame, wortZeit, zustand,
    /** Wörter in Filmzeit (mit Vorlauf), für die Untertitel */ words: words.map((x) => ({ ...x, s: x.s + VOR / FPS, e: x.e + VOR / FPS })),
    beat: (id: number, w: string, nth?: number) => wortZeit(id, id, w, nth), A: (id: number) => einst(id).a, B: (id: number) => einst(id).b,
    wordStarts: (id: number) => wortIn(einst(id).a, einst(id).b).map((i) => wf[i]),
    phrases: (id: number) => wortIn(einst(id).a, einst(id).b).filter((i, k) => !k || /[,.:;?!]["“”]?$/.test(words[i - 1].w) || words[i].s - words[i - 1].e > 0.2).map((i) => wf[i]),
    /** Beginn und Ende eines Ereignisses */ ereignis: (n: string) => { const { a: x, b: y } = da(n); return { a: x, b: y }; },
    /** Bilder seit Beginn (vorher negativ) */ seit: (n: string, f: number) => f - da(n).a,
    /** Fortschritt 0..1 eines Ereignisses, ohne Dauer springt er auf dem Treffer von 0 auf 1 */
    lauf: (n: string, f: number) => { const e = da(n); return e.b > e.a ? Math.max(0, Math.min(1, (f - e.a) / (e.b - e.a))) : f >= e.a ? 1 : 0; },
  };
};
export type Regie = ReturnType<typeof regie>;
