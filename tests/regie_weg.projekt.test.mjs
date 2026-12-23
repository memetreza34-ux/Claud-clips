// Der normale Produktionsweg mit Regieplan: new_short.py legt in einem Wegwerfordner einen Clip an, danach laufen die echten Werkzeuge
// (--shots, export_shots, kamera_pruefen, code_check, Tonzeiten, tsc). Erfundene Zeiten, kein Ton, kein Bild, nichts bleibt liegen.
import test, { after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT } from "../scripts/ts_bundle.mjs";

const D = realpathSync(mkdtempSync(path.join(os.tmpdir(), "regieweg-"))), P = path.join(D, "projects/probeclip");
after(() => rmSync(D, { recursive: true, force: true }));
const ohneMedien = (x) => statSync(x).isDirectory() || /\.(json|md|tsx?|mjs|py)$/.test(x);
for (const x of ["src", "scripts", "projects", "tsconfig.json", "package.json"]) cpSync(path.join(ROOT, x), path.join(D, x), { recursive: true, filter: ohneMedien });
for (const x of ["node_modules", "vendor", "public"]) if (existsSync(path.join(ROOT, x))) symlinkSync(realpathSync(path.join(ROOT, x)), path.join(D, x));
writeFileSync(path.join(D, "src/Root.tsx"), 'import React from "react";\nimport { Composition } from "remotion";\nexport const Root: React.FC = () => (\n  <>\n  </>\n);\n');
mkdirSync(path.join(P, "audio"), { recursive: true }); writeFileSync(path.join(P, "audio/mix.wav"), ""); // Platzhalter, damit kein ffmpeg nötig ist
const los = (cmd, ...a) => spawnSync(cmd, a, { cwd: D, encoding: "utf8", env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } });
const gut = (r) => { assert.equal(r.status, 0, r.stdout + r.stderr); return r.stdout; };
const schreib = (f, x) => writeFileSync(path.join(P, f), JSON.stringify(x)), lies = (f) => JSON.parse(readFileSync(path.join(P, f), "utf8"));

