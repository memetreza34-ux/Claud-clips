// Die echte Bühne aus CodeShort (Inner, mit allen Effekten) in zwei Zeichenflächen gleichzeitig, über React Three Fiber gegen die
// Grafik-Attrappe. So laufen Blende und Vorlauf im Film. Kein Browser, kein Bild.
import test, { after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { attrappe } from "./gl_attrappe.mjs";
import { laden, ohneBrowser } from "../scripts/ts_bundle.mjs";

ohneBrowser();
const kanaele = [], Kanal = globalThis.MessageChannel; globalThis.MessageChannel = class extends Kanal { constructor() { super(); kanaele.push(this); } };
after(() => kanaele.forEach((k) => k.port1.close())); // sonst hält der Zeitplaner von React den Prozess offen
globalThis.window ??= globalThis; globalThis.requestAnimationFrame ??= (f) => setTimeout(() => f(performance.now()), 0); globalThis.cancelAnimationFrame ??= clearTimeout; globalThis.IS_REACT_ACT_ENVIRONMENT = true; globalThis.addEventListener ??= () => {}; globalThis.removeEventListener ??= () => {};
const q = readFileSync(new URL("../src/lib/CodeShort.tsx", import.meta.url), "utf8");
const M = await laden(`export { Inner } from "./src/lib/CodeShort.tsx"; export { createRoot, act, extend } from "@react-three/fiber"; export { createElement } from "react"; export * as THREE from "three"; export { regie } from "./src/lib/regie.ts"; export { lichtplan, PROFILE } from "./src/lib/look.ts";
  export { RoomWorld, personAt } from "./src/lib/room.ts"; export { CAST } from "./src/sets/place.ts"; export { twoTone } from "./src/videos/pigeon/shade.ts";`, { ersatz: { "src/lib/CodeShort.tsx": `${q}\nexport { Inner };` } });
M.extend(M.THREE);
const { THREE } = M, KAM = { pos: [0, 1.5, 4], look: [0, 1, 0], fov: 40, roll: 0 };
const Z = [0, 1].map((i) => ({ id: i, text: "Los.", start: i * 2, end: i * 2 + 1 })), W = Z.map((z) => ({ w: "Los.", s: z.start, e: z.end }));
const plan = { fassung: 2, look: "wal", shots: [{ place: "p", light: "day", zweck: "x" }, { place: "p2", light: "night", zweck: "x", ab: { zeile: 1 }, uebergang: { blende: 8 } }] }, T = M.regie(Z, W, plan), P = M.lichtplan(plan, T), SH = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] }));
const satz = () => ({ key: "p", dof: () => ({ cInf: 0 }), make: () => new (class extends M.RoomWorld { constructor() { super(() => KAM, SH); this.dust = false; this.root.add(new THREE.Mesh(new THREE.BoxGeometry(), M.twoTone(new THREE.MeshLambertMaterial()))); } stage() { return { places: [M.personAt("a", M.CAST.chef, 0, 0, { mode: "stand" })], fx: [] }; } })() });
const flaeche = async (id, extra) => { const A = attrappe(), gl = new THREE.WebGLRenderer({ context: A.gl, canvas: A.canvas }), root = M.createRoot(A.canvas), set = satz(); gl.toneMappingExposure = extra.wal ? 1.3 : 1;
  await root.configure({ gl, frameloop: "never", size: { width: 9, height: 16, top: 0, left: 0 }, camera: { fov: 40, near: 0.2, far: 1500 } }); let store;
  return { gl, A, setze: async (f) => { await M.act(async () => { store = root.render(M.createElement(M.Inner, { id, f, kit: {}, warm: { h: 0, done: true }, set, h: 1920, light: SH[id - 1].light, eigen: false, ...extra })); }); },
    male: () => { A.zuege.length = 0; store.getState().advance(1, true); const w = A.zuege.find((z) => z.uLitCol), k = A.zuege.find((z) => z.uCharTint), e = A.zuege.find((z) => Object.keys(z).some((n) => /gradeAmount/i.test(n))); return { welt: w?.uLitCol, karte: k?.uCharTint, effekte: e && Object.fromEntries(Object.entries(e).filter(([n]) => /gradeSat|saturation|strength|hMax|gradeAmount|darkness|offset|toneMappingExposure/i.test(n))) }; }, ende: () => M.act(async () => root.unmount()) }; };
const nah = (a, b, was) => { assert.ok(a, `${was}: nicht gezeichnet`); a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < 1e-6, `${was}: ${a} statt ${b}`)); };

const nachbild = (x) => { const e = Object.entries(x.male().effekte ?? {}), w = (re) => e.find(([n]) => re.test(n))?.[1]; return { belichtung: w(/^toneMapping/), saettigung: w(/Saturation$/), grade: w(/GradeSat$/), lichtkreis: w(/Strength$/), vignette: [w(/Offset$/), w(/Darkness$/)] }; };

test("Blende Tag nach Nacht: beide Bühnen rechnen, dann zeichnen beide, jede mit ihrem Licht", async () => {
  const a = await flaeche(1, { look: P }), b = await flaeche(2, { look: P }), S = M.PROFILE.wal.stimmungen;
  for (const f of [44, 52, 59, 45]) { await a.setze(f); await b.setze(60); const x = a.male(), y = b.male(); nah(x.welt, S.day.licht.lit, `Tag, Bild ${f}`); nah(x.karte, S.day.licht.charTint, "Tagfigur"); nah(y.welt, S.night.licht.lit, "Nacht"); nah(y.karte, S.night.licht.charTint, "Nachtfigur"); }
  assert.deepEqual(nachbild(a), { belichtung: 1, saettigung: 0.12, grade: S.day.grade.sat, lichtkreis: 0, vignette: [0.32, 0.42] }); assert.deepEqual(nachbild(b), nachbild(a));
  await a.ende(); await b.ende();
});
test("Gegenprobe: ohne eigenes Licht (alte Clips) färbt die zweite Bühne die erste um", async () => {
  const a = await flaeche(1, {}), b = await flaeche(2, {}); await a.setze(50); const allein = a.male().welt; await a.setze(50); await b.setze(60); assert.notDeepEqual(a.male().welt, allein); await a.ende(); await b.ende();
});
test("alte Clips: Nachbearbeitung mit und ohne wal bleibt, wie sie war", async () => {
  const soll = { wal: { belichtung: 1.3, saettigung: 0.32, vignette: [0.32, 0.42] }, ohne: { belichtung: 1, saettigung: 0.08, vignette: [0.34, 0.36] } };
  for (const [k, extra] of [["wal", { wal: true }], ["ohne", {}]]) { const a = await flaeche(1, extra); await a.setze(5); const { belichtung, saettigung, vignette } = nachbild(a); assert.deepEqual({ belichtung, saettigung, vignette }, soll[k], k); await a.ende(); }
});
