// Q-20: Die Effektkette der Brücke bleibt nach der Typkorrektur dieselbe. Echte Bibliothek (@react-three/postprocessing) und echte
// Effekte aus src/videos/bridge, aber ein Attrappen-WebGL: geprüft wird die Reihenfolge der Durchgänge, kein Bild.
import test, { after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, laden } from "../scripts/ts_bundle.mjs";

// React lässt seine Nachrichtenkanäle offen, dann endet der Prozess nie: mitzählen und am Ende schließen
const kanaele = [], Echt = globalThis.MessageChannel;
globalThis.MessageChannel = class extends Echt { constructor() { super(); kanaele.push(this); } };
after(() => kanaele.forEach((k) => { k.port1.close(); k.port2.close(); }));

const CODE = `
import React from "react"; import * as THREE from "three";
import { extend, createRoot, act } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BloomEffect, ToneMappingEffect, EffectPass } from "postprocessing";
import { InkPass } from "./src/videos/bridge/ink"; import { LensBlur, GrainEffect } from "./src/videos/bridge/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH } from "./src/videos/bridge/grade";
const E: any = EffectComposer, h: any = React.createElement;
export const lauf = async () => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true; extend(THREE as any);
  const gl = new Proxy({}, { get: (_t, p) => p === "getParameter" ? () => "WebGL 2" : p === "getExtension" ? () => ({}) : p === "getContextAttributes" ? () => ({ alpha: true })
    : p === "getShaderPrecisionFormat" ? () => ({ rangeMin: 1, rangeMax: 1, precision: 1 }) : () => {} });
  const root = createRoot({ style: {}, addEventListener() {}, removeEventListener() {}, width: 1080, height: 1920, clientWidth: 1080, clientHeight: 1920, getContext: () => gl } as any);
  await root.configure({ frameloop: "never", size: { width: 1080, height: 1920, top: 0, left: 0 } });
  const lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
  const fx = [new InkPass(new THREE.Scene(), new THREE.PerspectiveCamera()), lens.pre, lens.main, new BloomEffect({ mipmapBlur: true }), new ToneMappingEffect(), new GradeEffect(GRADES.day, GRADE_STRENGTH.day), new GrainEffect({ amount: 0.025, cellPx: 1.5 })] as any[];
  const formen: Record<string, (an: boolean[]) => any> = {
    null: (an) => h(E, { ref, multisampling: 4 }, ...fx.map((e, i) => an[i] ? h("primitive", { object: e, dispose: null }) : null)),
    fragment: (an) => h(E, { ref, multisampling: 4 }, ...fx.map((e, i) => an[i] ? h("primitive", { object: e, dispose: null }) : h(React.Fragment))),
    gefiltert: (an) => h(E, { ref, multisampling: 4 }, fx.filter((_, i) => an[i]).map((e, i) => h("primitive", { key: i, object: e, dispose: null }))),
  };
  const ref: any = React.createRef(), out: any[] = [];
  for (let m = 0; m < 128; m++) {
    const an = fx.map((_, i) => i === 4 || !!(m & (1 << i))), r: any = {};
    for (const [n, form] of Object.entries(formen)) {
      await act(async () => root.render(h(React.Fragment, { key: n + m }, form(an))));
      r[n] = ref.current.passes.map((p: any) => p instanceof EffectPass ? "[" + (p as any).effects.map((e: any) => e.name).join("+") + "]" : p.name);
    }
    out.push({ an, ...r });
  }
  await act(async () => root.unmount());
  return { out };
};`;

test("10 bridge: null, leeres Fragment und gefilterte Liste ergeben dieselben Durchgänge, in jeder Schalterstellung", async () => {
  const fehler = [], alt = console.error; console.error = (...a) => fehler.push(a.join(" "));
  const { out } = await (await laden(CODE)).lauf().finally(() => { console.error = alt; });
  for (const r of out) { assert.deepEqual(r.fragment, r.null); assert.deepEqual(r.gefiltert, r.null); assert.ok(r.gefiltert.length > 1); }
  assert.deepEqual(fehler.filter((x) => /key/.test(x)), []);
  const std = out.find((r) => r.an.every((a, i) => a === (i !== 6)));
  assert.equal(std.gefiltert.join(" ").match(/ToneMappingEffect/g).length, 1);
});

test("10 bridge: Reihenfolge der Kette im Quelltext unverändert, kein Typtrick", () => {
  const s = readFileSync(path.join(ROOT, "src/videos/bridge/Bridge.tsx"), "utf8");
  assert.deepEqual([...s.match(/const chain = \[(.*)\];/)[1].matchAll(/fx\.([\w.]+)/g)].map((m) => m[1]), ["ink", "lens.pre", "lens.main", "bloom", "tone", "grade", "grain"]);
  assert.doesNotMatch(s, /@ts-ignore|@ts-expect-error|as any/);
});
