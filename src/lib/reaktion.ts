// Reaktionen: sechs Abläufe und neun Gefühle, die aus der Lage einer Figur gewöhnliche Haltungswechsel machen (docs/FIGUREN.md Abschnitt 9).
// Kein Abspielen fertiger Bewegungen: Jeder Baustein kennt nur Reihenfolge und Absicht. Wie weit, wie schnell, welche Hand und welcher Fuß
// folgen aus Wesen, Ausgangspose, gehaltenem Ding, Lage des Ziels und daraus, wie oft die Figur so schon reagiert hat. Gleicher Plan, gleiches Ergebnis.
import type { HaltungPlan, HandPlan, Ziel } from "./spiel";

export const REAKTIONEN = ["horcht", "erschrickt", "begreift", "zweifelt", "gibt_nach", "schaut_mit", "ueberrascht", "misstraut", "konzentriert", "neugierig", "verlegen", "freut_sich", "aergert_sich", "fuerchtet_sich", "erleichtert"] as const;
export type ReaktionName = (typeof REAKTIONEN)[number];
export type ReaktionPlan = {
  reaktion: ReaktionName; wer: string; /** Wort oder "@ereignis". In `dann` weglassen: Es zählt ab dem Beginn der Reaktion davor */ ab?: string; nr?: number; /** Bilder später */ nach?: number;
  /** worauf reagiert wird: Ding, Figur, "ort.punkt" oder [x, y, z] */ ziel: Ziel; /** schaut_mit: wen die Figur zuerst ansieht */ ueber?: string; /** wohin der Blick nach dem Innehalten geht */ danach?: Ziel;
  /** 0,2 kaum sichtbar bis 1,5 groß */ staerke?: number; /** Bilder bewusstes Innehalten */ halten?: number; /** wer darauf reagiert */ dann?: ReaktionPlan | ReaktionPlan[];
};
/** Eigenart einer Figur, unter `people` als "wesen": Name oder Werte */
export type Wesen = { /** 1 = normal, mehr ist schneller */ tempo: number; /** wie groß sie reagiert */ ausdruck: number; /** Körperspannung: unter 1 schlaff, über 1 steif */ spannung: number; /** was bei Schreck zuerst kommt */ zuerst: "augen" | "koerper" };
export const WESEN: Record<string, Wesen> = {
  ausgeglichen: { tempo: 1, ausdruck: 1, spannung: 1, zuerst: "koerper" }, nervoes: { tempo: 1.35, ausdruck: 1.25, spannung: 1.25, zuerst: "koerper" }, gelassen: { tempo: 0.72, ausdruck: 0.5, spannung: 0.85, zuerst: "augen" },
  steif: { tempo: 0.9, ausdruck: 0.65, spannung: 1.45, zuerst: "augen" }, lebhaft: { tempo: 1.2, ausdruck: 1.3, spannung: 0.95, zuerst: "koerper" }, behaebig: { tempo: 0.7, ausdruck: 0.9, spannung: 0.75, zuerst: "koerper" },
};
export const wesenVon = (w: string | Partial<Wesen> | undefined): Wesen => (typeof w === "string" ? WESEN[w] : { ...WESEN.ausgeglichen, ...w }) ?? WESEN.ausgeglichen;
/** Lage der Figur im Augenblick der Reaktion, vom Lader gerechnet */
export type ReaktionLage = { /** Figuren „C“: Hände bleiben unter dem Kinn, steife Menschen reißen sie nicht hoch */ neu?: boolean; haltung: HaltungPlan; sitzt: boolean; /** hält oder berührt etwas: fest = an einem Ort im Raum */ hand: Record<"links" | "rechts", "frei" | "haelt" | "fest">; /** Kopfdrehung und Neigung zum Ziel, aus Sicht des Körpers, Grad */ winkel: (z: Ziel) => { dreh: number; nick: number } };
export type Wechsel = { plus: number; haltung: HaltungPlan; dauer: number; still?: boolean; hol?: number; fuehrt?: "blick" | "kraft" };

