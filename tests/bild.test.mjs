// Bildfehler aus der Sichtprobe 10a: Schärfe, Figurenschatten, Nacht, Lampenschirm, Wimpel. Neue Clips ja, alte Clips nie.
import test from "node:test";
import assert from "node:assert/strict";
import { laden } from "../scripts/ts_bundle.mjs";

const M = await laden(`export { regie } from "./src/lib/regie.ts"; export { librarySets } from "./src/sets/clip.ts"; export { PlaceWorld, koerperpunkt } from "./src/sets/place.ts"; export { LIBRARY } from "./src/sets/index.ts"; export { eigenesLicht } from "./src/videos/pigeon/cardshade.ts";
  export { InkPass } from "./src/videos/pigeon/ink.ts"; export { twoTone } from "./src/videos/pigeon/shade.ts"; export * as THREE from "three";`), { THREE } = M;
const Z = [{ id: 0, text: "Los.", start: 0, end: 2 }], W = [{ w: "Los.", s: 0, e: 1 }];
const buehne = (shot, look = "wal") => {
  const p = { fassung: 2, ...(look ? { look } : {}), shots: [{ zweck: "x", ...shot }] }, T = M.regie(Z, W, p), S = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] })), { SETS, LOOK } = M.librarySets(p, T, S), w = SETS[1].make({}), cam = new THREE.PerspectiveCamera(40, 9 / 16);
  if (LOOK) w.beleuchten(M.eigenesLicht({}), LOOK); w.update(1, 5, cam, new THREE.Scene()); w.root.updateMatrixWorld(true);
  const teile = []; w.root.traverse((o) => teile.push(o)); return { w, cam, teile, dof: SETS[1].dof(1, 5) };
};
const KUECHE = { place: "kueche", kamera: [{ von: "tisch_total" }], cast: [{ who: "passant", at: "tisch" }] }, BRUECKE = { place: "bruecke", light: "day", kamera: [{ von: "deck" }], cast: [{ who: "forscher", at: "vorne" }] };

