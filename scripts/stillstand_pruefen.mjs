// Findet vor dem Render stehende Bilder. Dieselbe Grenze wie die Endprüfung (short_qa.py): 12 Bilder ohne Änderung halten den Film auf, 8 bis 11 sind ein Hinweis.
// Geprüft wird alles, was das Bild ändert: Kamera, Dinge, verformte Flächen (Wasser), neu bemalte Blätter, Farben, Licht, Figuren. Untertitel zählen absichtlich nicht.
// Gewollte Ruhe steht im Plan der Einstellung: "ruhe": [{"ab": "ereignis", "dauer": 20, "grund": "..."}] (docs/REGIE.md). Vor- und Endprüfung lesen beide genau das.
//   node scripts/stillstand_pruefen.mjs <name>            Ende mit 1 bei Stillstand oder einem Fehler in der Szene
import { fileURLToPath } from "node:url";
import { buehneVon } from "./bewegungsbogen.mjs";

export const GRENZEN = { hart: 12, hinweis: 8, /** Bildpunkte bei 540 x 960 */ punkte: 0.25, /** Farbe, Deckkraft, Reglerwerte */ wert: 0.004 };
const B = 540, H = 960, PROBEN = 24, VERFORMT = 600; // Proben je Fläche; Flächen, die sich selbst verformen, brauchen mehr

/** Läufe [erstes, letztes Bild] ohne Änderung aus der Änderung je Bild (Bild 0 zählt als Änderung) */
export const laeufeAus = (d, ab = GRENZEN.hinweis) => { const l = []; let n = 0; for (let f = 0; f <= d.length; f++) if (f < d.length && !d[f]) n++; else { if (n >= ab) l.push([f - n, f - 1]); n = 0; } return l; };
/** liegt der ganze Lauf in geplanter Ruhe? Ein Bild Spielraum wie in short_qa.py */
export const geplant = ([a, b], ruhe = []) => { for (let f = a; f <= b; f++) if (!ruhe.some((r) => f >= r.a - 1 && f <= r.b + 1)) return false; return true; };

const zahlen = (x, l = []) => { if (typeof x === "number") l.push(x); else if (typeof x === "boolean") l.push(x ? 1 : 0); else if (x && typeof x === "object") for (const y of Object.values(x)) zahlen(y, l); return l; };
/** alles Sichtbare als Zahlen: p in Bildpunkten, w als Werte, k muss gleich bleiben */
const abdruck = (X, s) => {
  const T = X.M.THREE, v = new T.Vector3(), m = new T.Matrix4(), aus = new Map(), P = (l, q) => { v.project(s.cam); if (v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05) l.push([q, (v.x * B) / 2, (v.y * H) / 2]); };
  const geh = (o) => {
    if (!o.visible) return;
    if (o.isLight) aus.set(o.uuid, { p: [], w: [o.intensity, ...o.color.toArray(), ...o.position.toArray()], k: "" });
    const pos = o.geometry?.attributes?.position;
    if (pos) {
      const p = [], M = [o.material].flat(), n = o.isInstancedMesh ? o.count : pos.count, schritt = Math.max(1, Math.floor(n / (pos.version > 1 ? VERFORMT : PROBEN)));
      for (let i = 0; i < n; i += schritt) { if (o.isInstancedMesh) { o.getMatrixAt(i, m); v.setFromMatrixPosition(m); } else v.fromBufferAttribute(pos, i); v.applyMatrix4(o.matrixWorld); P(p, i); }
      if (p.length) aus.set(o.uuid, { p, w: M.flatMap((x) => [x.opacity ?? 1, x.emissiveIntensity ?? 0, ...(x.color?.toArray() ?? []), ...Object.values(x.uniforms ?? {}).map((u) => u.value).filter(Number.isFinite)]), k: M.map((x) => x.map?.version ?? 0).join() });
    }
    o.children.forEach(geh);
  };
  geh(s.w.root);
  s.figuren.forEach(({ K, h }, i) => {
    const j = X.M.gelenke(h, 7), q = (p) => X.M.imRaum(K.pos, K.k, s.auge, p), p = []; let n = 0;
    for (const x of [j.kopf, j.hals, j.becken, j.links.e, j.links.h, j.rechts.e, j.rechts.h, ...j.beine.flatMap((b) => [b.k, b.f])]) { v.copy(q(x)); P(p, n++); }
    v.copy(q(j.kopf)).project(s.cam); const y = v.y; v.copy(q([j.kopf[0], j.kopf[1] - j.H.b])).project(s.cam); const kopf = (Math.abs(v.y - y) * H) / 2; // Kopfhöhe in Bildpunkten: so viel bewegt eine Mienenänderung höchstens
    if (p.length) aus.set(`figur ${i}`, { p, w: [], g: [...zahlen(h.miene), ...zahlen(h.blick), ...[h.zu, h.kopf.dreh / 60, h.kopf.nick / 60, h.kopf.neig / 60].filter(Number.isFinite)].map((x) => x * kopf * 0.3), k: "" });
  });
  return aus;
};
const anders = (a, b) => {
  if (!a || a.size !== b.size) return true;
  for (const [n, y] of b) {
    const x = a.get(n); if (!x || x.k !== y.k || x.p.length !== y.p.length || x.w.length !== y.w.length) return true;
    if (y.p.some((q, i) => q[0] !== x.p[i][0] || Math.hypot(q[1] - x.p[i][1], q[2] - x.p[i][2]) >= GRENZEN.punkte) || y.w.some((q, i) => Math.abs(q - x.w[i]) >= GRENZEN.wert) || y.g?.some((q, i) => Math.abs(q - x.g[i]) >= GRENZEN.punkte)) return true;
  }
  return false;
};