const eng = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), wuerfel = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
const SEITEN = ["links", "rechts"] as const, k01 = (x: number) => eng(x, 0, 1);

/** Wie jemand seine Hände benutzt. Das trennt zwei Menschen mit demselben Gefühl stärker als die Größe der Bewegung */
export const handArt = (W: Wesen): "eng" | "knapp" | "weit" => (W.spannung > 1.3 || W.ausdruck < 0.45 ? "eng" : W.ausdruck > 1.15 ? "weit" : "knapp");
type Arme = Partial<Record<"nah" | "fern", HandPlan & { x: number; y: number }>>;
/** x = Abstand zur Körpermitte auf der eigenen Seite (minus = über die Mitte), y = Höhe; Kinn 420, Schulter 470, Hüfte 650 */
const AUSSEN = { griff: "offen", finger: -55 } as const, FAUST = { griff: "henkel", finger: 90 } as const, FLACH = { griff: "flach" } as const;
const GEFUEHLE: Record<string, { miene: HaltungPlan["miene"]; /** zuerst der Körper oder die Augen; fehlt es, nach Wesen */ /** Körper, mal Stärke */ neige: number; schulter: number; /** Becken tiefer */ knie?: number; /** Hüfte vor oder zurück */ schub?: number; /** Fuß auf der Seite des Ziels: Schritt vor (+) oder zurück */ schritt?: number; kopf: { vor?: number; hoch?: number; neig?: number; nick?: number; /** Gesicht so weit vom Ziel weg, die Augen bleiben dort */ weg?: number }; /** Bilder bis der Körper folgt, und wie lange er braucht */ spaet: number; dauer: number; hol?: number; arme: Record<"eng" | "knapp" | "weit", Arme> }> = {
  ueberrascht: { miene: "ueberrascht", neige: -5, schulter: 6, kopf: { vor: -5, hoch: 6 }, spaet: 2, dauer: 7, arme: { eng: { nah: { x: 104, y: 648, ...AUSSEN } }, knapp: { nah: { x: 118, y: 585, ...AUSSEN } }, weit: { nah: { x: 138, y: 540, ...AUSSEN }, fern: { x: 126, y: 572, ...AUSSEN } } } },
  misstraut: { miene: "misstrauisch", neige: -5, schulter: -2, kopf: { neig: 6, nick: 6, weg: 17 }, spaet: 9, dauer: 17, arme: { eng: { nah: { x: 26, y: 640, griff: "flach", hinten: true }, fern: { x: 26, y: 640, griff: "flach", hinten: true } }, knapp: { nah: { x: -22, y: 578, ...FLACH, finger: 168 }, fern: { x: -14, y: 604, ...FLACH, finger: 172 } }, weit: { nah: { x: 76, y: 652, ...FLACH, finger: 120, hinten: false } } } },
  konzentriert: { miene: "konzentriert", neige: 9, schulter: 4, kopf: { vor: 9, nick: 5 }, spaet: 7, dauer: 18, arme: { eng: {}, knapp: { nah: { x: 60, y: 560, griff: "spitz", finger: -60 } }, weit: { nah: { x: 22, y: 478, griff: "spitz", finger: -80 }, fern: { x: -6, y: 592, ...FLACH, finger: 172 } } } },
  neugierig: { miene: "neugierig", neige: 10, schulter: 2, schub: -5, schritt: 26, kopf: { vor: 12, neig: 9, hoch: 3 }, spaet: 7, dauer: 14, arme: { eng: { nah: { x: 24, y: 640, griff: "flach", hinten: true }, fern: { x: 24, y: 640, griff: "flach", hinten: true } }, knapp: { nah: { x: 92, y: 610, griff: "locker", finger: 40 } }, weit: { nah: { x: 112, y: 548, griff: "offen", finger: -20 }, fern: { x: 104, y: 640, griff: "offen", finger: 40 } } } },
  verlegen: { miene: "verlegen", neige: 3, schulter: 9, knie: 6, schub: -4, kopf: { nick: 9, neig: 7, vor: 3, weg: 26 }, spaet: 8, dauer: 15, arme: { eng: { nah: { x: 8, y: 642, ...FLACH, finger: 150 }, fern: { x: 8, y: 646, ...FLACH, finger: 150 } }, knapp: { nah: { x: 8, y: 520, griff: "spitz", finger: -95 } }, weit: { nah: { x: 62, y: 424, ...FLACH, finger: -110, hinten: true }, fern: { x: 84, y: 664, ...FLACH, finger: 90 } } } },
  freut_sich: { miene: "freudig", neige: -3, schulter: 5, knie: -4, kopf: { hoch: 7, neig: 4, nick: -5 }, spaet: 3, dauer: 11, hol: 1, arme: { eng: { nah: { x: 96, y: 628, ...FAUST } }, knapp: { nah: { x: 92, y: 560, ...FAUST, finger: -80 } }, weit: { nah: { x: 158, y: 500, ...AUSSEN }, fern: { x: 150, y: 520, ...AUSSEN } } } },
  aergert_sich: { miene: "veraergert", neige: 6, schulter: 8, knie: 2, schritt: 14, kopf: { vor: 9, nick: 7 }, spaet: 4, dauer: 9, hol: 0.7, arme: { eng: { nah: { x: 108, y: 662, ...FAUST }, fern: { x: 108, y: 662, ...FAUST } }, knapp: { nah: { x: 78, y: 650, ...FAUST, hinten: false }, fern: { x: 78, y: 650, ...FAUST, hinten: false } }, weit: { nah: { x: 122, y: 540, griff: "zeig", finger: -18 }, fern: { x: 112, y: 640, ...FAUST } } } },
  fuerchtet_sich: { miene: "aengstlich", neige: -9, schulter: 15, knie: 13, schub: -10, schritt: -36, kopf: { vor: -9, hoch: -7, nick: 3 }, spaet: 2, dauer: 10, arme: { eng: { nah: { x: 96, y: 634, ...FAUST }, fern: { x: 96, y: 634, ...FAUST } }, knapp: { nah: { x: 66, y: 632, ...FAUST, finger: -90 } }, weit: { nah: { x: 74, y: 640, griff: "offen", finger: -70 }, fern: { x: 66, y: 655, griff: "offen", finger: -75 } } } },
  erleichtert: { miene: "erleichtert", neige: 3, schulter: -10, knie: 6, schub: 5, kopf: { nick: -6, neig: 5, hoch: -3 }, spaet: 7, dauer: 18, arme: { eng: { nah: { x: 102, y: 690, griff: "locker", finger: 90 }, fern: { x: 102, y: 690, griff: "locker", finger: 90 } }, knapp: { nah: { x: -6, y: 540, ...FLACH, finger: 175 } }, weit: { nah: { x: -4, y: 536, ...FLACH, finger: 175 }, fern: { x: 118, y: 660, griff: "offen", finger: 70 } } } },
};

