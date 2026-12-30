// Orte für Lake Peigneur, geprüft ohne Bild. Sagt nichts über das Aussehen.
import test from "node:test";
import assert from "node:assert/strict";
import { raum } from "../scripts/raumprobe.mjs";

const B = await raum("bohrsee", ["turm", "wirbel", "krater", "kanal"], { effekte: { turm: { turm: "", reiher: "" }, wirbel: { flotte: "", wirbel: "", deck_weg: "", kahn_weg: "" }, krater: { leert: "", ufer: "" }, kanal: { leer: "", kanal: "", fuellt: "" } } });
const S = await raum("schnitt", ["oben", "kammern"], { effekte: { oben: { turm: "" }, kammern: { geflutet: "" } } });
const G = await raum("salzbergwerk", ["stollen", "kasten", "korb"], { effekte: { stollen: { schlamm: "" }, kasten: { schaltet: "" }, korb: { korb_faehrt: "" } } });

/** alles, was man von einem Ort sieht: Sichtbarkeit, Lage und Anzahl der Teile */
const lage = (R, n, f) => { R.stelle(n, f); const l = []; const da = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }; R.w.root.traverse((o) => { l.push(da(o)); if (!da(o)) return; l.push(...o.matrixWorld.elements); if (o.isInstancedMesh) { l.push(o.count, ...o.instanceMatrix.array.slice(0, o.count * 16)); } }); return l; };

for (const [name, R, stellen] of [["bohrsee", B, [["turm", 5], ["turm", 55], ["wirbel", 20], ["wirbel", 60], ["krater", 40], ["kanal", 30]]], ["schnitt", S, [["oben", 10], ["kammern", 50]]], ["salzbergwerk", G, [["stollen", 40], ["kasten", 20], ["korb", 30]]]])
  test(`${name}: jedes Bild für sich, Reihenfolge ändert nichts`, () => {
    const vor = stellen.map(([n, f]) => lage(R, n, f)), zurueck = [...stellen].reverse().map(([n, f]) => lage(R, n, f)).reverse();
    vor.forEach((v, i) => { assert.ok(v.every((x) => typeof x === "boolean" || Number.isFinite(x)), `${stellen[i]}: keine Zahl`); assert.deepEqual(v, zurueck[i], `${stellen[i]}`); });
  });
test("Bohrturm steht am Anfang und ist nach zwei Sekunden weg", () => {
  const T = B.w.parts.turm; B.stelle("turm", 0); assert.ok(T.visible && T.position.y > -1); B.stelle("turm", 62); assert.ok(!T.visible || T.position.y < -15, `noch bei ${T.position.y}`);
});
test("Schnitt: Schichten sind vorn geschlossen, man sieht keinen Himmel hindurch", () => {
  const { THREE } = S, strahl = new THREE.Raycaster(); strahl.layers.enableAll(); S.stelle("kammern", 0);
  // auf Achse der Kamera und daneben, jeweils von vorn: Es muss eine Fläche zur Kamera zeigen
  for (const x of [-6, -3, 3, 6]) for (const y of [-6, -10, -14]) {
    strahl.set(new THREE.Vector3(x, y, 40), new THREE.Vector3(0, 0, -1)); const t = strahl.intersectObjects(S.netze().filter(S.sichtbar ?? (() => true)), false).filter((h) => h.face);
    assert.ok(t.length > 0 && t[0].point.z > -0.5, `Loch bei ${x}, ${y}`);
  }
});
