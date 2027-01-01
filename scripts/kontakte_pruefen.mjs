// Prüft Hände in einem Plan, Bild für Bild. Drei Fragen:
//   1. Erreicht die gezeichnete Hand ihr Ziel?
//   2. Stimmt die Handlung? Für jede "handlungen"-Zeile des Plans: richtige Figur, richtige Hand, hält sie das Ding, liegt dessen Kontaktpunkt am Ziel,
//      zeigt es richtig, ist es im Bild, stimmt der Zustand davor und danach (docs/REGIE.md).
//   Vier Stufen, damit nichts ungeprüft besteht und niemand Nebensachen ausfüllen muss:
//      Geste         kein Ziel oder griff „zeig“: nichts anzugeben
//      Halten        Hand an einem benannten Punkt („tasse.henkel“): Reichweite genügt
//      Werkzeug      Hand führt ein Ding mit Spitze an ein Ziel: „mit“ fehlt = FEHLER in neuen Clips ("figuren": "C"), Hinweis in alten. Ausnahme: "nebenbei": true
//      Entscheidend  steht unter „handlungen“: fehlendes oder ungültiges „mit“ und „an“ sind immer ein FEHLER
//   3. Fehlt eine Angabe? Eine leere Hand greift spitz an einen nackten Punkt, während die andere Hand etwas hält: so sah der Schlüssel in der falschen Hand aus.
// Gemessen wird im Bild (was der Zuschauer sieht), umgerechnet in Meter am Ziel. Ob eine Hand etwas verdeckt, zeigt erst das Bild.
//   node scripts/kontakte_pruefen.mjs <name>            Ende mit 1 bei einem Fehler
import { fileURLToPath } from "node:url";
import { buehneVon } from "./bewegungsbogen.mjs";

export const GRENZEN = { /** Zeichenpunkte bis zum Ziel */ hand: 14, /** Meter */ kontakt: 0.04, /** Grad */ richtung: 35, stand: 0.05 };
/** Punkte, mit denen ein Werkzeug etwas tut. Wer so ein Ding hält und irgendwohin greift, muss sagen, womit (`mit`) */
const SPITZEN = ["spitze", "bart", "blatt", "kopf", "ohr", "mund", "mikro", "rand"];
const spitzeVon = (X, r) => Object.keys(X.M.R.REQUISITEN[r.was]?.punkte ?? {}).find((k) => SPITZEN.includes(k));
const SEITEN = ["links", "rechts"], andere = (q) => (q === "links" ? "rechts" : "links"), cm = (m) => `${Math.round(m * 100)} cm`;

/** Hand erreicht ihr Ziel nicht: der Arm ist zu kurz */
export const reichweite = (X) => {
  const L = new Map(); let n = 0;
  for (const sh of X.M.SHOTS) for (let f = sh.a; f < sh.b; f++) for (const { K, h } of X.stand(f).figuren) {
    const g = X.M.gelenke(h, 7);
    for (const s of SEITEN) { n++; const d = Math.hypot(g[s].h[0] - h[s].zu[0], g[s].h[1] - h[s].zu[1]); const zug = h[s].zuWeit ?? g[s].zug; if (h.gerade && zug > 1.001) { const k = `${sh.id}: ${K.wer} ${s}`, e = L.get(k) ?? { a: f, b: f, max: 0 }; e.b = f; e.max = Math.max(e.max, zug); e.neu = (e.max - 0.92) * X.M.A.ARM_M * K.k; L.set(k, e); } else if (d > GRENZEN.hand) { const k = `${sh.id}: ${K.wer} ${s}`, e = L.get(k) ?? { a: f, b: f, max: 0 }; e.b = f; e.max = Math.max(e.max, d); L.set(k, e); } }
  }
  return { n, fehler: [...L].map(([k, e]) => e.neu ? `Einstellung ${k}: Ziel liegt ${Math.round((e.max - 1) * 100)} % weiter weg, als Arm und Körper reichen, Bild ${e.a} bis ${e.b}. Etwa ${cm(e.neu)} näher heran (Marke, „walk“) oder das Ding versetzen` : `Einstellung ${k}: Hand bleibt bis ${Math.round(e.max)} Zeichenpunkte vor dem Ziel, Bild ${e.a} bis ${e.b}`) };
};

