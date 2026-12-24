// Prüft einen Ort ohne Bild: Strahlen durch die echte Kamera und zur Sonne, gerechnet in Node. Kein Render, keine Grafikkarte.
//   node scripts/raumprobe.mjs <ort> [winkel,…] [effekt,…]   Textkarte je Winkel: was liegt wo im Bild, was liegt in der Sonne
import path from "node:path";
import { fileURLToPath } from "node:url";
import { laden } from "./ts_bundle.mjs";

/** Orte mit Look aufbauen, je Winkel eine Einstellung. `effekte`: { winkel: { name: "" } } */
export const raum = async (ort, winkel, { effekte = {}, look = true, ref } = {}) => {
  const M = await laden(`export * as THREE from "three"; export { regie } from "./src/lib/regie.ts"; export { librarySets } from "./src/sets/clip.ts"; export { LIBRARY } from "./src/sets/index.ts";`, { ref });
  const { THREE } = M, def = M.LIBRARY[ort], W = winkel ?? Object.keys(def.angles);
  const zeilen = W.map((_, i) => ({ id: i, text: "Probe.", start: i * 4, end: i * 4 + 3.5 })), worte = zeilen.map((z) => ({ w: "Probe.", s: z.start, e: z.end }));
  const plan = { fassung: 2, ...(look ? { look: "wal" } : {}), shots: W.map((n, i) => ({ place: ort, light: "day", zweck: "Probe", kamera: [{ von: n }], ...(i ? { ab: { zeile: i } } : {}), ...(effekte[n] ? { fx: effekte[n] } : {}) })) };
  const T = M.regie(zeilen, worte, plan), SHOTS = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] })), { SETS } = M.librarySets(plan, T, SHOTS), w = SETS[SHOTS[0].id].make({});
  const ray = new THREE.Raycaster(); ray.layers.enableAll();
  const netze = () => { w.root.updateMatrixWorld(true); const l = []; w.root.traverse((o) => { if (o.isMesh) l.push(o); }); return l; };
  const sichtbar = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return o.material.colorWrite !== false; };
  const kamera = (n, f = 0) => { const s = SHOTS[W.indexOf(n)], c = w.camAt(s.id, s.a + f), k = new THREE.PerspectiveCamera(c.fov, 9 / 16, 0.12, 1500); k.position.set(...c.pos); k.lookAt(...c.look); k.updateMatrixWorld(true); return k; };
  /** Zustand des Ortes f Bilder nach Beginn der Einstellung */
  const stelle = (n, f = 0) => { const s = SHOTS[W.indexOf(n)]; def.tick?.(w, s.id, s.a + f); w.root.updateMatrixWorld(true); };
  const pixel = (k, p) => { const v = new THREE.Vector3(...p).project(k); return [(v.x + 1) / 2, (1 - v.y) / 2, v.z]; };
  const treffer = (von, richtung, liste, bis = 100) => { ray.set(von, richtung); ray.near = 0.004; ray.far = bis; return ray.intersectObjects(liste, false); };
  /** erstes undurchsichtiges Ding hinter dem Bildpunkt (Anteile 0..1) */
  const durch = (k, x, y, liste) => { ray.near = 0; ray.far = 100; ray.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), k); ray.near = 0.12; ray.layers.enableAll(); return ray.intersectObjects(liste, false).find((h) => sichtbar(h.object) && !h.object.material.transparent); };
  const sonne = (n) => w.sunDir ? w.sunDir(SHOTS[W.indexOf(n)].id) : null;
  /** trifft die Sonne diesen Punkt? Nur Dinge, die Schatten werfen */
  const besonnt = (p, dir, liste) => !treffer(p, dir, liste.filter((o) => o.castShadow)).length;
  return { M, THREE, def, w, W, SHOTS, T, netze, sichtbar, kamera, stelle, pixel, treffer, durch, sonne, besonnt };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [ort, liste, fx] = process.argv.slice(2); if (!ort) { console.log("Aufruf: node scripts/raumprobe.mjs <ort> [winkel,…] [effekt,…]"); process.exit(1); }
  const an = Object.fromEntries((fx?.split(",") ?? []).map((n) => [n, ""])), R = await raum(ort, liste?.split(","), { effekte: new Proxy({}, { get: () => an }) }), n = R.netze(), dir = new R.THREE.Vector3(...(R.def.sonne ?? [0, 1, 0])).normalize();
  for (const name of R.W) {
    R.stelle(name, 90); const k = R.kamera(name), zeichen = new Map(), zeilen = []; let sonnig = 0, alle = 0;
    for (let y = 0; y < 40; y++) { let z = ""; for (let x = 0; x < 45; x++) {
      const t = R.durch(k, (x + 0.5) / 45, (y + 0.5) / 40, n); if (!t) { z += " "; continue; }
      const m = t.object.material, farbe = m.name || `${m.type.slice(4, 9)} ${m.color?.getHexString?.() ?? ""}${m.map ? "+bild" : ""} ${m.uuid.slice(0, 4)}`; if (!zeichen.has(farbe)) zeichen.set(farbe, [String.fromCharCode(97 + zeichen.size), 0]); const e = zeichen.get(farbe); e[1]++; alle++;
      const an = R.besonnt(t.point.clone().addScaledVector(dir, 0.01), dir, n); if (an) sonnig++; z += an ? e[0].toUpperCase() : e[0];
    } zeilen.push(z); }
    console.log(`\n${ort} / ${name}: fov ${k.fov.toFixed(0)}, Kamera ${k.position.toArray().map((v) => v.toFixed(2))}, ${Math.round((100 * sonnig) / alle)} % in der Sonne (Großbuchstaben)\n${zeilen.join("\n")}\n${[...zeichen].map(([f, [b, c]]) => `${b} ${Math.round((100 * c) / alle)}% ${f}`).join(" | ")}`);
  }
}
