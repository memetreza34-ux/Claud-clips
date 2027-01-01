// Was man im Bild erkennt, vor dem Render geschätzt: Gesicht gegen Hintergrund, Lesbares, Blickrichtung der Kamera. Kein Fehler hält den Render auf,
// bis auf Schrift, die im Plan als lesbar steht und es nicht ist. Ob ein Bild gut ist, entscheidet ein Mensch (docs/LICHT.md, docs/REGIE.md).
//   node scripts/bild_pruefen.mjs <name> [einstellung,...]            Ende mit 1, wenn versprochene Schrift nicht lesbar ist
// Nicht gesehen werden: Köpfe hinter Köpfen, Glanzlichter und Leuchten (Bloom). Den Kontrast der Schrift misst scripts/schrift_messen.py am fertigen Bild.
import { fileURLToPath } from "node:url";
import { buehneFuer, handAnker, lichtAuf, skizze } from "./skizze.mjs";

export const GRENZEN = { /** Gesicht und Umfeld, Helligkeit 0 bis 255 */ abstand: 26, /** mittlerer Sprung zum Nachbarpunkt im Umfeld nach der Unschärfe */ unruhe: 6, /** Farbabstand */ farbe: 45, /** Anteil sehr heller Punkte am Kopf */ grell: 0.12,
  /** Unschärfe einer spielenden Figur in Bildpunkten bei 1920 */ figur: 4,
  /** neue Clips: Gesicht im fertigen Bild, Helligkeit; verdeckter Anteil des Gesichts; Lid; leere Fläche über den Köpfen, Anteil der Bildhöhe */ dunkel: { haupt: 92, neben: 62, hinten: 34 }, verdeckt: 0.1, /** dünnes Ding quer über den Kopf: Anteil der Kopfhöhe */ strich: 0.45, lid: 0.62, leer: 0.4,
  /** Höhe eines Großbuchstabens, Anteil der Bildhöhe */ schrift: 0.025, /** Unschärfe, Anteil der Buchstabenhöhe */ scharf: 0.15, /** Grad zwischen Blatt und Kamera */ schraeg: 55, frontal: 25, flach: 10 };
const B = 270, H = 480, hell = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b, mittel = (l) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length), G = 180 / Math.PI;
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
/** Unschärfe in Bildpunkten eines Bildes der Höhe h, wie in lensblur.ts */
const unscharf = (X, id, f, tiefe, cam, h) => { const T = X.M.THREE, d = X.M.SETS[id].dof?.(id, f); if (!d?.focus) return 0; const z = -new T.Vector3(...d.focus(f)).applyMatrix4(cam.matrixWorldInverse).z, c = d.cInf * (1 - z / tiefe); return (Math.min(24, Math.abs(c) * (c < 0 ? 1.2 : 1)) * h) / 1920; };