test("scharf ist das erste Motiv, wenn der Winkel keinen Schärfepunkt nennt", () => {
  const a = buehne({ ...BRUECKE, motive: ["forscher.kopf"] }), soll = M.koerperpunkt(a.w, 1, 5, a.w.plan(1).cast[0], "kopf").pos;
  assert.deepEqual(a.dof.focus(5), soll); assert.deepEqual(buehne(BRUECKE).dof.focus(5), M.LIBRARY.bruecke.angles.deck.look);
  // Fassung 2 ohne Look: Motiv ändert nichts, ein eigener Schärfepunkt gilt trotzdem
  const alt = { ...BRUECKE, motive: ["forscher.kopf"] }, P = [0, 3, -1];
  assert.deepEqual(buehne(alt, null).dof.focus(5), M.LIBRARY.bruecke.angles.deck.look);
  assert.deepEqual(buehne({ ...alt, kamera: [{ von: { pos: [0, 4, 4], look: [0, 3, 0], fov: 40, focus: P } }] }, null).dof.focus(5), P);
  // ein Schärfepunkt der Bibliothek und einer im Plan gehen vor
  assert.deepEqual(buehne({ ...BRUECKE, kamera: [{ von: "deck_nah" }], motive: ["forscher.fuss"] }).dof.focus(5), M.LIBRARY.bruecke.angles.deck_nah.focus);
  assert.deepEqual(buehne({ ...BRUECKE, kamera: [{ von: { pos: [0, 4, 4], look: [0, 3, 0], fov: 40, focus: [0, 3, -1] } }], motive: ["forscher.fuss"] }).dof.focus(5), [0, 3, -1]);
});
test("Tiefenkarte bleibt während der Nachbearbeitung erhalten und wird für das nächste Bild wieder frei", () => {
  const s = new THREE.Scene(), ink = new M.InkPass(s, new THREE.PerspectiveCamera()), alt = new M.InkPass(new THREE.Scene(), new THREE.PerspectiveCamera()), puffer = () => new THREE.WebGLRenderTarget(4, 4), a = puffer(), b = puffer(), c = puffer();
  const stopp = { getClearColor() { throw new Error("stopp"); }, shadowMap: {} }; ink.tiefeHalten();
  assert.throws(() => ink.render(stopp, a), /stopp/); assert.throws(() => alt.render(stopp, b), /stopp/);
  assert.equal(a.resolveDepthBuffer, false); assert.equal(b.resolveDepthBuffer, true, "alte Clips unverändert");
  c.resolveDepthBuffer = false; s.onBeforeRender(0, 0, 0, c); assert.deepEqual([a.resolveDepthBuffer, c.resolveDepthBuffer], [false, false]); s.onBeforeRender(0, 0, 0, a); assert.equal(a.resolveDepthBuffer, true);
});
test("Figur wirft einen Schatten in voller Breite: Die unsichtbare Karte schaut zur Sonne", () => {
  const wuerfe = (x) => x.teile.filter((o) => o.isMesh && o.visible && o.customDepthMaterial && o.material.colorWrite === false);
  for (const sonne of [[90, 30], [-112, 34], [20, 12]]) {
    const x = buehne({ ...KUECHE, light: "day", licht: { sonne } }), [m, ...rest] = wuerfe(x), l = x.teile.find((o) => o.isDirectionalLight), r = l.position.clone().sub(l.target.position).setY(0).normalize();
    assert.equal(rest.length, 0); assert.ok(m.castShadow); assert.ok(new THREE.Vector3(0, 0, 1).applyQuaternion(m.quaternion).setY(0).normalize().dot(r) > 0.999, `Sonne ${sonne}`); assert.ok(m.material.map === m.customDepthMaterial.map && m.material.map.image.width > 2);
    assert.ok(!x.teile.some((o) => o.isMesh && o.material.emissive && o.customDepthMaterial && o.castShadow), "sichtbare Karte wirft nicht zusätzlich");
    const sh = { fragmentShader: THREE.ShaderLib.depth.fragmentShader }; m.customDepthMaterial.onBeforeCompile(sh); assert.match(sh.fragmentShader, /fragCoordZ \+= 0\.0019/);
  }
  assert.equal(wuerfe(buehne({ ...KUECHE, light: "day", licht: { figur: { wirft: false } } })).length, 0); assert.equal(wuerfe(buehne({ ...KUECHE, light: "day" }, null)).length, 0, "ohne Look wie früher");
});
test("Nacht: Fenster dunkel und ohne Tageslicht, warm ist nur die Lampe. Lampe aus heißt auch Birne aus", () => {
  const f = (x) => { const s = x.teile.find((o) => o.userData.fenster === "scheibe"), l = x.teile.filter((o) => o.isPointLight), n = x.teile.find((o) => o.userData.fenster === "nacht"); return { hell: s.material.color.getHSL({}).l, fenster: l.find((o) => o.userData.fenster).intensity, lampe: l.find((o) => o.userData.fenster === undefined).intensity, nacht: n?.visible }; };
  const tag = f(buehne({ ...KUECHE, light: "day" })), nacht = f(buehne({ ...KUECHE, light: "night" }, "lampen")), alt = buehne({ ...KUECHE, light: "night" }, null);
  assert.ok(tag.hell > 0.6 && nacht.hell < 0.2); assert.deepEqual([tag.fenster, nacht.fenster, nacht.lampe, tag.nacht, nacht.nacht], [1.2, 0, 2.6, false, true]);
  assert.equal(alt.teile.find((o) => o.userData.fenster === "scheibe").material.color.getHexString(), "bfe3ff"); assert.equal(alt.teile.find((o) => o.userData.fenster === "nacht"), undefined);
  const birne = (lampen) => buehne({ ...KUECHE, light: "day", licht: { lampen } }).teile.filter((o) => o.userData.leuchtet).map((o) => (o.material.emissive ?? o.material.color).r); const an = birne(1), aus = birne(0); assert.equal(an.length, 4); an.forEach((v, i) => assert.ok(aus[i] < v * 0.75));
});
test("Lampenschirm: Das Punktlicht erreicht ihn nicht, alle anderen Materialien schon", () => {
  const q = (m) => { const sh = { uniforms: {}, fragmentShader: THREE.ShaderLib.lambert.fragmentShader }; m.onBeforeCompile(sh, {}); return sh.fragmentShader; }, neu = () => new THREE.MeshLambertMaterial(), a = M.twoTone(neu()), b = M.twoTone(neu(), 1, false);
  assert.match(q(a), /lampSum \* uLampK/); assert.doesNotMatch(q(b), /lampSum \* uLampK/); assert.notEqual(a.customProgramCacheKey(), b.customProgramCacheKey());
  assert.ok(buehne({ ...KUECHE, light: "night" }, "lampen").teile.some((o) => o.material?.customProgramCacheKey?.().endsWith("_ohneLampen")));
});
test("Ausbau nur mit Look: alte Clips bauen Küche und Brücke wie zuvor", () => {
  const menge = (s, l) => buehne(s, l).teile.reduce((n, o) => n + (o.isMesh ? o.geometry.attributes.position.count : 0), 0), wolken = (l) => buehne(BRUECKE, l).w.skyRig.clouds.length;
  assert.ok(menge({ ...KUECHE, light: "day" }, "wal") > menge({ ...KUECHE, light: "day" }, null)); assert.ok(menge(BRUECKE, "wal") > menge(BRUECKE, null)); assert.deepEqual([wolken(null), wolken("wal")], [9, 18]);
});