/** eine Handlung gegen die Szene; leere Liste = stimmt */
export const handlungPruefen = (X, H) => {
  const { M } = X, T = M.THREE, funde = new Map(), e = (was, f) => { const l = funde.get(was) ?? []; l.push(f); funde.set(was, l); }, zeit = (id) => (w) => w.startsWith("@") || M.T.EREIGNISSE.some((x) => x.name === w) ? M.T.frame(w.replace(/^@/, "")) : M.T.beat(id, w);
  const ding = (s, name) => { const n = name.split(".")[0], x = s.dinge.find(({ r }) => (r.name ?? r.was) === n); return x?.r; };
  const punkt = (s, name) => { // Punkt an einem Ding, so wie es in diesem Bild wirklich liegt oder gehalten wird
    const r = ding(s, name), teil = name.split(".")[1] ?? "mitte", p = r && M.R.REQUISITEN[r.was].punkte[teil]; if (!p) return null;
    const g = s.w.ding(s.q, r); g.updateWorldMatrix(true, false); return { r, p: g.localToWorld(new T.Vector3(...p)), griff: g.getWorldPosition(new T.Vector3()) };
  };
  const stand = (s, soll, wann, f) => { for (const [k, v] of Object.entries(soll ?? {})) { const [n, was] = k.split("."), r = ding(s, n), ist = r && (M.R.standAuf(r, f, zeit(s.q))[was] ?? 0); if (!r) e(`„${n}“ steht nicht in der Einstellung`, f); else if (Math.abs(ist - v) > GRENZEN.stand) e(`${wann} ist ${k} ${ist.toFixed(2)} statt ${v}`, f); } };
  for (let f = H.a; f <= H.b; f++) {
    const s = X.stand(f); s.w.update(s.id, f, s.cam, new T.Scene()); s.w.root.updateMatrixWorld(true);
    if (f === H.a) stand(s, H.vorher, "vorher", f); if (f === H.b) stand(s, H.nachher, "nachher", f);
    const x = s.figuren.find(({ K }) => K.wer === H.wer); if (!x) { e(`${H.wer} ist nicht in der Einstellung`, f); continue; }
    let da = null;
    if (!H.mit) { const r = s.dinge.find(({ r }) => r.hand === `${H.wer}.${H.hand}`)?.r, tip = r && spitzeVon(X, r); if (tip) { e(`hält ${r.name ?? r.was}, aber „mit“ fehlt: Welcher Teil trifft? "mit": "${r.name ?? r.was}.${tip}"`, f); continue; } }
    if (H.mit) {
      const P = punkt(s, H.mit); if (!P) { e(`„${H.mit}“ gibt es in der Einstellung nicht`, f); continue; }
      const hat = P.r.hand ?? M.R.besitzer(P.r, f, zeit(s.q)); da = P.p;
      if (hat !== `${H.wer}.${H.hand}` && hat !== H.wer) e(`${H.mit.split(".")[0]} ist ${hat ? `in ${hat}` : "in keiner Hand"}, die Handlung macht aber ${H.wer}.${H.hand}`, f);
      if (H.richtung) { const w = (P.p.clone().sub(P.griff).angleTo(new T.Vector3(...H.richtung)) * 180) / Math.PI; if (!(w <= GRENZEN.richtung)) e(`${H.mit} zeigt falsch`, f); }
    } else da = M.imRaum(x.K.pos, x.K.k, s.auge, M.gelenke(x.h, 7)[H.hand].h);
    let z; try { z = typeof H.an !== "string" ? new T.Vector3(...H.an) : (punkt(s, H.an)?.p ?? new T.Vector3(...s.S.ort(H.an))); } catch (y) { e(String(y.message), f); continue; }
    const a = X.pix(da.toArray(), 1080, 1920), b = X.pix(z.toArray(), 1080, 1920), jeMeter = 960 / (Math.tan((s.cam.fov * Math.PI) / 360) * z.clone().applyMatrix4(s.cam.matrixWorldInverse).z * -1), d = Math.hypot(a[0] - b[0], a[1] - b[1]) / jeMeter;
    if (!(d <= (H.weit ?? GRENZEN.kontakt))) e(`${H.mit ?? `Hand ${H.hand}`} trifft das Ziel nicht`, f), (funde.weit = Math.max(funde.weit ?? 0, d));
    if (!H.unsichtbar && !(b[2] < 1 && b[0] > 0 && b[0] < 1080 && b[1] > 0 && b[1] < 1920)) e("der Kontakt liegt außerhalb des Bildes", f);
  }
  return [...funde].map(([was, l]) => `Einstellung ${H.id}, ${H.wer} ${H.hand}: ${was}${/trifft/.test(was) ? ` (bis ${cm(funde.weit)} daneben)` : ""}, Bild ${l[0]}${l.length > 1 ? ` bis ${l.at(-1)}` : ""}`);
};

