// Rechnet Kamerafahrten durch gebaute Orte nach, bevor jemand rendert: Stößt die Kamera an, dreht sie zu schnell, stehen Figurenkarten zu schräg?
//   node scripts/fahrt_pruefen.mjs <fahrten.json>
// fahrten.json: { "name": { place, fx?, sekunden, frei? (Meter Abstand), punkte: [{ pos, look, fov? }, …], figuren? (Marken) } }
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { buehneVon } from "./bewegungsbogen.mjs";

export const GRENZE = { frei: 0.15, gradProSekunde: 120, meterProSekunde: 9, /** steiler von oben sieht man, dass die Figur eine Karte ist */ steil: 38 };
export const pruefe = async (F) => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "fahrt-")), datei = path.join(dir, "plan.json"); writeFileSync(datei, JSON.stringify({ fassung: 2, look: "lampen", ende: { bild: 30 }, shots: [{ place: F.place, light: "night", zweck: "Prüfung", ...(F.fx && { fx: F.fx }), kamera: [{ von: { pos: F.punkte[0].pos, look: F.punkte[0].look, fov: 45 } }] }] }));
  try {
    const X = await buehneVon(path.relative(process.cwd(), datei)), s = X.stand(0), T = X.M.THREE, w = s.w; w.def.tick?.(w, 1, 9999); w.root.updateMatrixWorld(true);
    const netze = []; const geh = (o) => { if (!o.visible) return; if (o.isMesh && !o.material.isShaderMaterial && o.material.depthWrite) netze.push(o); o.children.forEach(geh); }; geh(w.root);
    const kurve = (n) => new T.CatmullRomCurve3(F.punkte.map((p) => new T.Vector3(...p[n])), false, "centripetal"), P = kurve("pos"), L = kurve("look"), n = Math.max(40, Math.round(F.sekunden * 15)), weich = (u) => u * u * (3 - 2 * u), r = new T.Raycaster(), richt = []; r.layers.enableAll(); r.camera = s.cam;
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) if (x || y || z) richt.push(new T.Vector3(x, y, z).normalize());
    const e = { eng: Infinity, engBei: 0, dreh: 0, tempo: 0, steil: 0, stoss: [] }; let vp, vb;
    for (let i = 0; i <= n; i++) {
      const u = weich(i / n), p = P.getPoint(u), b = L.getPoint(u).sub(p).normalize(), dt = F.sekunden / n;
      for (const d of richt) { r.set(p, d); r.far = 0.6; const h = r.intersectObjects(netze, false)[0]; if (h && h.distance < e.eng) [e.eng, e.engBei] = [h.distance, i / n]; }
      if (vp) { const weg = p.distanceTo(vp); e.tempo = Math.max(e.tempo, weg / dt); e.dreh = Math.max(e.dreh, (b.angleTo(vb) * 180) / Math.PI / dt); if (weg > 1e-5) { r.set(vp, p.clone().sub(vp).normalize()); r.far = weg; if (r.intersectObjects(netze, false).length) e.stoss.push(+(i / n).toFixed(2)); } }
      for (const m of F.figuren ?? []) { const k = w.def.marks[m], a = new T.Vector3(k.x, (k.y ?? 0) + 1.1, k.z).sub(p); if (a.clone().normalize().dot(b) > 0.8) e.steil = Math.max(e.steil, Math.abs(Math.atan2(a.y, Math.hypot(a.x, a.z)) * 180) / Math.PI); }
      vp = p; vb = b;
    }
    const f = []; if (e.stoss.length) f.push(`fährt durch eine Fläche bei ${e.stoss.join(", ")}`); if (e.eng < (F.frei ?? GRENZE.frei)) f.push(`nur ${e.eng.toFixed(2)} m Platz bei ${e.engBei.toFixed(2)}`); if (e.dreh > GRENZE.gradProSekunde) f.push(`dreht ${e.dreh.toFixed(0)} Grad je Sekunde`); if (e.tempo > GRENZE.meterProSekunde) f.push(`fährt ${e.tempo.toFixed(1)} m je Sekunde`); if (e.steil > GRENZE.steil) f.push(`sieht Figuren ${e.steil.toFixed(0)} Grad steil`);
    return { ...e, fehler: f };
  } finally { rmSync(dir, { recursive: true }); }
};
if (process.argv[1] === fileURLToPath(import.meta.url)) { let rc = 0; for (const [n, F] of Object.entries(JSON.parse(readFileSync(process.argv[2], "utf8")))) { const e = await pruefe(F); if (e.fehler.length) rc = 1; console.log(`${e.fehler.length ? "FAIL" : "PASS"} ${n}: Platz ${e.eng === Infinity ? "> 0,6" : e.eng.toFixed(2)} m, Drehung ${e.dreh.toFixed(0)} Grad/s, Tempo ${e.tempo.toFixed(1)} m/s, Figuren bis ${e.steil.toFixed(0)} Grad steil${e.fehler.length ? " → " + e.fehler.join("; ") : ""}`); } process.exit(rc); }