/** Haltungswechsel einer Reaktion. `mal` = wie oft diese Figur im Film schon genauso reagiert hat, `samen` macht jede Stelle eigen */
export const reagiere = (r: ReaktionPlan, L: ReaktionLage, W: Wesen, mal: number, samen: string): Wechsel[] => {
  const e = eng((r.staerke ?? 1) * W.ausdruck * 0.85 ** mal, 0.1, 1.8), h = L.haltung, z = (i: number) => wuerfel(`${samen}|${r.reaktion}|${mal}|${i}`), T = (b: number) => (b ? Math.max(1, Math.round(b / W.tempo + (z(b) - 0.5) * 3)) : 0), D = (b: number) => Math.max(3, Math.round(b / W.tempo));
  const g = (k: "neige" | "schulter" | "schub" | "dreh") => h[k] ?? 0, K = { dreh: 0, nick: 0, neig: 0, vor: 0, hoch: 0, ...h.kopf }, b = h.becken ?? [0, 0], w = L.winkel(r.ziel), seite = w.dreh - g("dreh") >= 0 ? 1 : -1, halten = Math.round((r.halten ?? 12) / Math.sqrt(W.tempo)), steht = !L.sitzt;
  // Der Kopf geht nicht weiter, als der Hals lässt. Was fehlt, übernimmt der Rumpf
  const kopf = (q = w, n: Partial<typeof K> = {}) => ({ ...K, dreh: eng(q.dreh, g("dreh") - 68, g("dreh") + 68), nick: eng(q.nick * 0.75, -24, 34), ...n }), rumpf = (q = w) => { const d = q.dreh - g("dreh"); return Math.abs(d) > 45 && steht ? { dreh: g("dreh") + Math.sign(d) * (Math.abs(d) - 45) * 0.6 } : {}; };
  const gewicht = (s: number, n: number): HaltungPlan => (steht ? { becken: [eng(b[0] + s * n, -30, 30), b[1]] } : {}), A: Wechsel[] = [], tu = (plus: number, haltung: HaltungPlan, dauer: number, mehr: Partial<Wechsel> = {}) => A.push({ plus, haltung, dauer, ...mehr });
  const hand = (q: "links" | "rechts", frei: HandPlan, haelt: HandPlan): HaltungPlan => (L.hand[q] === "fest" ? {} : { [q]: L.hand[q] === "haelt" ? { ...h[q], ...haelt } : { ...frei } });
  const nah = seite > 0 ? "rechts" : "links", fern = seite > 0 ? "links" : "rechts", wahl = z(1) < 0.5 ? nah : fern, x = (q: string, d: number) => 300 + (q === "links" ? -d : d);

  const G = GEFUEHLE[r.reaktion], art = handArt(W);
  if (G) {
    // gleiche Ordnung für alle: Augen, Gesicht, Körper, Hände, Gewicht, dann Ruhe. Die Werte sagen, wohin; das Wesen sagt, wie groß, wie schnell und womit
    const erst = W.zuerst === "augen" ? T(4) : 0, k = T(G.spaet) + erst, nick = (G.kopf.nick ?? 0) * e, gross = Math.sqrt(e), blickWeg = G.kopf.weg !== undefined && r.reaktion === "verlegen";
    if (r.reaktion === "erleichtert") { tu(0, { schulter: g("schulter") + 7 * e, neige: g("neige") - 3 * e, kopf: { ...K, hoch: K.hoch + 4 * e } }, D(7)); tu(k, { zu: 0.85 }, 5); tu(k + D(15), { zu: 0 }, 6); }
    tu(0, { blick: blickWeg ? [-0.6 * seite, 0.55] : { an: r.ziel } }, 4); tu(Math.round(T(3) * 0.7) + (r.reaktion === "erleichtert" ? k : 0), { miene: G.miene }, D(6));
    tu(k, { kopf: kopf(w, { dreh: eng(w.dreh - seite * (G.kopf.weg ?? 0) * gross, g("dreh") - 68, g("dreh") + 68), nick: eng(w.nick * 0.7 + nick, -24, 32), vor: K.vor + (G.kopf.vor ?? 0) * e, hoch: K.hoch + (G.kopf.hoch ?? 0) * e, neig: K.neig + seite * (G.kopf.neig ?? 0) * gross }) }, D(G.dauer * 0.8));
    tu(k + 1, { neige: g("neige") + G.neige * e, schulter: g("schulter") + G.schulter * gross, schub: g("schub") + (steht ? (G.schub ?? 0) * e : 0), ...(steht && { becken: [eng(b[0] + seite * (G.neige > 0 ? 8 : -8) * e, -30, 30), b[1] + (G.knie ?? 0) * gross] }), ...rumpf() }, D(G.dauer), { ...(G.hol && { hol: G.hol * k01(e) }) });
    for (const [welche, q] of [["nah", nah], ["fern", fern]] as const) { const a = G.arme[art][welche]; if (!a || L.hand[q] !== "frei" || (e < 0.4 && art !== "eng")) continue; const { x: ab, y, finger, ...rest } = a, klein = art === "eng" ? 1 : eng(0.68 + 0.32 * e, 0.8, 1.08), da = h[q]?.zu ?? [x(q, 120), 650]; tu(k + (welche === "nah" ? 2 : 5), { [q]: { ...rest, hinten: rest.hinten ?? false, zu: [da[0] + (x(q, ab) - da[0]) * klein, Math.max(da[1] + (y - da[1]) * klein, 420)], ...(finger !== undefined && { finger: q === "links" ? 180 - finger : finger }) } }, D(G.dauer * 0.9)); }
    if (steht && G.schritt && e > 0.5) { const f = (h.fuesse ?? [{ x: 250, zeh: -1 }, { x: 350, zeh: 1 }]).map((q) => ({ ...q })) as NonNullable<HaltungPlan["fuesse"]>, i = seite > 0 === G.schritt > 0 ? 1 : 0; f[i] = { ...f[i], schritt: (f[i].schritt ?? 0) + G.schritt * e }; tu(k + 3, { fuesse: f }, D(G.dauer)); }
    const ruhe = k + D(G.dauer) + halten; if (blickWeg) { tu(k + D(G.dauer) + 4, { blick: { an: r.ziel } }, 4); tu(k + D(G.dauer) + 13, { blick: [-0.5 * seite, 0.6] }, 4); } // kurzer Seitenblick: Hat es jemand gesehen?
    if (r.reaktion === "freut_sich" && steht && e > 0.6) tu(k + D(G.dauer), { becken: [b[0], b[1] + 5] }, D(8));
    if (r.danach !== undefined) tu(ruhe, { blick: { an: r.danach }, kopf: kopf(L.winkel(r.danach)) }, D(12)); else tu(ruhe, { schulter: g("schulter") + G.schulter * gross * 0.55, neige: g("neige") + G.neige * e * 0.7 }, D(18), { still: true });
  } else if (r.reaktion === "horcht") {
    // erst stockt, was gerade geschieht, dann suchen die Augen, der Kopf dreht das Ohr hin, zuletzt kommt der Körper
    for (const q of SEITEN) if (L.hand[q] === "haelt" || (h[q]?.zu && h[q]!.zu![1] < 600 && L.hand[q] === "frei")) tu(0, { [q]: { ...h[q], zu: [h[q]?.zu?.[0] ?? x(q, 100), (h[q]?.zu?.[1] ?? 620) - 9 * e] } }, 4);
    tu(T(2), { blick: { an: r.ziel } }, 4); tu(T(6), { kopf: kopf(w, { dreh: eng(w.dreh - seite * 16 * e, g("dreh") - 68, g("dreh") + 68), neig: seite * (5 + 5 * e), vor: K.vor + 6 * e }), miene: "lauscht" }, D(10)); tu(T(10), { neige: g("neige") + 5 * e, ...gewicht(seite, 9 * e), ...rumpf() }, D(14), { still: true });
    if (r.danach !== undefined) tu(T(10) + D(14) + halten, { blick: { an: r.danach }, kopf: kopf(L.winkel(r.danach)) }, D(12));
  } else if (r.reaktion === "erschrickt") {
    // Ein Schreckreflex trifft den Körper vor dem Blick. Wer sich im Griff hat, schaut erst und gibt dann wenig nach
    const erst = W.zuerst === "augen", koerper = erst ? T(5) : 0, augen = erst ? 0 : T(4), beide = e > 1 || (e > 0.75 && z(2) < 0.5), zurueck = -7 * e;
    tu(augen, { blick: { an: r.ziel } }, 3);
    tu(koerper, { schulter: g("schulter") + 13 * e, neige: g("neige") + zurueck, kopf: kopf(w, { nick: eng(w.nick * 0.55 - 4 * e, -20, 26), vor: K.vor - 7 * e, neig: K.neig - seite * 3 * e }), miene: e < 0.45 ? "erstaunt" : "schreck" }, erst ? 6 : 3, { still: true });
    const arme: HaltungPlan = {}; for (const q of SEITEN) if (L.hand[q] === "haelt" || ((beide || q === wahl) && e > 0.45)) Object.assign(arme, hand(q, { zu: [x(q, 95 + 45 * e + 22 * z(3)), 590 - 70 * e - 40 * z(q === "links" ? 4 : 5)], griff: "offen", finger: q === "links" ? 235 : -55 }, { zu: [x(q, 62), 585 - 25 * e] }));
    if (L.neu) for (const q of SEITEN) { const a = arme[q]; if (!a?.zu || L.hand[q] !== "frei") continue; if (art === "eng") { a.zu = [x(q, 112), 652]; a.finger = q === "links" ? 130 : 50; } else a.zu = [x(q, 108 + 34 * e), Math.max(528, a.zu[1])]; }
    if (Object.keys(arme).length) tu(koerper + 1, arme, erst ? 7 : 4);
    if (steht && e > 0.55) { const f = (h.fuesse ?? [{ x: 250, zeh: -1 }, { x: 350, zeh: 1 }]).map((q) => ({ ...q })) as NonNullable<HaltungPlan["fuesse"]>, i = seite > 0 ? 0 : 1; f[i] = { ...f[i], x: f[i].x + (i ? 1 : -1) * 16 * e, schritt: (f[i].schritt ?? 0) - 34 * e }; tu(koerper + 3, { fuesse: f, schub: g("schub") - 12 * e, ...gewicht(i ? 1 : -1, 12 * e) }, D(9)); }
    const ab = Math.max(koerper, augen) + 4 + halten; // starr bleiben, dann gibt zuerst die Schulter nach
    tu(ab, { schulter: g("schulter") + 4 * e, neige: g("neige") + zurueck * 0.45 }, D(14)); if (r.danach !== undefined) { const q = L.winkel(r.danach); tu(ab + T(3), { blick: { an: r.danach } }, 4); tu(ab + T(6), { kopf: kopf(q), miene: "erstaunt", ...rumpf(q) }, D(11)); }
  } else if (r.reaktion === "begreift") {
    // der Blick verlässt die Sache, innen arbeitet es, dann kommt er mit dem Gedanken zurück
    const weg = z(1) < 0.5 ? -1 : 1; tu(0, { blick: [0.55 * weg, -0.35 - 0.25 * z(2)] }, 4); tu(T(4), { zu: 0.28 + 0.12 * z(3), kopf: { ...K, neig: K.neig + weg * 4 * e } }, D(8), { still: true });
    const da = T(4) + Math.round(halten * 1.15); tu(da, { zu: 0, miene: e < 0.6 ? "erstaunt" : "fragt" }, 5); tu(da + T(2), { blick: { an: r.ziel } }, 4); tu(da + T(4), { kopf: kopf(w, { hoch: K.hoch + 4 * e }), neige: g("neige") - 3 * e, ...rumpf() }, D(11));
    if (L.hand[wahl] === "frei" && e > 0.7) tu(da + T(5), { [wahl]: { zu: [x(wahl, 105), 560 - 30 * e], griff: "zeig", finger: wahl === "links" ? 250 : -70 } }, D(10));
    if (r.danach !== undefined) tu(da + T(4) + D(11) + 6, { blick: { an: r.danach }, kopf: kopf(L.winkel(r.danach)) }, D(12));
  } else if (r.reaktion === "zweifelt") {
    const arm = L.hand[wahl] === "frei" && z(4) < 0.6; tu(0, { miene: "skeptisch", blick: { an: r.ziel } }, 7); tu(T(6), { kopf: kopf(w, { neig: (z(2) < 0.5 ? -1 : 1) * (4 + 5 * e) }) }, D(12)); tu(T(14), { ...gewicht(b[0] > 0 ? -1 : 1, 20 * e + Math.abs(b[0])), neige: g("neige") - 3.5 * e }, D(18), { still: true });
    if (arm) tu(T(16), { [wahl]: z(5) < 0.5 ? { zu: [x(wahl, 74), 655], griff: "flach", finger: wahl === "links" ? 60 : 120, hinten: false } : { zu: [x(wahl, 34), 452], griff: "spitz", finger: -90 } }, D(13));
    if (r.danach !== undefined) tu(T(14) + D(18) + halten, { blick: { an: r.danach }, kopf: kopf(L.winkel(r.danach)) }, D(12));
  } else if (r.reaktion === "gibt_nach") {
    // ein kleiner Atemzug bereitet vor, dann fällt es von oben nach unten ab, der Blick zuletzt
    tu(0, { schulter: g("schulter") + 3 * e }, 6); tu(T(6), { schulter: g("schulter") - 9 * e }, D(13)); tu(T(11), { neige: g("neige") + 6 * e, schub: g("schub") + 6 * e, ...gewicht(z(1) < 0.5 ? -1 : 1, 12 * e) }, D(16)); tu(T(15), { kopf: { ...K, nick: K.nick + 11 * e, neig: K.neig + (z(2) - 0.5) * 8 }, miene: e > 0.9 ? "peinlich" : "ruhig" }, D(14));
    const arme: HaltungPlan = {}; for (const q of SEITEN) Object.assign(arme, hand(q, { zu: [x(q, 108 + 10 * z(3)), 690], griff: "locker", finger: 90 }, { zu: [x(q, 88), 655] })); if (Object.keys(arme).length) tu(T(12), arme, D(15)); tu(T(22), { blick: r.danach !== undefined ? { an: r.danach } : [0.1, 0.8] }, 5, { still: true });
  } else { // schaut_mit: erst der Mensch, dann die Sache
    const p = L.winkel(`${r.ueber}.kopf`); tu(0, { blick: { an: `${r.ueber}.kopf` } }, 4); tu(T(3), { kopf: kopf(p) }, D(9)); const da = T(12) + Math.round(halten * 0.5); tu(da, { blick: { an: r.ziel } }, 4); tu(da + T(3), { kopf: kopf(w), ...rumpf() }, D(11)); tu(da + T(7), { neige: g("neige") + 3 * e, ...gewicht(seite, 10 * e), miene: e > 0.6 ? "erstaunt" : "fragt" }, D(12), { still: true });
  }
  return A.sort((p, q) => p.plus - q.plus);
};