/** {fehler, hinweise, laeufe} für die Einstellungen von..bis. Ein Fehler beim Aufbau eines Bildes ist ein Fehler, nie eine Bewegung und nie Stille */
export const stillstand = (X, von = 1, bis = Infinity) => {
  const { T, THREE } = X.M, SHOTS = X.M.SHOTS.filter((s) => s.id >= von && s.id <= bis), d = Array(SHOTS.at(-1).b).fill(true), fehler = [], hinweise = [], kaputt = new Map(); let vor = null;
  // Fährt die Kamera, steht das Bild nicht: dann genügt der Aufbau (Fehler fallen auch so auf), der genaue Abdruck entfällt
  const ende = SHOTS.at(-1).b, ruht = [], q = new THREE.Vector3(); let sicht = null;
  for (let f = SHOTS[0].a; f <= ende; f++) { if (f === ende) { ruht[f] = false; break; } const { cam } = X.kamera(f), neu = cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse); ruht[f] = !!sicht && [[0, 0], [0.8, 0.8], [-0.8, -0.8]].every(([x, y]) => { q.set(x, y, 0.9).applyMatrix4(sicht.clone().invert()).applyMatrix4(neu); return Math.hypot(((q.x - x) * B) / 2, ((q.y - y) * H) / 2) < GRENZEN.punkte; }); sicht = neu; }
  for (const sh of SHOTS) for (let f = sh.a; f < sh.b; f++) {
    let da = null;
    try { const s = X.stand(f); s.w.update(s.id, f, s.cam, new THREE.Scene()); if (ruht[f] || ruht[f + 1]) { s.w.root.updateMatrixWorld(true); s.cam.updateMatrixWorld(true); da = abdruck(X, s); } }
    catch (e) { const k = `Einstellung ${sh.id}: ${String(e.message ?? e).split("\n")[0]}`; kaputt.set(k, [...(kaputt.get(k) ?? []), f]); }
    d[f] = !ruht[f] || !da || anders(vor, da); vor = da;
  }
  for (const [k, l] of kaputt) fehler.push(`${k} (Bild ${l[0]}${l.length > 1 ? ` und ${l.length - 1} weitere` : ""})`);
  const laeufe = laeufeAus(d);
  for (const l of laeufe) if (!geplant(l, T.RUHE)) (l[1] - l[0] + 1 >= GRENZEN.hart ? fehler : hinweise).push(`Einstellung ${SHOTS.find((x) => l[1] < x.b).id}: Bild ${l[0]} bis ${l[1]} steht still (${l[1] - l[0] + 1} Bilder)`);
  return { fehler, hinweise, laeufe };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const e = stillstand(await buehneVon(`projects/${process.argv[2]}/shots.json`));
  for (const x of e.fehler) console.log(`FAIL ${x}`); for (const x of e.hinweise) console.log(`HINWEIS ${x}`);
  if (!e.fehler.length && !e.hinweise.length) console.log(`kein Stillstand ab ${GRENZEN.hinweis} Bildern`);
  process.exit(e.fehler.length ? 1 : 0);
}
