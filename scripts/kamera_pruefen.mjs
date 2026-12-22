// Prüft die Kameras eines Clips mit Regieplan an jedem Bild, mit der Kamera, die jeder Ort wirklich an three.js übergibt.
// Kein Render, kein Bild: gerechnet wird nur, wo die `motive` einer Einstellung liegen. Verdeckung sieht man so nicht.
//
// usage: node scripts/kamera_pruefen.mjs <name> [--json]
// Ergebnis: {bilder, motive, hinweise, offen}. Hinweise sind Fragen an die Regie, keine Fehler; was Absicht ist, steht in "bewusst".
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT, laden } from "./ts_bundle.mjs";

const strecke = (l) => { // [3,4,5,9] -> "3-5, 9"
  const t = []; for (const f of l) { const x = t[t.length - 1]; if (x && f === x[1] + 1) x[1] = f; else t.push([f, f]); }
  return t.slice(0, 3).map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(", ") + (t.length > 3 ? ` und ${t.length - 3} weitere` : "");
};

export const kameraPruefen = async (name, o = {}) => {
  const M = await laden(`export * as S from "./src/videos/${name}/shots.ts"; export { SETS } from "./src/videos/${name}/sets.ts"; export { punktIn } from "./src/sets/clip.ts"; export { koerperpunkt } from "./src/sets/place.ts";
    export { kasten, befund, RAENDER } from "./src/lib/bildfeld.ts"; export * as THREE from "three"; export { default as plan } from "./projects/${name}/shots.json";`, o);
  const { S, SETS, plan, THREE } = M, T = S.T;
  if (T?.fassung !== 2) throw new Error(`${name} hat keinen Regieplan (docs/REGIE.md)`);
  const meta = path.join(ROOT, "projects", name, "short.json"), lang = existsSync(meta) && JSON.parse(readFileSync(meta, "utf8")).format === "long";
  const aspect = o.aspect ?? (lang ? 16 / 9 : 9 / 16), R = { ...M.RAENDER[aspect > 1 ? "long" : "short"], ...(plan.raender ?? {}) };
  const hinweise = [], offen = [], welten = new Map(), enden = []; let bilder = 0, motive = 0;
  for (const sh of S.PSHOTS) {
    const { id, a, b } = sh, s = plan.shots[id - 1], ok = (x) => s.bewusst?.includes(x), wo = `Einstellung ${id}`, set = SETS[id];
    let w = welten.get(set);
    if (w === undefined) { try { w = set.make({}); } catch (e) { w = null; offen.push(`Ort ${s.place}: ohne Browser nicht aufzubauen (${String(e.message).split("\n")[0]})`); } welten.set(set, w); }
    if (!w) continue;
    const cam = new THREE.PerspectiveCamera(40, aspect, 0.12, 1500), scene = new THREE.Scene(), blick = new THREE.Vector3(), vorher = new THREE.Vector3();
    const lib = w.def && w.castAt, frei = M.punktIn(plan, T, id, w.def);
    /** Punkt und Größe; Figuren mit bewegtem Boden und seitlicher Hand */
    const punkt = (n, f) => {
      if (!n.includes(".")) return { p: T.ortVon(n, f), g: T.groesse(n) };
      frei(n, f);
      const [wer, teil] = n.split("."), q = w.quelle(id), c = w.plan(id).cast.find((x) => x.who === wer), k = M.koerperpunkt(w, q, f, c, teil, w);
      const rechts = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion).setY(0).normalize();
      return { p: [k.pos[0] + rechts.x * k.seit, k.pos[1], k.pos[2] + rechts.z * k.seit], g: teil === "kopf" ? [0.32, 0.48, 0.32] : undefined, weg: k.weg };
    };
    const namen = s.motive ?? [], funde = {}, nah = [], dreh = [], bahn = Object.fromEntries(namen.map((n) => [n, []]));
    const wisch = s.kamera?.some((x) => x.wisch);
    if (!namen.length) offen.push(`${wo}: keine motive genannt, Bildausschnitt nicht geprüft`);
    motive += namen.length;
    for (let f = a; f < b; f++) {
      w.update(id, f, cam, scene); bilder++;
      cam.getWorldDirection(blick);
      if (f > a && (blick.angleTo(vorher) * 180) / Math.PI > 4) dreh.push(f);
      vorher.copy(blick);
      for (const n of namen) {
        const { p, g, weg } = punkt(n, f), k = M.kasten(cam, p, g), was = weg ? "ist ausgeblendet" : M.befund(k, R);
        if (was) ((funde[n] ??= {})[was] ??= []).push(f);
        if (cam.position.distanceTo(new THREE.Vector3(...p)) - Math.max(...(g ?? [0])) / 2 < 0.25) nah.push(f);
        bahn[n].push({ x: (k.x0 + k.x1) / 2, d: cam.position.distanceTo(new THREE.Vector3(...p)) * Math.tan((cam.fov * Math.PI) / 360), v: cam.position.clone().sub(new THREE.Vector3(...p)).setY(0) });
      }
    }
    for (const [n, x] of Object.entries(funde)) for (const [was, l] of Object.entries(x)) if (!ok("anschnitt")) hinweise.push(`${wo}: ${n} ${was}, Bild ${strecke(l)} (${l.length} von ${b - a})`);
    if (nah.length && !ok("naehe")) hinweise.push(`${wo}: Kamera kommt einem Motiv näher als 25 cm, Bild ${strecke([...new Set(nah)])}`);
    if (dreh.length && !wisch && !ok("drehung")) hinweise.push(`${wo}: Kamera dreht schneller als 4 Grad je Bild, Bild ${strecke(dreh)}`);
    const zu = (n) => (bahn[n] ? n : `${n}.kopf`), platz = (seite, x) => (seite === "rechts" ? 1 - x : x);
    for (const [n, seite] of Object.entries(s.blick ?? {})) { const l = bahn[zu(n)]; if (l && !ok("anschnitt") && platz(seite, l[l.length >> 1].x) < 0.35) hinweise.push(`${wo}: ${n} schaut nach ${seite}, hat dort aber wenig Raum`); }
    for (const [n, seite] of Object.entries(s.richtung ?? {})) {
      const l = bahn[zu(n)]; if (!l || ok("bewegung")) continue;
      const dx = l[l.length - 1].x - l[0].x;
      if (Math.abs(dx) > 0.03 && (dx > 0) !== (seite === "rechts")) hinweise.push(`${wo}: ${n} soll nach ${seite}, läuft im Bild aber nach ${dx > 0 ? "rechts" : "links"}`);
      else if (platz(seite, l[l.length - 1].x) < 0.15) hinweise.push(`${wo}: ${n} läuft nach ${seite} fast aus dem Bild`);
    }
    // ---------- Anschluss an die Einstellung davor ----------
    const v = enden[id - 2], sv = plan.shots[id - 2];
    if (v && sv.place === s.place) {
      const beide = namen.filter((n) => v.bahn[n]?.length), n0 = beide[0];
      if (n0 && !ok("sprung")) {
        const p = v.bahn[n0].at(-1), q = bahn[n0][0], win = (p.v.angleTo(q.v) * 180) / Math.PI, gr = Math.max(p.d / q.d, q.d / p.d);
        if (win < 20 && gr < 1.4) hinweise.push(`${wo}: fast dasselbe Bild von ${n0} wie davor (${win.toFixed(0)} Grad, Größe ${gr.toFixed(2)}-fach). Der Schnitt wirkt wie ein Ruckler`);
      }
      for (let i = 0; i < beide.length; i++) for (let j = i + 1; j < beide.length; j++) {
        const alt = v.bahn[beide[i]].at(-1).x - v.bahn[beide[j]].at(-1).x, neu = bahn[beide[i]][0].x - bahn[beide[j]][0].x;
        if (alt * neu < 0 && Math.min(Math.abs(alt), Math.abs(neu)) > 0.08 && !ok("achse")) hinweise.push(`${wo}: ${beide[i]} und ${beide[j]} tauschen die Seiten (Achsensprung)`);
      }
      if (lib && !s.weiter && !ok("zustand")) for (const [ci, c] of (s.cast ?? []).entries()) {
        const vi = (w.plan(id - 1).cast ?? []).findIndex((x) => x.who === c.who); if (vi < 0) continue;
        const x = w.castAt(id - 1, a - 1, vi), y = w.castAt(id, a, ci), d = Math.hypot(x.x - y.x, x.z - y.z);
        if (d > 0.3) hinweise.push(`${wo}: ${c.who} steht ${d.toFixed(1)} m weiter als am Ende der Einstellung davor`);
        if ((x.hold ?? "") !== (y.hold ?? "")) hinweise.push(`${wo}: ${c.who} hält ${y.hold ?? "nichts"}, davor ${x.hold ?? "nichts"}`);
      }
    }
    enden[id - 1] = { bahn };
  }
  return { bilder, motive, hinweise, offen: [...offen, "Verdeckung und Bildwirkung (erst am Bild zu sehen)"] };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [name, art] = process.argv.slice(2);
  if (!name) { console.error("usage: node scripts/kamera_pruefen.mjs <name> [--json]"); process.exit(1); }
  try {
    const e = await kameraPruefen(name);
    if (art === "--json") console.log(JSON.stringify(e));
    else { for (const h of e.hinweise) console.log(`HINWEIS  ${h}`); for (const x of e.offen) console.log(`nicht geprüft: ${x}`); console.log(`${e.bilder} Bilder, ${e.motive} Motive, ${e.hinweise.length} Hinweise`); }
  } catch (e) { console.error(`FEHLER Kamera von ${name}: ${e.message}`); process.exit(1); }
}