/** greifende Hand, die zum größten Teil hinter einem Ding steckt */
const verdeckteHand = (X, s, K, h, q, m, rx, tief, B, H) => {
  const a = handAnker(X, s, K, h)[q]; if (!a) return false; const p = X.pix(a, B, H), r = Math.max(2, rx * 0.22), nah = -new X.M.THREE.Vector3(...a).applyMatrix4(s.cam.matrixWorldInverse).z - 0.09; let n = 0, zu = 0;
  for (let y = Math.round(p[1] - r); y <= p[1] + r; y++) for (let x = Math.round(p[0] - r); x <= p[0] + r; x++) if (x >= 0 && y >= 0 && x < B && y < H) { n++; if (tief[y * B + x] < nah) zu++; } return n > 0 && zu / n > 0.6;
};
/** Was liegt vor dem Gesicht? Dinge aus dem Tiefenbild, Hände und Köpfe aus der Rechnung. Nur die Mitte zählt: Augen, Nase, Mund */
const gesicht = (X, s, K, h, j, { m, rx, ry }, tief, B, H) => {
  const T = X.M.THREE, z = (p) => -p.clone().applyMatrix4(s.cam.matrixWorldInverse).z, mein = z(X.M.imRaum(K.pos, K.k, s.auge, j.kopf)), dreh = Math.sin((h.kopf.dreh * Math.PI) / 180), cx = m[0] + dreh * rx * 0.4, vor = [], von = Math.abs(h.kopf.dreh) > 100; let n = 0, zu = 0; const zeilen = new Set(), alle = new Set();
  const inMitte = (x, y) => Math.hypot((x - cx) / (rx * 0.62), (y - m[1] - ry * 0.12) / (ry * 0.68)) < 1;
  if (!von) for (let y = Math.max(0, Math.floor(m[1] - ry)); y < Math.min(H, m[1] + ry); y++) for (let x = Math.max(0, Math.floor(m[0] - rx)); x < Math.min(B, m[0] + rx); x++) { if (Math.hypot((x - m[0]) / rx, (y - m[1]) / ry) > 1) continue; const davor = tief[y * B + x] < mein - 0.05; alle.add(y); if (davor && y < m[1] + ry * 0.7) zeilen.add(y); if (inMitte(x, y)) { n++; if (davor) zu++; } }
  if (n && (zu / n > GRENZEN.verdeckt || zeilen.size / alle.size > GRENZEN.strich)) vor.push(`ein Ding liegt vor dem Gesicht (${Math.round((100 * zu) / n)} %)`);
  if (!von) for (const o of s.figuren) {
    const g = X.M.gelenke(o.h, 11), pk = (q) => { const p = X.M.imRaum(o.K.pos, o.K.k, s.auge, q); return { p: X.pix(p.toArray(), B, H), z: z(p) }; };
    for (const q of ["links", "rechts"]) { const p = pk(g[q].h); if (!o.h[q].gesicht && !(o.h[q].hinten && o === s.figuren.find((x) => x.K === K)) && (o.K === K || p.z < mein) && inMitte(p.p[0], p.p[1])) vor.push(`Hand ${q} von ${o.K.wer} liegt vor dem Gesicht`); }
    if (o.K !== K) { const k = pk(g.kopf), r = pk([g.kopf[0] + g.H.a, g.kopf[1]]), R = Math.hypot(r.p[0] - k.p[0], r.p[1] - k.p[1]); if (k.z < mein && Math.hypot(k.p[0] - cx, k.p[1] - m[1]) < R + rx * 0.25) vor.push(`der Kopf von ${o.K.wer} liegt vor dem Gesicht`); }
  }
  const c = X.M.plan.shots[s.q - 1].cast.find((x) => x.who === K.wer), mo = X.M.plan.shots[s.q - 1].motive; return { vor: von ? [] : vor, rolle: c?.gewicht ?? (!mo?.length || mo.some((x) => x.split(".")[0] === K.wer) ? "haupt" : "neben"), lid: Math.max(h.zu, X.Z.lidStand({ stil: "C" }, Math.min(...h.miene.lid), h.blick[1])), oben: (m[1] - ry) / H, versteckt: ["links", "rechts"].filter((q) => verdeckteHand(X, s, K, h, q, m, rx, tief, B, H)), untertitel: !von && m[1] / H > 0.7 && m[1] / H < 0.84 };
};
/** Umfeld jedes Kopfes in einem Bild */
export const koepfe = async (X, f) => {
  X.nurRaum = true; let r; try { r = await skizze(X, f, B, H); } finally { X.nurRaum = false; }
  const { s, tief, rgba } = r, T = X.M.THREE, aus = [];
  for (const { K, h } of s.figuren) {
    const j = X.M.gelenke(h, 11), P = (q) => X.pix(X.M.imRaum(K.pos, K.k, s.auge, q).toArray(), B, H), m = P([j.kopf[0], j.kopf[1]]), o = P([j.kopf[0], j.kopf[1] - j.H.b]), q = P([j.kopf[0] + j.H.a, j.kopf[1]]), ry = Math.hypot(o[0] - m[0], o[1] - m[1]), rx = Math.hypot(q[0] - m[0], q[1] - m[1]);
    if (m[2] > 1 || m[0] < -rx * 0.8 || m[0] > B + rx * 0.8 || m[1] < -ry * 0.8 || m[1] > H || ry < 8) continue; const rand = Math.max(0, rx - m[0], m[0] + rx - B) / (2 * rx);
    const punkte = []; let blur = 0;
    for (let y = Math.max(2, Math.floor(m[1] - ry * 1.45)); y < Math.min(H - 2, m[1] + ry * 1.45); y++) for (let x = Math.max(2, Math.floor(m[0] - rx * 1.45)); x < Math.min(B - 2, m[0] + rx * 1.45); x++) { const d = Math.hypot((x - m[0]) / rx, (y - m[1]) / ry); if (d > 1.05 && d < 1.45) punkte.push([x, y]); }
    if (punkte.length < 20) continue; const tiefen = punkte.map(([x, y]) => tief[y * B + x]).filter(Number.isFinite).sort((a, b) => a - b); blur = tiefen.length ? unscharf(X, s.id, f, tiefen[tiefen.length >> 1], s.cam, H) : 0;
    const R = Math.round(blur * 0.7), wert = new Map(), L = (x, y) => { const k = y * B + x; let v = wert.get(k); if (v === undefined) { const l = []; for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const i = (Math.min(H - 1, Math.max(0, y + b)) * B + Math.min(B - 1, Math.max(0, x + a))) * 3; l.push(hell(rgba[i], rgba[i + 1], rgba[i + 2])); } wert.set(k, (v = mittel(l))); } return v; };
    const licht = punkte.map(([x, y]) => L(x, y)), sprung = punkte.map(([x, y]) => (Math.abs(L(x + 1, y) - L(x - 1, y)) + Math.abs(L(x, y + 1) - L(x, y - 1))) / 4), anzug = X.leute[K.wer] ?? {}, L3 = lichtAuf(X, s, K, h, anzug), haut = L3 ? X.Z.imBild(X.Z.linear(anzug.skin ?? "#f5cda5"), L3) : hex(anzug.skin ?? "#f5cda5"), farbe = [0, 1, 2].map((c) => mittel(punkte.map(([x, y]) => rgba[(y * B + x) * 3 + c])));
    aus.push({ wer: K.wer, ...(L3 && { neu: gesicht(X, s, K, h, j, { P, m, rx, ry }, tief, B, H) }), rand, gesicht: hell(...haut), umfeld: mittel(licht), abstand: Math.abs(hell(...haut) - mittel(licht)), unruhe: mittel(sprung), selbst: unscharf(X, s.id, f, -new T.Vector3(K.pos[0], 1.2, K.pos[2]).applyMatrix4(s.cam.matrixWorldInverse).z, s.cam, 1920), farbe: Math.hypot(...haut.map((v, i) => v - farbe[i])), grell: licht.filter((v) => v > 228).length / licht.length, blur });
  }
  return aus;
};

