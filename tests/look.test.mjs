// Look-Profile und Licht je Zeichenfläche (docs/LICHT.md, Q-05, Q-06). Der echte Renderer von three.js läuft gegen eine Attrappe: kein Bild.
import test from "node:test";
import assert from "node:assert/strict";
import { laden } from "../scripts/ts_bundle.mjs";
import { attrappe } from "./gl_attrappe.mjs";
import { readFileSync } from "node:fs";

const roh = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const M = await laden(`export * as L from "./src/lib/look.ts"; export { regie } from "./src/lib/regie.ts"; export { librarySets } from "./src/sets/clip.ts"; export { LIBRARY } from "./src/sets/index.ts"; export { CAST } from "./src/sets/place.ts";
  export { RoomWorld, personAt, INSIDE } from "./src/lib/room.ts"; export { twoTone, TONE, CHAR } from "./src/videos/pigeon/shade.ts"; export { lam } from "./src/videos/pigeon/build.ts"; export { CARD_K, eigenesLicht } from "./src/videos/pigeon/cardshade.ts";
  export { addLamp } from "./src/lib/lamps.ts"; export { GradeEffect, GRADES, monoTangents } from "./src/videos/pigeon/grade.ts"; export { LOOK } from "./src/videos/pigeon/lights.ts"; export * as THREE from "three"; export { BloomEffect, HueSaturationEffect, VignetteEffect } from "postprocessing";
  export { WAL, RoomWorld as WalWelt } from "./src/videos/whalefull/room.ts"; export { TONE as WT } from "./src/videos/pigeon/shade.ts";`, { ersatz: {
  "src/videos/whalefull/room.ts": roh("src/videos/whalefull/room.ts") + "\nexport const WAL = { EVENING, NIGHT, WARM };", "src/videos/whalefull/shots.ts": `export type Light = string; export const PSHOTS = ["day", "warm", "golden", "night"].map((light, i) => ({ id: i + 1, a: i * 10, b: i * 10 + 10, light })) as any;` } });
const { THREE, L } = M, STIMMUNG = ["day", "warm", "golden", "night"], ALLE = Object.keys(L.PROFILE);
// 4 Zeilen, je 2 s; Wort „los“ in jeder
const Z = [0, 1, 2, 3].map((i) => ({ id: i, text: "Jetzt gehts los.", start: i * 2, end: i * 2 + 1.4 })), W = Z.flatMap((z) => ["Jetzt", "gehts", "los."].map((w, i) => ({ w, s: z.start + i * 0.5, e: z.start + i * 0.5 + 0.4 })));
const machPlan = (shots, look = "wal", mehr = {}) => ({ fassung: 2, ...(look ? { look } : {}), ...mehr, shots: shots.map((s, i) => ({ place: "p", zweck: "x", ...(i ? { ab: { zeile: i } } : {}), ...s })) });
const licht = (shots, look, mehr) => { const p = machPlan(shots, look, mehr), T = M.regie(Z, W, p); return { T, P: L.lichtplan(p, T) }; };
const KAM = { pos: [0, 1.5, 4], look: [0, 1, 0], fov: 40, roll: 0 };
const bauen = (T, { cam = () => KAM, himmel = true, bau = () => {} } = {}) => { const S = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] })); class Ort extends M.RoomWorld { constructor() { super(cam, S); this.dust = false; if (himmel) this.addSkyDome(); this.root.add(new THREE.Mesh(new THREE.BoxGeometry(), M.twoTone(new THREE.MeshLambertMaterial()))); bau(this); } stage() { return { places: [M.personAt("a", M.CAST.chef, 0, 0, { mode: "stand" })], fx: [] }; } } return new Ort(); };
const flaeche = (T, P, o) => { const A = attrappe(), r = new THREE.WebGLRenderer({ context: A.gl, canvas: A.canvas }), s = new THREE.Scene(), c = new THREE.PerspectiveCamera(40, 9 / 16), w = bauen(T, o), satz = P && M.eigenesLicht(r); if (P) w.beleuchten(satz, P); s.add(w.root);
  return { A, r, w, c, s, satz, stelle: (id, f) => w.update(id, f, c, s), male: () => { A.zuege.length = 0; r.render(s, c); return { welt: A.zuege.filter((z) => z.uLitCol), karte: A.zuege.filter((z) => z.uCharTint) }; } }; };