/** Jede Hand, die im Plan eine Werkzeugspitze führt (`mit`), wird geprüft, auch ohne eigene Zeile unter „handlungen“: vom Ende der Bewegung bis zu ihrem nächsten Wechsel */
export const spitzen = (X) => {
  const { plan, SHOTS, T } = X.M, aus = [];
  for (const sh of SHOTS) {
    const p = plan.shots[sh.id - 1]; if (p.weiter) continue; let bis = sh.b; for (let i = sh.id; plan.shots[i]?.weiter; i++) bis = SHOTS[i].b;
    for (const c of p.cast ?? []) for (const q of SEITEN) {
      const l = [{ at: sh.a, h: c.haltung?.[q], dauer: 0 }, ...(c.on ?? []).filter((o) => o.haltung?.[q]).map((o) => ({ at: T.beat(sh.id, o.word, o.nth) + (o.plus ?? 0), h: o.haltung[q], dauer: o.dauer ?? 7 }))].sort((a, b) => a.at - b.at);
      l.forEach((x, i) => { const a = Math.max(sh.a, x.at + x.dauer), b = Math.min(bis, l[i + 1]?.at ?? bis) - 1; if (x.h?.mit && x.h.an && b >= a) for (const s of SHOTS) { const a1 = Math.max(a, s.a), b1 = Math.min(b, s.b - 1); if (b1 >= a1) aus.push({ id: s.id, wer: c.who, hand: q, mit: x.h.mit, an: x.h.an, a: a1, b: b1 }); } });
    }
  }
  return aus;
};

/** Griffe, für die im Plan eine Handlung stehen müsste */
export const luecken = (X) => {
  const { plan, SHOTS, T } = X.M, F = new Map(), N = new Map(), dazu = (m, k, w) => m.set(k, [...(m.get(k) ?? []), w]);
  for (const { id } of SHOTS) {
    const p = plan.shots[id - 1]; if (p.weiter) continue;
    for (const c of p.cast ?? []) for (const [wort, h] of [["Beginn", c.haltung], ...(c.on ?? []).map((o) => [o.word, o.haltung])]) for (const q of SEITEN) {
      const werk = (p.requisiten ?? []).find((r) => r.hand === `${c.who}.${q}`), tip = werk && spitzeVon(X, werk), streng = X.M.plan.figuren === "C" && !h?.[q]?.nebenbei;
      if (h?.[q]?.an && h[q].griff !== "zeig" && tip && !h[q].mit) dazu(streng ? F : N, `Einstellung ${id}, ${c.who} ${q}: UNGEPRÜFT, die Hand hält ${werk.name ?? werk.was} und greift ans Ziel, aber welcher Teil trifft? "mit": "${werk.name ?? werk.was}.${tip}" angeben`, wort);
      if (!Array.isArray(h?.[q]?.an) || T.HANDLUNGEN.some((x) => T.QUELLE[x.id - 1] === id && x.wer === c.who && x.hand === q)) continue;
      const hat = (s) => (p.requisiten ?? []).find((r) => r.hand === `${c.who}.${s}`), leer = !hat(q), dort = hat(andere(q)), wo = `Einstellung ${id}, ${c.who} ${q}`;
      if (leer && dort && h[q].griff === "spitz") dazu(F, `${wo}: leere Hand greift spitz ins Ziel, ${dort.name ?? dort.was} ist in der anderen Hand. Richtige Hand? Sonst als „handlungen“ eintragen`, wort);
      else dazu(N, `${wo}: Ziel ist ein nackter Punkt. Ist die Handlung wichtig, unter „handlungen“ eintragen`, wort);
    }
  }
  const text = (m) => [...m].map(([k, w]) => `${k} (${w.join(", ")})`); return { fehler: text(F), hinweise: text(N) };
};

export const kontakte = (X) => { const r = reichweite(X), l = luecken(X), h = [...X.M.T.HANDLUNGEN, ...spitzen(X).filter((s) => !X.M.T.HANDLUNGEN.some((x) => x.id === s.id && x.wer === s.wer && x.hand === s.hand && x.mit === s.mit && x.a <= s.a && x.b >= s.b))]; return { n: r.n, handlungen: h.length, ...(h.length ? {} : { leer: true }), fehler: [...r.fehler, ...h.flatMap((x) => handlungPruefen(X, x)), ...l.fehler], hinweise: [...l.hinweise, ...(!h.length && l.hinweise.length ? ["Keine einzige Handlung ist geprüft: weder „mit“ an einer Hand noch „handlungen“ im Plan"] : [])] }; };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const e = kontakte(await buehneVon(`projects/${process.argv[2]}/shots.json`));
  for (const x of e.fehler) console.log(`FAIL ${x}`); for (const x of e.hinweise) console.log(`HINWEIS ${x}`);
  console.log(`${e.n} Handstellungen und ${e.handlungen} Handlungen geprüft, ${e.fehler.length} Fehler, ${e.hinweise.length} Hinweise. Ungeprüfte Griffe: ${e.hinweise.length}${e.handlungen ? "" : ". ACHTUNG: keine einzige Handlung ist geprüft, „0 Fehler“ sagt hier nur, dass die Arme lang genug sind"}`); process.exit(e.fehler.length ? 1 : 0);
}