/** Winkel zwischen Körper und Kamera, Neigung der Kamera zum Kopf. 0 = genau von vorn, 180 = von hinten */
export const blickwinkel = (X, f) => { const s = X.stand(f); return s.figuren.map(({ K, h }) => {
  const j = X.M.gelenke(h, 11), p = X.M.imRaum(K.pos, K.k, s.auge, [j.kopf[0], j.kopf[1]]), q = X.pix(p.toArray(), 1, 1), seh = [s.auge.x - K.pos[0], s.auge.z - K.pos[2]], cast = X.M.plan.shots[s.q - 1].cast?.find((c) => c.who === K.wer); if (q[2] > 1 || q[0] < 0 || q[0] > 1 || q[1] < 0 || q[1] > 1 || !cast) return null;
  const a = X.M.A.ausrichtung(s.w, s.q, f, cast), g = Math.atan2(seh[0], seh[1]) * G, d = a ? Math.abs(((g - a.koerper + 540) % 360) - 180) : Math.abs(h.dreh ?? 0); return { wer: K.wer, seite: d, neigung: Math.atan2(s.auge.y - p.y, Math.hypot(...seh)) * G };
}).filter(Boolean); };

/** versprochene Schrift: groß genug, scharf, zugewandt, frei, lange genug. Der Kontrast fehlt hier mit Absicht */
export const schrift = (X, sh) => {
  const { M } = X, T = M.THREE, p = M.plan.shots[sh.id - 1], quelle = M.plan.shots[M.T.QUELLE[sh.id - 1] - 1], fehler = [], hinweise = [], zeit = (w) => M.T.beat(sh.id, w);
  for (const r of quelle.requisiten ?? []) { const d = M.R.REQUISITEN[r.was], n = r.name ?? r.was; if (d?.schrift && !(p.lesen ?? []).some((l) => l.was === n)) hinweise.push(`Einstellung ${sh.id}: ${n} trägt Schrift, steht aber nicht unter „lesen“. Soll man es lesen? Sonst {"was": "${n}", "wichtig": false}`); }
  for (const l of p.lesen ?? []) {
    const r = quelle.requisiten?.find((x) => (x.name ?? x.was) === l.was), a = l.ab ? M.T.frame(l.ab) : sh.a, b = Math.min(sh.b, l.dauer ? a + l.dauer : sh.b), hoch = (l.hoehe ?? M.R.REQUISITEN[r?.was]?.schrift ?? 0) * (r?.groesse ?? 1), e = new Set();
    if (l.wichtig === false) continue; if (!hoch) { fehler.push(`Einstellung ${sh.id}, lesen ${l.was}: Buchstabenhöhe unbekannt, „hoehe“ in Metern angeben`); continue; }
    const soll = Math.round(30 * (1 + 0.3 * (l.woerter ?? 1))); if (b - a < soll) e.add(`nur ${b - a} Bilder zu sehen, für ${l.woerter ?? 1} Wörter ${soll}`);
    for (const f of [a, (a + b) >> 1, b - 1]) {
      const s = X.stand(f); s.w.update(s.id, f, s.cam, new T.Scene()); s.w.root.updateMatrixWorld(true); const g = s.w.ding(s.q, r), blatt = []; g.traverse((o) => { if (o.isMesh && o.visible && [o.material].flat()[0].map) blatt.push(o); }); if (!g.visible || !blatt.length) { e.add("nicht zu sehen"); continue; }
      const o = blatt[0], box = new T.Box3().setFromBufferAttribute(o.geometry.attributes.position), c = box.getCenter(new T.Vector3()).applyMatrix4(o.matrixWorld), n = new T.Vector3().fromBufferAttribute(o.geometry.attributes.normal, 0).transformDirection(o.matrixWorld), w = n.angleTo(s.auge.clone().sub(c)) * G, tiefe = -c.clone().applyMatrix4(s.cam.matrixWorldInverse).z, h = (hoch * Math.cos(Math.min(w, 89) / G)) / (2 * tiefe * Math.tan(s.cam.fov / 2 / G)), q = X.pix(c.toArray(), 1, 1);
      if (w > GRENZEN.schraeg) e.add(`${Math.round(w)} Grad schräg zur Kamera`); if (h < GRENZEN.schrift) e.add(`Großbuchstaben ${(h * 100).toFixed(1)} % der Bildhöhe, nötig ${GRENZEN.schrift * 100} %`);
      if (q[2] > 1 || q[0] < 0.05 || q[0] > 0.95 || q[1] < 0.1 || q[1] > 0.95) e.add("am Rand oder außerhalb"); else if (q[1] > 0.72 && q[1] < 0.82) e.add("unter dem Untertitel");
      const u = unscharf(X, s.id, f, tiefe, s.cam, 1); if (u > h * GRENZEN.scharf) e.add(`unscharf (${Math.round((u / h) * 100)} % der Buchstabenhöhe)`);
      const ecken = [[0.2, 0.3], [0.5, 0.3], [0.8, 0.3], [0.2, 0.7], [0.5, 0.7], [0.8, 0.7], [0.5, 0.5]].map(([x, y]) => X.pix(new T.Vector3().lerpVectors(box.min, box.max, 0).set(...["x", "y", "z"].map((k) => { const d = box.max[k] - box.min[k], dims = ["x", "y", "z"].filter((m) => box.max[m] - box.min[m] > 1e-4); return box.min[k] + d * (k === dims[0] ? x : k === dims[1] ? y : 0.5); })).applyMatrix4(o.matrixWorld).toArray(), 1080, 1920));
      for (const { K, h: ha } of s.figuren) for (const seite of ["links", "rechts"]) { const hp = M.imRaum(K.pos, K.k, s.auge, M.gelenke(ha, 7)[seite].h), hq = X.pix(hp.toArray(), 1080, 1920), ht = -hp.clone().applyMatrix4(s.cam.matrixWorldInverse).z, rad = (26 * K.k * 1920) / (2 * ht * Math.tan(s.cam.fov / 2 / G)); if (ht < tiefe + 0.05 && ecken.filter((k) => Math.hypot(k[0] - hq[0], k[1] - hq[1]) < rad).length > 1) e.add(`Hand ${seite} von ${K.wer} liegt vor der Schrift`); }
    }
    for (const x of e) fehler.push(`Einstellung ${sh.id}, lesen ${l.was}: ${x}`);
  }
  return { fehler, hinweise };
};