gut(los("python3", "scripts/new_short.py", "probeclip", "--title", "Probe"));
const skript = readFileSync(path.join(P, "SCRIPT.md"), "utf8").replace(/### Szene 1 · Zeile 1\n[\s\S]*?(?=## Welt)/, "### Szene 1 · Zeile 1-2\n- Funktion: Aufbau\n\n### Szene 2 · Zeile 3\n- Funktion: Treffer\n\n### Szene 3 · ohne Text\n- Funktion: Reaktion\n\n");
writeFileSync(path.join(P, "SCRIPT.md"), skript.replace("Vorlage: 2\n", "")); // ohne Vorlage 2: die erfundene Aufnahme hat kein Siegel
const satz = [[0, "Der Chef wartet."], [1.6, "Er wartet lange."], [3.4, "Dann fällt das Brot."]], words = [];
schreib("voice/lines.json", satz.map(([s, text], id) => { text.split(" ").forEach((w, i) => words.push({ w, s: +(s + i * 0.4).toFixed(2), e: +(s + i * 0.4 + 0.3).toFixed(2) })); return { id, text, start: s, end: words.at(-1).e }; }));
schreib("voice/words.json", words);

test("--shots legt eine Einstellung je Szene an, auch die stille am Ende, und lässt einen bearbeiteten Plan in Ruhe", () => {
  assert.match(gut(los("python3", "scripts/new_short.py", "probeclip", "--shots")), /3 Einstellungen, eine je Szene/);
  const p = lies("shots.json"); assert.deepEqual(p.shots.map((s) => s.ab), [undefined, { zeile: 2 }, { zeile: 2, ende: true, plus: 0 }]); assert.equal(p.look, "wal"); assert.deepEqual(p.szenen["1"], { zeilen: [0, 1], zweck: "Aufbau" });
  p.shots[0].notiz = "von Hand"; schreib("shots.json", p); gut(los("python3", "scripts/new_short.py", "probeclip", "--shots")); assert.deepEqual(lies("shots.json"), p);
});

const PLAN = {
  fassung: 2, look: "wal", vorlauf: 6, ende: { nach: "faellt", plus: 90 }, ereignisse: { faellt: { ab: { zeile: 2, wort: "fällt" }, dauer: 30, treffer: true, ton: { sfx: "thud" } }, schaut: { ab: { nach: "faellt", plus: 15 }, dauer: 10 } },
  shots: [
    { place: "labor", zweck: "Ort", kamera: [{ von: "pult" }, { vor: 0.3, ab: { zeile: 1 }, dauer: 40 }], motive: ["chef.kopf"], fx: { toast: "@faellt" }, cast: [{ who: "chef", at: "pult", on: [{ word: "@schaut", expr: "shock" }] }] },
    { ab: { zeile: 2, wort: "das" }, place: "labor", weiter: true, kamera: [{ von: "kante" }] },
    { ab: "schaut", place: "labor", weiter: true, kamera: [{ von: { pos: [0, 1.5, 3], look: "chef.kopf", fov: 30 } }, { stoss: 0.5 }], motive: ["chef.kopf"] },
    { ab: { nach: "faellt", plus: 60 }, place: "kueche", light: "night", look: "lampen", licht: { figur: { hell: 0.9 }, wechsel: [{ ab: { nach: "faellt", plus: 65 }, dauer: 15, auf: "warm" }] }, zweck: "Ausklang", kamera: [{ von: { pos: [0, 1.4, 2.4], look: [0, 1, -1], fov: 40 } }], uebergang: { blende: 10 } },
  ],
};
const lade = async (f) => (await import(pathToFileURL(path.join(D, "scripts", f)).href));
test("Export, Kamera an three.js und Tonzeiten kommen aus demselben Plan", async () => {
  schreib("shots.json", PLAN);
  const e = JSON.parse(gut(los("node", "scripts/export_shots.mjs", "probeclip")));
  // fällt = 3.8 s = 114 + 6 = 120; das = 4.2 s -> 132; schaut 120 + 30 + 15 = 165; Küche 210; Ende 240
  assert.deepEqual(e.shots.map((s) => [s.a, s.b]), [[0, 132], [132, 165], [165, 210], [210, 240]]); assert.equal(e.total, 240); assert.deepEqual(e.xfade, [[200, 210]]); assert.deepEqual(e.regie.toene, [{ ereignis: "faellt", bild: 120, sfx: "thud" }]);
  const { laden } = await lade("ts_bundle.mjs");
  const { T, SETS, THREE, PSHOTS } = await laden('export { T, PSHOTS } from "./src/videos/probeclip/shots.ts"; export { SETS } from "./src/videos/probeclip/sets.ts"; export * as THREE from "three";');
  assert.equal(SETS[1], SETS[2]); assert.notEqual(SETS[3], SETS[4]);
  // Zustand der Bühne und Kamera nach update(): vorwärts, rückwärts, gemischt und in einer frischen Bühne gleich
  const foto = (w, f) => {
    const id = PSHOTS.find((s) => f < s.b).id, cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 100); w.update(id, f, cam, new THREE.Scene());
    const o = []; w.root.traverse((x) => { x.updateMatrix(); let v = x.visible; x.traverseAncestors((y) => { v &&= y.visible; }); o.push(v ? x.matrix.elements.map((n) => +n.toFixed(6)).join() + (x.intensity ?? "") : "-"); });
    return JSON.stringify([cam.matrixWorld.elements.map((n) => +n.toFixed(9)), cam.fov, o]);
  };
  const bilder = [0, 60, 100, 119, 120, 121, 131, 132, 133, 164, 165, 166, 171, 209], w = SETS[1].make({}), vor = bilder.map((f) => foto(w, f)), M = SETS[1].make({});
  assert.deepEqual([...bilder].reverse().map((f) => foto(w, f)).reverse(), vor); const gem = {}; [7, 0, 11, 4, 13, 2, 9, 1, 12, 3, 8, 5, 10, 6].forEach((i) => { gem[i] = foto(M, bilder[i]); }); assert.deepEqual(bilder.map((_, i) => gem[i]), vor);
  bilder.forEach((f, i) => assert.equal(foto(SETS[1].make({}), f), vor[i], `frische Bühne, Bild ${f}`));
  assert.notDeepEqual(JSON.parse(vor[4])[2], JSON.parse(vor[6])[2], "das Brot muss sich bewegen, sonst prüft dieser Vergleich nichts");
  // geplante Kamera kommt unverändert an: Bild 0 = Winkel „pult“, wie er in der Bibliothek steht
  const { LIBRARY } = await laden('export { LIBRARY } from "./src/sets/index.ts";'), cam = new THREE.PerspectiveCamera(40, 9 / 16), a = LIBRARY.labor.angles.pult; w.update(1, 0, cam, new THREE.Scene());
  assert.ok(cam.position.distanceTo(new THREE.Vector3(...a.pos)) < 1e-9); assert.equal(cam.fov, a.fov);
  // Sonne bleibt über die Schnitte im selben Ort stehen
  assert.deepEqual(w.shotSun(3), w.shotSun(1));
});
test("Wirkung der Bühne läuft über den Schnitt weiter und trifft ihr Ereignis genau", async () => {
  const { laden } = await lade("ts_bundle.mjs"), { SETS } = await laden('export { SETS } from "./src/videos/probeclip/sets.ts";'), w = SETS[1].make({});
  assert.deepEqual([1, 2, 3].map((id) => w.effectAt(id, "toast")), [120, 120, 120]); assert.deepEqual([164, 165].map((f) => w.castAt(2, f, 0).expr), ["neutral", "shock"]); assert.equal(w.castAt(3, 170, 0).expr, "shock");
});
test("Look aus dem Plan kommt im Export, in LOOK und in der gebauten Bühne an", async () => {
  const e = JSON.parse(gut(los("node", "scripts/export_shots.mjs", "probeclip"))); assert.equal(e.regie.licht.look, "wal"); assert.deepEqual(e.regie.licht.einstellungen.map((x) => [x.id, x.look, x.light, x.wechsel]), [[1, "wal", "warm", []], [4, "lampen", "night", [[215, 230]]]]);
  const { laden } = await lade("ts_bundle.mjs"), { SETS, LOOK, eigenesLicht, THREE } = await laden('export { SETS, LOOK } from "./src/videos/probeclip/sets.ts"; export { eigenesLicht } from "./src/videos/pigeon/cardshade.ts"; export * as THREE from "three";');
  const an = (id, f) => { const s = eigenesLicht({}), w = SETS[id].make({}); w.beleuchten(s, LOOK); assert.equal(w.inside, true); w.update(id, f, new THREE.PerspectiveCamera(40, 9 / 16), new THREE.Scene()); return [s.TONE.uLitCol.value.toArray(), s.TONE.uLampK.value, +s.KARTE.uGain.value.toFixed(4)]; };
  assert.deepEqual(an(1, 0), [[1.62, 1.3, 0.98], 1, 1.03]); assert.deepEqual(an(3, 200), an(1, 0)); assert.deepEqual(an(4, 210), [[0.08, 0.13, 0.34], 0.8, 0.3337]); assert.deepEqual(an(4, 235)[0], [0.82, 0.6, 0.38]);
  const p = structuredClone(PLAN); p.look = "walfisch"; p.shots[0].licht = { bloom: 3 }; schreib("shots.json", p); const r = los("node", "scripts/export_shots.mjs", "probeclip"); assert.equal(r.status, 1); assert.match(r.stderr, /look „walfisch“ gibt es nicht/); assert.match(r.stderr, /Feld „bloom“/); schreib("shots.json", PLAN);
});
test("kamera_pruefen und code_check sehen den Plan", () => {
  const k = JSON.parse(gut(los("node", "scripts/kamera_pruefen.mjs", "probeclip", "--json"))); assert.equal(k.bilder, 240); assert.equal(k.motive, 2); assert.ok(k.offen.some((x) => /Verdeckung/.test(x)));
  const falsch = structuredClone(PLAN); falsch.shots[2].kamera = [{ von: { pos: [0, 1.5, 3], look: [0, 1.5, 9], fov: 30 } }]; schreib("shots.json", falsch);
  const h = JSON.parse(gut(los("node", "scripts/kamera_pruefen.mjs", "probeclip", "--json"))).hinweise.join("\n"); assert.match(h, /Einstellung 3: chef\.kopf hinter der Kamera, Bild 165-209/); schreib("shots.json", PLAN);
  const c = los("python3", "scripts/code_check.py", "probeclip"); assert.match(c.stdout, /Kamera +240 Bilder, 2 Motive/); assert.match(c.stdout, /2 Ereignisse, 1 Töne/); assert.doesNotMatch(c.stdout, /ERROR/);
});
test("Fehler im Plan halten Export und code_check an", () => {
  const p = structuredClone(PLAN); p.shots[0].kamera[0].von = "gibtsnicht"; p.shots[1].kamera = [{ von: "kante" }, { vor: 40 }]; schreib("shots.json", p);
  const r = los("node", "scripts/export_shots.mjs", "probeclip"); assert.equal(r.status, 1); assert.match(r.stderr, /Einstellung 1, Kamera: Winkel „gibtsnicht“/); assert.match(r.stderr, /Einstellung 2, Kamera: .*Blickpunkt/);
  const c = los("python3", "scripts/code_check.py", "probeclip"); assert.equal(c.status, 1); assert.match(c.stdout, /gibtsnicht/); schreib("shots.json", PLAN);
});
test("die erzeugten Dateien bestehen die Typprüfung", () => { gut(los(process.execPath, "node_modules/typescript/bin/tsc", "--noEmit", "-p", ".")); assert.match(readFileSync(path.join(D, "src/videos/probeclip/ProbeclipShort.tsx"), "utf8"), /look=\{LOOK\} blenden=\{BLENDEN\}/); });
