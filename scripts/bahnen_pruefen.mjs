// Prüft alle Kamerabahnen eines fertigen Plans gegen die gebaute Welt, Bild für Bild: Abstand zu Wänden, Möbeln, Dingen und Figuren, Durchfahrten,
// Tempo und Drehung. Anders als fahrt_pruefen.mjs (einzelne Testfahrten) nimmt es die Kamera, die der Clip wirklich bekommt.
//   node scripts/bahnen_pruefen.mjs <name> [ersteEinstellung-letzteEinstellung] [--json]
import { fileURLToPath } from "node:url";
import { buehneVon } from "./bewegungsbogen.mjs";

/** Meter bis zur nächsten Fläche (die Kamera schneidet näher als 0,12 m ab), Meter bis zur Mitte einer Figur, m und Grad je Bild */
export const GRENZEN = { flaeche: 0.14, figur: 0.45, tempo: 0.42, drehung: 5 };
export const bahnen = async (name, von = 1, bis = 999, X_ = null) => {
  const X = X_ ?? (await buehneVon(`projects/${name}/shots.json`)), T = X.M.THREE, aus = [];
  for (const sh of X.M.SHOTS.filter((s) => s.id >= von && s.id <= bis)) {
    const e = { id: sh.id, bilder: sh.b - sh.a, eng: Infinity, engBei: 0, figur: Infinity, tempo: 0, tempoBei: 0, dreh: 0, durch: [], fehler: [] }, kiste = new T.Box3(), wege = []; let vp = null, vb = null, D = [];
    for (let f = sh.a; f < sh.b; f++) { const s = X.stand(f), b = new T.Vector3(); s.cam.getWorldDirection(b); kiste.expandByPoint(s.cam.position); wege.push({ f, p: s.cam.position.clone(), b }); }
    const weit = kiste.clone().expandByScalar(0.45), A = new T.Triangle(), n = new T.Vector3(), q = new T.Vector3(), tb = new T.Box3(), bew = X.M.plan.shots[sh.id - 1].bewusst ?? [];
    const sammeln = (f) => { // nur Dreiecke nahe der Bahn, so bleibt die Prüfung kurz
      const s = X.stand(f), l = []; try { s.w.update(s.id, f, s.cam, new T.Scene()); } catch (x) { const t = `Szene lässt sich nicht aufbauen: ${String(x.message ?? x).split("\n")[0]}`; if (!e.fehler.includes(t)) e.fehler.push(t); } s.w.root.updateMatrixWorld(true);
      const geh = (o) => { if (!o.visible) return; if (o.isMesh && !o.customDepthMaterial && !o.material.isShaderMaterial && o.material.depthWrite && o.material.side !== T.BackSide && !o.isInstancedMesh) {
        const g = o.geometry, P = g.attributes.position, I = g.index, inv = o.matrixWorld.clone().invert(), nah = weit.clone().applyMatrix4(inv); if (!g.boundingBox) g.computeBoundingBox(); if (g.boundingBox.intersectsBox(nah)) for (let i = 0; i < (I ? I.count : P.count); i += 3) { [A.a, A.b, A.c].forEach((v, j) => v.fromBufferAttribute(P, I ? I.getX(i + j) : i + j)); if (!tb.setFromPoints([A.a, A.b, A.c]).intersectsBox(nah)) continue; const t = new T.Triangle(A.a.clone().applyMatrix4(o.matrixWorld), A.b.clone().applyMatrix4(o.matrixWorld), A.c.clone().applyMatrix4(o.matrixWorld)); if (t.getArea() > 1e-9) l.push(t); } } o.children.forEach(geh); }; geh(s.w.root);
      return { l, fig: s.figuren.map((x) => new T.Vector3(x.K.pos[0], 0, x.K.pos[2])) };
    };
    let fig = []; const ray = new T.Ray(), hit = new T.Vector3();
    for (const [i, { f, p, b }] of wege.entries()) {
      if (i % 12 === 0) ({ l: D, fig } = sammeln(f));
      if (!(vp && p.distanceTo(vp) < 1e-5) || i % 12 === 0) for (const t of D) { const d = t.closestPointToPoint(p, q).distanceTo(p); if (d < e.eng) [e.eng, e.engBei] = [d, f]; }
      for (const g of fig) { const d = Math.hypot(g.x - p.x, g.z - p.z); if (p.y < 1.9) e.figur = Math.min(e.figur, d); }
      if (vp) { const weg = p.distanceTo(vp); if (weg > e.tempo) [e.tempo, e.tempoBei] = [weg, f]; e.dreh = Math.max(e.dreh, (b.angleTo(vb) * 180) / Math.PI); if (weg > 1e-4) { ray.set(vp, n.subVectors(p, vp).normalize()); if (D.some((t) => ray.intersectTriangle(t.a, t.b, t.c, false, hit) && hit.distanceTo(vp) <= weg)) e.durch.push(f); } }
      vp = p; vb = b;
    }
    if (e.durch.length) e.fehler.push(`fährt durch eine Fläche, Bild ${e.durch.slice(0, 4).join(", ")}`); if (e.eng < GRENZEN.flaeche) e.fehler.push(`nur ${e.eng.toFixed(2)} m bis zur nächsten Fläche, Bild ${e.engBei}`); if (e.figur < GRENZEN.figur) e.fehler.push(`nur ${e.figur.toFixed(2)} m bis zu einer Figur`);
    if (e.tempo > GRENZEN.tempo && !bew.includes("bewegung")) e.fehler.push(`fährt ${e.tempo.toFixed(2)} m je Bild, Bild ${e.tempoBei}`); if (e.dreh > GRENZEN.drehung && !bew.includes("bewegung")) e.fehler.push(`dreht ${e.dreh.toFixed(1)} Grad je Bild`); aus.push(e);
  }
  return aus;
};
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [a, b] = (process.argv[3] ?? "1-999").split("-").map(Number), l = await bahnen(process.argv[2], a, b ?? a); if (process.argv.includes("--json")) console.log(JSON.stringify(l));
  else for (const e of l) console.log(`${e.fehler.length ? "FAIL" : "PASS"} Einstellung ${e.id}: Fläche ${e.eng === Infinity ? "> 0,45" : e.eng.toFixed(2)} m, Figur ${e.figur === Infinity ? "keine" : `${e.figur.toFixed(2)} m`}, höchstens ${(e.tempo * 100).toFixed(0)} cm und ${e.dreh.toFixed(1)} Grad je Bild${e.fehler.length ? `: ${e.fehler.join("; ")}` : ""}`);
  process.exit(l.some((e) => e.fehler.length) ? 1 : 0);
}