/** Bildaufbau neuer Clips, an drei Stellen der Einstellung. Fehler ist nur, was die Handlung unlesbar macht und nicht unter `bewusst` steht:
 *  "anschnitt" (Figur am Rand, nur wenn sie kein Motiv ist), "unschaerfe", "verdeckt". Alles andere sind Hinweise */
export const regiefehler = async (X, sh, p) => {
  const F = new Map(), N = new Map(), da = (m, t, f) => m.set(t, [...(m.get(t) ?? []), f]), gewollt = (k) => p.bewusst?.includes(k), q = X.M.plan.shots[X.M.T.QUELLE[sh.id - 1] - 1], motiv = new Set((p.motive ?? []).map((m) => m.split(".")[0])), spielt = (w) => motiv.has(w) || (q.cast ?? []).some((c) => c.who === w && c.on?.length);
  for (const u of [0.2, 0.55, 0.9]) {
    const f = Math.min(sh.b - 1, Math.round(sh.a + (sh.b - sh.a) * u)), K = await koepfe(X, f), ort = (w) => `Einstellung ${sh.id}, ${w}: `; let oben = 1;
    for (const w of motiv) if ((q.cast ?? []).some((c) => c.who === w) && !K.some((k) => k.wer === w)) da(F, `${ort(w)}steht unter motive, ist aber nicht im Bild`, f);
    for (const k of K) {
      const n = k.neu; if (!n) continue; if (n.rolle !== "hinten") oben = Math.min(oben, n.oben);
      if (spielt(k.wer) && k.rand > 0.3 && !(gewollt("anschnitt") && !motiv.has(k.wer))) da(F, `${ort(k.wer)}spielt mit, ist aber vom Bildrand abgeschnitten. Ins Bild holen, oder als Vordergrund „bewusst“: ["anschnitt"] und nicht unter motive`, f);
      if (spielt(k.wer) && k.selbst > GRENZEN.figur && !gewollt("unschaerfe")) da(F, `${ort(k.wer)}spielt mit, ist aber unscharf`, f);
      if (spielt(k.wer) && !gewollt("verdeckt")) for (const v of n.vor) da(motiv.has(k.wer) || !motiv.size ? F : N, ort(k.wer) + v.replace(/ \(.*/, ""), f);
      for (const h of n.versteckt) if ((q.handlungen ?? []).some((x) => x.wer === k.wer && x.hand === h && !x.unsichtbar)) da(F, `${ort(k.wer)}Hand ${h} macht eine Handlung, steckt aber hinter einem Ding. Kamera oder Hand wechseln`, f);
      if (k.gesicht < GRENZEN.dunkel[n.rolle] && k.rand < 0.6) da(N, `${ort(k.wer)}Gesicht zu dunkel für seine Rolle (${n.rolle})`, f);
      if (n.untertitel) da(motiv.has(k.wer) ? F : N, `${ort(k.wer)}Gesicht liegt im Streifen der Untertitel`, f); if (motiv.has(k.wer) && n.lid > GRENZEN.lid) da(N, `${ort(k.wer)}Augen fast geschlossen. Ist die Figur wirklich müde?`, f);
    }
    if (K.length && oben < 1 && oben > GRENZEN.leer && !gewollt("leere")) da(N, `Einstellung ${sh.id}: über den Köpfen bleiben ${Math.round(oben * 100)} % des Bildes frei. Näher heran oder Kamera senken`, f);
  }
  const text = (m) => [...m].map(([t, l]) => `${t} (Bild ${l.join(", ")})`); return { fehler: text(F), hinweise: text(N) };
};

export const bildPruefen = async (X, wahl = null) => {
  const fehler = [], hinweise = [], werte = [], seiten = [], plan = X.M.plan;
  for (const sh of X.M.SHOTS) {
    if (wahl && !wahl.includes(sh.id)) continue; const p = plan.shots[sh.id - 1], s = schrift(X, sh); fehler.push(...s.fehler); hinweise.push(...s.hinweise);
    const f = Math.min(sh.b - 1, Math.round(sh.a + (sh.b - sh.a) * 0.6)), w = blickwinkel(X, f); if (!w.length) continue;
    const wichtig = new Set([...(p.motive ?? []).map((m) => m.split(".")[0]), ...(p.cast ?? []).filter((c) => c.on?.some((o) => o.aus)).map((c) => c.who)]), vorn = w.every((x) => x.seite <= GRENZEN.frontal && Math.abs(x.neigung) <= GRENZEN.flach); seiten.push({ id: sh.id, vorn, w }); if (!p.weiter && !p.blickwinkel) hinweise.push(`Einstellung ${sh.id}: „blickwinkel“ fehlt. Warum von hier?${vorn ? " Die Kamera steht gerade vor allen Figuren" : ""}`);
    for (const k of await koepfe(X, f)) {
      if (wichtig.size && !wichtig.has(k.wer)) continue; werte.push({ id: sh.id, f, ...k }); const g = [];
      if (k.abstand < GRENZEN.abstand && k.farbe < GRENZEN.farbe) g.push(`Gesicht so hell und farbig wie der Hintergrund (${Math.round(k.gesicht)} zu ${Math.round(k.umfeld)})`); if (k.rand > 0.3) g.push(`spielt mit, aber ${Math.round(k.rand * 100)} % des Kopfes liegen außerhalb. Gewollt (Blick über die Schulter)?`); if (k.selbst > GRENZEN.figur) g.push(`spielt mit, ist aber unscharf (${k.selbst.toFixed(1)} Bildpunkte)`); if (k.unruhe > GRENZEN.unruhe) g.push(`unruhiger Hintergrund (${k.unruhe.toFixed(1)})`); if (k.grell > GRENZEN.grell) g.push(`${Math.round(k.grell * 100)} % grelles Licht direkt am Kopf`);
      if (g.length) hinweise.push(`Einstellung ${sh.id}, ${k.wer}: ${g.join(", ")}`);
    }
    if (plan.figuren === "C") { const e = await regiefehler(X, sh, p); fehler.push(...e.fehler); hinweise.push(...e.hinweise); }
  }
  const n = seiten.length, v = seiten.filter((x) => x.vorn).length; if (!wahl && n > 4 && v === n) hinweise.push(`Alle ${n} Einstellungen mit Figuren sind gerade von vorn gefilmt. Ist das gewollt?`); else if (n) hinweise.push(`Blick auf Figuren: ${v} von ${n} Einstellungen gerade von vorn (Zählung, keine Quote)`);
  return { fehler, hinweise, werte, seiten };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const d = process.argv[2], e = await bildPruefen(await buehneFuer(d.endsWith(".json") ? d : `projects/${d}/shots.json`), process.argv[3]?.split(",").map(Number));
  for (const x of e.werte) console.log(`Einstellung ${x.id} ${x.wer.padEnd(14)} Gesicht ${x.gesicht.toFixed(0)} Umfeld ${x.umfeld.toFixed(0)} Farbe ${x.farbe.toFixed(0)} Unruhe ${x.unruhe.toFixed(1)} grell ${(x.grell * 100).toFixed(0)} %`);
  for (const x of e.seiten) console.log(`Einstellung ${x.id} Kamera ${x.w.map((k) => `${k.wer} ${Math.round(k.seite)}° seitlich, ${Math.round(k.neigung)}° ${k.neigung < 0 ? "von unten" : "von oben"}`).join("; ")}`);
  for (const x of e.fehler) console.log(`FAIL ${x}`); for (const x of e.hinweise) console.log(`HINWEIS ${x}`); process.exit(e.fehler.length ? 1 : 0);
}
