// Isolierte 3D-Probefigur (studien/koerper3d): gleiche Haltung = gleiche Geometrie, Füße am Boden, Hand am Ding, beide Varianten aus demselben Plan
import { test } from "node:test"; import assert from "node:assert/strict"; import { createHash } from "node:crypto"; import { spawnSync } from "node:child_process";
import { buehneFuer, skizze } from "../scripts/skizze.mjs";
const bau = async () => { const X = await buehneFuer("studien/koerper3d/plan3d.ts"); X.M.LEINWAND.mach = () => new X.M.THREE.Texture(); return X; }, X = await bau(), Y = await bau();
/** die Skizze ruft die Bühne auf, erst danach steht der Körper */
const stell = async (X, i) => { const f = X.M.BILD(i); X.nurRaum = true; await skizze(X, f, 54, 96); return X.stand(f); };
const druck = (w) => { const h = createHash("sha256"); for (const n of w.figur3d.gruppe.children) for (const a of ["position", "normal", "uv", "aAo"]) h.update(Buffer.from(n.geometry.attributes[a].array.buffer)); return h.digest("hex"); };
test("jedes Bild ist für sich berechenbar: Reihenfolge und frühere Bilder ändern nichts", async () => { const a = [], b = []; for (let i = 0; i < 6; i++) a.push(druck((await stell(X, i)).w)); for (let i = 5; i >= 0; i--) b.push([i, druck((await stell(Y, i)).w)]); for (const [i, d] of b) assert.equal(d, a[i], X.M.MOTIVE[i].name); assert.equal(new Set(a).size, 6); });
for (const [i, m] of X.M.MOTIVE.entries()) test(`${m.name}: keine Lücken, Sohle am Boden, Glieder nicht überdehnt`, async () => {
  const { w } = await stell(X, i), B = w.stand3d.B; for (const n of w.figur3d.gruppe.children) for (const a of ["position", "normal"]) for (const x of n.geometry.attributes[a].array) assert.ok(Number.isFinite(x));
  for (const s of B.sohlen) assert.ok(Math.abs(s.y) < 0.03, `Sohle ${s.y}`); for (const z of B.zug.beine) assert.ok(z < 1.001, `Bein ${z}`); for (const z of [B.zug.links, B.zug.rechts]) assert.ok(z < 1.2, `Arm ${z}`); assert.equal(w.figur3d.gruppe.children.length > 5, true); });
test("die greifende Hand liegt genau auf dem Henkel", async () => { for (const [i, s] of [[1, "rechts"], [2, "links"]]) { const st = await stell(X, i), w = st.w, p = X.M.ziel(w, st.id, X.M.BILD(i), "tasse.henkel"), h = w.stand3d.B.haende[s]; assert.ok(Math.hypot(h.x - p[0], h.y - p[1], h.z - p[2]) < 1e-6); } });
test("die Engine selbst kennt den Prototyp nicht", () => { const r = spawnSync("grep", ["-rl", "koerper3d", "src"], { encoding: "utf8" }); assert.equal(r.stdout, ""); assert.equal(r.status, 1); });
test("Kaffeefigur im Raum: eigene Bauteile, keine Lücken, Hand am Henkel; die sechs Motive bleiben ohne sie", async () => { const Z = await buehneFuer("studien/koerper3d/kombi3d.ts"); Z.M.LEINWAND.mach = () => new Z.M.THREE.Texture();
  const st = await stell(Z, 1), B = st.w.stand3d.B, p = Z.M.ziel(st.w, st.id, Z.M.BILD(1), "tasse.henkel"); assert.ok(B.extra.length > 10); for (const n of st.w.figur3d.gruppe.children) for (const x of n.geometry.attributes.position.array) assert.ok(Number.isFinite(x));
  assert.ok(Math.hypot(B.haende.rechts.x - p[0], B.haende.rechts.y - p[1], B.haende.rechts.z - p[2]) < 0.02); assert.equal((await stell(X, 1)).w.stand3d.B.extra.length, 0); });