/** `dann` auflösen: eine flache Liste mit Abstand zum Anfang der Kette */
export const kette = (r: ReaktionPlan): (ReaktionPlan & { ab: string; nach: number })[] => {
  const l: (ReaktionPlan & { ab: string; nach: number })[] = [], geh = (x: ReaktionPlan, ab: string, nr: number | undefined, vor: number) => { const nach = vor + (x.nach ?? (vor || x !== r ? 9 : 0)); l.push({ ...x, ab, nr, nach }); for (const y of [x.dann ?? []].flat()) geh(y, ab, nr, nach); };
  geh(r, r.ab ?? "", r.nr, 0); return l;
};
export const reaktionFehler = (r: ReaktionPlan, da: string[]): string[] => kette(r).flatMap((x) => {
  const e: string[] = [], f = ["reaktion", "wer", "ab", "nr", "nach", "ziel", "ueber", "danach", "staerke", "halten", "dann"];
  Object.keys(x).filter((k) => !f.includes(k)).forEach((k) => e.push(`Feld „${k}“ gibt es nicht (${f.join(", ")})`));
  if (!REAKTIONEN.includes(x.reaktion)) e.push(`„${x.reaktion}“ gibt es nicht (${REAKTIONEN.join(", ")})`); if (!da.includes(x.wer)) e.push(`„${x.wer}“ spielt hier nicht mit (da: ${da.join(", ")})`); if (!x.ab) e.push("ab fehlt"); if (x.ziel === undefined) e.push("ziel fehlt");
  if (x.reaktion === "schaut_mit" && !da.includes(x.ueber ?? "")) e.push("schaut_mit braucht ueber: wen die Figur zuerst ansieht"); if (x.staerke !== undefined && !(x.staerke >= 0.2 && x.staerke <= 1.5)) e.push("staerke liegt zwischen 0,2 und 1,5"); for (const k of ["nach", "halten"] as const) if (x[k] !== undefined && !(Number.isInteger(x[k]) && x[k]! >= 0)) e.push(`${k} ist eine ganze Zahl ab 0`);
  return e.map((t) => `Reaktion ${x.reaktion} von ${x.wer}: ${t}`);
});