const zahlen = (satz) => Object.fromEntries([...Object.entries(satz.TONE), ...Object.entries(satz.CHAR), ...Object.entries(satz.KARTE ?? {})].map(([k, u]) => [k, u.value.toArray?.() ?? u.value]));
const nah = (a, b, was) => { const x = [a].flat(9), y = [b].flat(9); assert.equal(x.length, y.length, was); x.forEach((v, i) => assert.ok(Math.abs(v - y[i]) < 1e-6, `${was}: ${x} statt ${y}`)); };

test("Profil wal trägt genau die Lichtwerte des Wal-Videos", () => {
  const S = L.PROFILE.wal.stimmungen;
  for (const [k, o] of [["warm", "WARM"], ["golden", "EVENING"], ["night", "NIGHT"]]) assert.deepEqual(S[k].licht, M.WAL[o]);
  assert.deepEqual([S.warm.licht.lit, S.warm.licht.shade, S.warm.licht.lift], [[1.62, 1.3, 0.98], [0.3, 0.27, 0.48], [0.06, 0.05, 0.13]]);
  // Nachbearbeitung gegen den Quelltext des Originals
  const q = roh("src/videos/whalefull/WhaleFull.tsx"), z = (re) => Number(q.match(re)[1]);
  for (const s of STIMMUNG) { assert.deepEqual([S[s].saettigung, S[s].belichtung, S[s].bloom, S[s].vignette.offset, S[s].vignette.darkness], [z(/HueSaturationEffect\(\{ saturation: ([\d.]+)/), z(/toneMappingExposure: ([\d.]+)/), z(/intensity: ([\d.]+)/), z(/offset: ([\d.]+)/), z(/darkness: ([\d.]+)/)]); assert.deepEqual(S[s].grade, M.GRADES.day); }
  assert.match(q, /gradeFor\(fx\.grade, "day"\)/);
});
test("neue Engine mit Profil wal lädt dieselben Werte in den Shader wie der Wal-Code, innen wie außen", () => {
  class Wal extends M.WalWelt { constructor() { super(() => KAM); this.dust = false; } stage() { return { places: [], fx: [] }; } }
  const wal = new Wal(), { T, P } = licht(STIMMUNG.map((light) => ({ light })));
  for (const himmel of [true, false]) { const n = flaeche(T, P, { himmel }); assert.equal(n.w.inside, !himmel);
    STIMMUNG.forEach((_, i) => {
      const c = new THREE.PerspectiveCamera(40, 9 / 16), f = T.A(i + 1); wal.update(i + 1, i * 10, c, new THREE.Scene()); const soll = zahlen({ TONE: M.TONE, CHAR: M.CHAR }); n.stelle(i + 1, f); const ist = zahlen(n.satz);
      for (const k of Object.keys(soll)) nah(ist[k], soll[k], `${STIMMUNG[i]} ${k}`);
      const sonne = (w) => { let d; w.root.traverse((x) => { if (x.isDirectionalLight) d = x; }); return [...d.position.clone().sub(d.target.position).normalize().toArray(), d.intensity, d.color.getHex()]; }; nah(sonne(n.w), sonne(wal), `Sonne ${STIMMUNG[i]}`);
      const { welt, karte } = n.male(); nah(welt[0].uLitCol, L.PROFILE.wal.stimmungen[STIMMUNG[i]].licht.lit, "hochgeladen"); nah(karte[0].uCharTint, L.PROFILE.wal.stimmungen[STIMMUNG[i]].licht.charTint, "Karte"); assert.equal(karte[0].uFigLampe, 0);
    }); }
});
test("Nachbearbeitung kommt in den echten Effekten an und hängt nicht vom Bild davor ab", () => {
  const fx = { sat: new M.HueSaturationEffect({ saturation: 0.32 }), bloom: new M.BloomEffect({ intensity: 9 }), vig: new M.VignetteEffect(), grade: new M.GradeEffect(M.GRADES.golden, 0.2) }, gl = { toneMappingExposure: 1.3 };
  L.nachbearbeiten(fx, gl, L.PROFILE.wal.stimmungen.night);
  assert.deepEqual([gl.toneMappingExposure, fx.sat.saturation, fx.bloom.intensity, fx.vig.offset, fx.vig.darkness, fx.grade.amount], [1, 0.12, 0.5, 0.32, 0.42, 1]);
  assert.deepEqual(fx.grade.uniforms.get("gradeKy").value, M.GRADES.day.ky); assert.deepEqual(fx.grade.uniforms.get("gradeKm").value, M.monoTangents(M.GRADES.day.ky));
});
test("Q-06: Zwei Zeichenflächen bleiben getrennt, an Welt, Figur und gemeinsamem Material, auch neben einem alten Clip", () => {
  const { T, P } = licht([{ light: "day" }, { light: "night" }]), gemeinsam = new THREE.Mesh(new THREE.BoxGeometry(), M.lam("testLicht", () => ({ color: "#aa8866" }))), dazu = { bau: (w) => { w.root.add(gemeinsam.clone()); M.addLamp(w.root, [1, 2, 1]); } };
  const a = flaeche(T, P, dazu), b = flaeche(T, P, dazu), alt = flaeche(T, undefined, dazu), S = L.PROFILE.wal.stimmungen;
  const pruef = (x, s, was) => { const { welt, karte } = x.male(); assert.ok(welt.length >= 2 && karte.length >= 1, `${was}: ${welt.length} Dinge, ${karte.length} Karten`); welt.forEach((z) => { nah(z.uLitCol, S[s].licht.lit, was); nah(z.uShadeCol, S[s].licht.shade, was); nah(z.uSat, S[s].sat, was); }); karte.forEach((z) => { nah(z.uCharTint, S[s].licht.charTint, was); nah(z.uSideTint, S[s].licht.sideTint, was); }); };
  for (const [fa, fb] of [[0, 60], [5, 61], [3, 90], [40, 62]]) { a.stelle(1, fa); b.stelle(2, fb); alt.stelle(2, fb); pruef(a, "day", "A nach B"); pruef(b, "night", "B"); b.stelle(2, fb); a.stelle(1, fa); pruef(b, "night", "B nach A"); pruef(a, "day", "A"); }
  for (const [n, u] of [...Object.entries(M.TONE), ...Object.entries(M.CHAR), ...Object.entries(M.CARD_K)]) for (const x of [a, b]) { const e = { ...x.satz.TONE, ...x.satz.CHAR, ...x.satz.KARTE }[n]; assert.notEqual(e, u, n); if (typeof u.value === "object") assert.notEqual(e.value, u.value, n); }
  assert.notEqual(a.satz.TONE.uLitCol.value, b.satz.TONE.uLitCol.value);
  // der alte Weg bleibt, wie er war: zwei Welten ohne eigenes Licht teilen sich die Werte
  const c = flaeche(T, undefined), d = flaeche(T, undefined); c.stelle(1, 0); const vor = c.male().welt[0].uLitCol; d.stelle(2, 60); assert.notDeepEqual(c.male().welt[0].uLitCol, vor);
  assert.throws(() => M.eigenesLicht(c.r), /vor dem ersten Bild/); assert.equal(M.eigenesLicht(a.r), a.satz);
});
test("kein neuer Shader je Bild, und der Kartenshader alter Clips ist Zeichen für Zeichen der alte", async () => {
  const { T, P } = licht([{ light: "day" }, { light: "night" }]), a = flaeche(T, P, { bau: (w) => M.addLamp(w.root, [1, 2, 1]) }); a.stelle(1, 0); a.male(); const n = a.A.quellen.length; for (const f of [1, 30, 59]) { a.stelle(1, f); a.male(); } a.stelle(2, 60); a.male(); assert.equal(a.A.quellen.length, n); assert.ok(a.A.quellen.some((q) => /uFigLampe/.test(q.f)));
  const O = await laden(`export { twoTone } from "./src/videos/pigeon/shade.ts"; export { cardShade } from "./src/videos/pigeon/cardshade.ts"; export * as THREE from "three";`, { ref: "cd62b982" }), N = await laden(`export { twoTone } from "./src/videos/pigeon/shade.ts"; export { cardShade } from "./src/videos/pigeon/cardshade.ts"; export * as THREE from "three";`);
  const text = (X) => ["twoTone", "cardShade"].map((k) => { const m = X[k](new X.THREE.MeshLambertMaterial()), sh = { uniforms: {}, fragmentShader: X.THREE.ShaderLib.lambert.fragmentShader }; m.onBeforeCompile(sh, {}); return [sh.fragmentShader, Object.keys(sh.uniforms), m.customProgramCacheKey()]; }); assert.deepEqual(text(N), text(O));
});
test("jede Fabrik, die TONE oder CHAR bindet, geht über satzVon", () => {
  for (const f of ["shade", "cardshade"]) { const q = roh(`src/videos/pigeon/${f}.ts`); for (const z of q.match(/Object\.assign\(sh\.uniforms.*/g)) assert.match(z, /satz/); }
});
test("Stimmung und Profil je Einstellung, geplanter Wechsel, jede Reihenfolge gleich", () => {
  const { T, P } = licht([{ light: "day", licht: { wechsel: [{ ab: { zeile: 0, wort: "los" }, dauer: 20, auf: "night" }] } }, { weiter: true }, { light: "warm", look: "lampen" }, { light: "warm" }]);
  const S = L.PROFILE, st = (id, f) => P.stand(id, f).z;
  assert.deepEqual(st(1, 0), L.loese({ look: "wal", light: "day" }).z); nah(st(1, 30).licht.lit, S.wal.stimmungen.day.licht.lit, "bis zum Wort unverändert"); nah(st(1, 40).licht.lit, [0, 1, 2].map((i) => (S.wal.stimmungen.day.licht.lit[i] + S.wal.stimmungen.night.licht.lit[i]) / 2), "Mitte");
  nah(st(1, 50).licht.lit, S.wal.stimmungen.night.licht.lit, "fertig"); assert.deepEqual(st(2, 60), st(1, 59)); nah(st(3, 120).licht.lit, M.INSIDE.warm.lit, "lampen"); assert.equal(st(3, 120).lampen, 1.3); nah(st(4, 180).licht.lit, [1.62, 1.3, 0.98], "wal");
  assert.equal(st(1, 40).wolkenDeckung, 0); for (let f = 31; f < 50; f++) assert.ok(st(1, f).licht.lit[0] < st(1, f - 1).licht.lit[0]);
  const a = flaeche(T, P), id = (f) => T.SHOTS.find((s) => f < s.b).id, foto = (x, f) => { x.stelle(id(f), f); return JSON.stringify([zahlen(x.satz), x.w.root.children.filter((c) => c.isLight || c.isSprite).map((c) => [c.position.toArray(), c.intensity, c.color?.getHex(), c.visible, c.material?.opacity]), x.s.fog?.color.getHex()]); };
  const F = [0, 29, 35, 40, 49, 50, 59, 60, 119, 120, 179, 180, 200], vor = F.map((f) => foto(a, f)); assert.deepEqual([...F].reverse().map((f) => foto(a, f)).reverse(), vor); F.forEach((f, i) => assert.equal(foto(flaeche(T, P), f), vor[i], `frisch, Bild ${f}`));
});
test("Licht steht bei Kamerafahrt und Schnitt still, nur der Plan bewegt es", () => {
  const kreis = (id, f) => ({ ...KAM, pos: [4 * Math.sin(f / 20), 1.5, 4 * Math.cos(f / 20)] }), { T, P } = licht([{ light: "warm" }, { light: "warm" }, { light: "warm", licht: { sonne: [-60, 40] } }]), a = flaeche(T, P, { cam: kreis });
  const richtung = (id, f) => { a.stelle(id, f); const s = a.w.root.children.find((c) => c.isDirectionalLight); return s.position.clone().sub(s.target.position).normalize().toArray(); };
  const r = richtung(1, 0); for (const [id, f] of [[1, 30], [1, 59], [2, 60], [2, 100]]) nah(richtung(id, f), r, `Bild ${f}`); const n = richtung(3, 130); assert.ok(Math.abs(n[1] - Math.sin((40 * Math.PI) / 180)) < 1e-6 && n[0] < 0); assert.match(T.hinweise.join("\n"), /Einstellung 3: Sonne einmal aus dem Plan/);
  // über 105 Grad wird nicht mehr still gekappt, die Bühne sagt es
  const v = licht([{ licht: { sonne: [160, 30] } }]), b = flaeche(v.T, v.P); b.stelle(1, 0); const s = b.w.root.children.find((c) => c.isDirectionalLight).position; assert.ok(s.z > 40, "Sonne hinter der Kamera"); assert.match(v.T.hinweise.join(), /fast hinter der Kamera/);
});
test("Abweichungen wirken einzeln, Profile bleiben unverändert", () => {
  const vorher = JSON.stringify(L.PROFILE), w = { look: "wal", light: "warm" }, b = L.loese(w).z, z = L.loese({ ...w, staerke: 0.5, schattenhell: 0.5, lampen: 2, dunst: { ab: 4, bis: 20, max: 0.3 }, figur: { hell: 0.8, schattenhell: 0.52, verlauf: 2, lampen: 0.4, wirft: true } }).z;
  nah(z.licht.lit, [0.81, 0.65, 0.49], "lit"); nah(z.licht.shade, [0.15, 0.135, 0.24], "shade"); assert.deepEqual([z.lampen, z.figurLampen, z.figurHell, z.licht.charShade, z.figurWirft, z.licht.charGrad, z.dunst.max], [2, 0.4, 0.8, 0.52, true, b.licht.charGrad * 2, 0.3]);
  assert.deepEqual([z.belichtung, z.bloom, z.saettigung], [b.belichtung, b.bloom, b.saettigung]); assert.equal(JSON.stringify(L.PROFILE), vorher); assert.throws(() => { L.PROFILE.wal.stimmungen.day.licht.lit[0] = 9; }, TypeError);
  const m = L.mische(b, z, 0.5); assert.deepEqual([m.dunst.near, m.dunst.max], [4, 0.15]); assert.equal(L.mische(b, z, 0), b); assert.equal(L.mische(b, z, 1), z);
});
test("Fehler im Lichtplan werden genannt, nichts wird still gekappt", () => {
  const schlecht = (s, re, look) => assert.throws(() => licht([s].flat(), look), re);
  schlecht({}, /look „ricks“ gibt es nicht \(wal, lampen\)/, "ricks"); schlecht({ look: "toString" }, /gibt es nicht/); schlecht({ licht: { staerke: NaN } }, /staerke muss eine Zahl von 0\.1 bis 2 sein, ist NaN/); schlecht({ licht: { staerke: 5 } }, /ist 5/); schlecht({ licht: { schattenhell: "1" } }, /Zahl/);
  schlecht({ licht: { bloom: 2 } }, /Feld „bloom“ gibt es nicht/); schlecht({ licht: { figur: { glanz: 1 } } }, /figur: Feld „glanz“/); schlecht({ licht: { sonne: [200, 20] } }, /Seite -180 bis 180/); schlecht({ licht: { sonne: [0, Infinity] } }, /sonne/); schlecht({ licht: { dunst: { ab: 5, bis: 2, max: 0.1 } } }, /dunst braucht/); schlecht({ licht: [] }, /muss \{/); schlecht({ licht: { figur: { schattenhell: 0 } } }, /schattenhell muss eine Zahl von 0\.2/);
  schlecht({ licht: { wechsel: [{ ab: { bild: 5 } }] } }, /dauer \(Bilder\) oder bis/); schlecht({ licht: { wechsel: [{ ab: { bild: 5 }, dauer: 0 }] } }, /ganze Zahl ab 1/); schlecht({ licht: { wechsel: [{ ab: { bild: 5 }, dauer: 9, auf: "dawn" }] } }, /auf „dawn“/); schlecht({ licht: { wechsel: [{ ab: { zeile: 0, wort: "nie" }, dauer: 9 }] } }, /„nie“ steht nicht/);
  schlecht([{ licht: { wechsel: [{ ab: { bild: 50 }, dauer: 20 }] } }, {}], /erst bei Bild 70 fertig, die Bühne endet bei Bild 60/); schlecht([{ licht: { wechsel: [{ ab: { bild: 5 }, dauer: 20 }, { ab: { bild: 10 }, dauer: 5 }] } }], /noch ein Wechsel im Gang/); schlecht({ licht: { wechsel: [{ ab: { bild: 5 }, dauer: 9, figur: { wirft: true } }] } }, /wirft kann nicht weich/);
  schlecht([{}, { weiter: true, licht: {} }], /licht kommt mit weiter/); schlecht({ licht: {} }, /brauchen „look“ im Plan/, null);
  const o = licht([{}], null); assert.equal(o.P, undefined); assert.match(o.T.hinweise.join(), /altes? Engine-Licht/); assert.match(licht([{ licht: { staerke: 0.4 } }]).T.hinweise.join(), /Figuren bleiben gleich hell/);
  const { T, P } = licht([{}]), w = bauen(T); w.ownLight = { lit: [0, 0, 0] }; w.bloom = 0.2; assert.throws(() => w.beleuchten(M.eigenesLicht({}), P), /setzt selbst ownLight, bloom/);
});
test("das Beispiel in LICHT.md läuft", () => {
  const p = JSON.parse(roh("docs/LICHT.md").match(/```json\n([\s\S]*?)```/)[1]), T = M.regie(Z, W, p), P = L.lichtplan(p, T), x = P.stand(2, 60).z; assert.deepEqual(x.licht.lit, L.PROFILE.lampen.stimmungen.night.licht.lit); assert.equal(P.stand(3, 130).z.licht.charShade, 0.52);
});
test("alle Orte der Bibliothek nehmen jedes Profil an, Sonne des Orts gilt vor dem Profil", () => {
  for (const [ort, def] of Object.entries(M.LIBRARY)) for (const look of ALLE) {
    const p = machPlan([{ place: ort, light: "warm", kamera: [{ von: Object.keys(def.angles)[0] }] }], look), T = M.regie(Z, W, p), { SETS, LOOK } = M.librarySets(p, T, T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] }))), w = SETS[1].make({}), satz = M.eigenesLicht({}), c = new THREE.PerspectiveCamera(40, 9 / 16);
    w.beleuchten(satz, LOOK); w.update(1, 10, c, new THREE.Scene()); nah(satz.TONE.uLitCol.value.toArray(), L.PROFILE[look].stimmungen.warm.licht.lit, `${ort} ${look}`);
    const s = w.root.children.find((x) => x.isDirectionalLight), d = s.position.clone().sub(s.target.position).normalize(); if (def.sun) nah(d.toArray(), w.shotSun(1).toArray(), `Sonne ${ort}`); else if (def.sonne) nah(d.toArray(), new THREE.Vector3(...def.sonne).normalize().toArray(), `Sonne ${ort}`); else nah(d.y, Math.sin((L.PROFILE[look].stimmungen.warm.sonne[1] * Math.PI) / 180), `Sonne ${ort}`);
    assert.equal(T.hinweise.some((h) => /gerechnet wird wie bisher mit 105/.test(h)), Math.abs(def.sun?.[0] ?? 0) > 105);
  }
});
