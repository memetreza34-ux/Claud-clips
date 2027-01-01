// Bewegungsbogen: Strichfiguren zu einem Plan mit `haltung`, gerechnet mit der echten Bühne und der echten Kamera. Reine Rechnung in Node,
// keine Remotion-Bilder, keine Grafikkarte, kein Video, kein Ton. Zeigt Schritte, Griffe, Übergaben und Ausschnitt, nicht das Aussehen.
//   node scripts/bewegungsbogen.mjs <shots.json|plan.ts> <ziel.svg> [bild,bild,…|von-bis/schritt] [spalten]
//   node scripts/bewegungsbogen.mjs <shots.json|plan.ts> <ziel.html>     zum Durchblättern, alle Bilder
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { laden } from "./ts_bundle.mjs";

const B = 270, H = 480, FARBEN = ["#2f62cf", "#c8483c", "#2b8a5a", "#8a5ac0"];
/** grobe Umrisse der Orte, nur damit man Boden und Möbel sieht: Kisten [von, bis] */
const KULISSE = { buehne: { boden: [-3.6, 3.6, -3, -0.8, 0.6], kisten: [[[0.65, 0.6, -1.9], [1.25, 1.7, -1.5]]], vorn: [[[-3.2, 0.4, 0.4], [-0.6, 1.0, 0.9]], [[0.4, 0.4, 0.4], [3.2, 1.0, 0.9]]] } };

export const buehneVon = async (planDatei) => {
  // shots.json braucht keinen Code; ein Plan aus Code exportiert plan, T, SHOTS, SETS
  // ein ganzer Clip bringt seine Stimme mit: projects/<name>/shots.json mit src/videos/<name>/{shots,sets}.ts
  const clip = planDatei.match(/^projects\/([^/]+)\/shots\.json$/)?.[1];
  const plan_ = clip && existsSync(`src/videos/${clip}/shots.ts`) ? `export { default as plan } from "./${planDatei}"; export { T, PSHOTS as SHOTS } from "./src/videos/${clip}/shots.ts"; export { SETS, LOOK } from "./src/videos/${clip}/sets.ts";` : planDatei.endsWith(".json") ? `import json from "./${planDatei}"; import { regie } from "./src/lib/regie.ts"; import { librarySets } from "./src/sets/clip.ts";
    export const plan = json, T = regie([{ id: 0, text: "Probe.", start: 0, end: 0.5 }], [{ w: "Probe.", s: 0, e: 0.5 }], plan), SHOTS = T.SHOTS.map((s, i) => ({ ...s, light: T.LICHT[i] })), { SETS, LOOK } = librarySets(plan, T, SHOTS);` : `export * from "./${planDatei}";`;
  const M = await laden(`${plan_} export * as A from "./src/sets/auftritt.ts"; export * as R from "./src/sets/requisiten.ts"; export { gelenke, zeichneFigur } from "./src/lib/figur.ts"; export { imRaum } from "./src/lib/spiel.ts"; export * as THREE from "three";`);
  const { SETS, SHOTS, plan, THREE } = M, welten = new Map(), cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.12, 1500), szene = new THREE.Scene();
  const zuBild = (f) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
  /** alles, was auf Bild f zu sehen ist: Kamera, Figuren mit fertiger Haltung, Dinge */
  const kamera = (f) => {
    const id = zuBild(f).id, set = SETS[id]; let w = welten.get(set); if (!w) welten.set(set, (w = set.make({})));
    const c = w.camAt(id, f); cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll ?? 0); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    return { id, w, cam };
  };
  const stand = (f) => {
    const { id, w } = kamera(f);
    const q = w.quelle(id), S = M.A.auftritt(w, q, f, (x, z) => w.floorAt(x, z)), auge = cam.position.clone();
    return { id, q, w, S, cam, auge, figuren: S.koerper.map((K) => { const h = M.A.fertig(w, q, f, S, K, auge); M.A.nachhaengen(w, q, f, K, auge, h); return { K, h }; }), dinge: (plan.shots[q - 1].requisiten ?? []).map((r) => ({ r, lage: S.lage(r) })) };
  };
  const pix = (p, b = B, h = H) => { const v = new THREE.Vector3(...p).project(cam); return [((v.x + 1) / 2) * b, ((1 - v.y) / 2) * h, v.z]; };
  return { M, stand, kamera, pix, ende: SHOTS[SHOTS.length - 1].b };
};

const huelle = (P) => { const s = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), k = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), halb = (l) => { const h = []; for (const p of l) { while (h.length > 1 && k(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...halb(s), ...halb(s.reverse())]; };
const z = (x) => x.toFixed(1), pfad = (l, zu) => `M${l.map((p) => `${z(p[0])} ${z(p[1])}`).join("L")}${zu ? "Z" : ""}`;

export const zeichne = (X, f) => {
  const { M } = X, s = X.stand(f), aus = [], { cam } = s, K = KULISSE[s.w.def.key], THREE = M.THREE;
  const vieleck = (l, attr) => { const v = l.map((p) => new THREE.Vector3(...p).applyMatrix4(cam.matrixWorldInverse)); if (v.some((q) => q.z > -0.15)) return; aus.push(`<path d="${pfad(l.map((p) => X.pix(p)), true)}" ${attr}/>`); };
  const kiste = ([a, b], attr) => { const e = []; for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) for (const w of [a[2], b[2]]) e.push([x, y, w]); if (e.some((p) => new THREE.Vector3(...p).applyMatrix4(cam.matrixWorldInverse).z > -0.15)) return; aus.push(`<path d="${pfad(huelle(e.map((p) => X.pix(p))), true)}" ${attr}/>`); };
  if (K) { const [x0, x1, z0, z1, y] = K.boden; vieleck([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], 'fill="#ead9bd"'); for (let x = -3.5; x <= 3.5; x += 0.25) aus.push(`<path d="${pfad([X.pix([x, y, z0]), X.pix([x, y, z1])])}" stroke="#c9b18a" stroke-width=".7"/>`); K.kisten.forEach((k) => kiste(k, 'fill="#c7a07a" stroke="#6b4a30"')); }
  const vorne = [];
  s.figuren.forEach(({ K: k, h }, i) => {
    const j = M.gelenke(h), farbe = FARBEN[i % 4], P = (p, vor = 0) => X.pix(M.imRaum(k.pos, k.k, s.auge, p, vor).toArray()), mass = Math.abs(P([400, 700])[0] - P([300, 700])[0]) / 100;
    const linie = (l, w, col, ziel = aus) => ziel.push(`<path d="${pfad(l.map((p) => P(p)))}" fill="none" stroke="#241726" stroke-width="${z(w * mass + 2)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${pfad(l.map((p) => P(p)))}" fill="none" stroke="${col}" stroke-width="${z(w * mass)}" stroke-linecap="round" stroke-linejoin="round"/>`);
    const dunkel = "#8d93a8", arm = (q, ziel) => { const a = j[q]; linie([a.a, a.e, a.h], 22, h[q].hinten ? dunkel : farbe, ziel); const [x, y] = P(a.h); ziel.push(`<circle cx="${z(x)}" cy="${z(y)}" r="${z(15 * mass)}" fill="#fbe0c8" stroke="#241726"/>`); if (h[q].griff === "zeig") { const w = ((h[q].finger ?? 0) * Math.PI) / 180; linie([a.h, [a.h[0] + 46 * Math.cos(w), a.h[1] + 46 * Math.sin(w)]], 8, "#fbe0c8", ziel); } };
    for (const b of k.fuesse) { const [x, y] = X.pix(b.bei); aus.push(`<ellipse cx="${z(x)}" cy="${z(y)}" rx="${z(30 * mass)}" ry="${z(7 * mass)}" fill="#000" opacity="${b.steht ? 0.35 : 0.13}"/>`); }
    for (const q of ["links", "rechts"]) if (h[q].hinten) arm(q, aus);
    const fern = h.dreh > 0 ? 1 : 0;
    for (const n of [fern, 1 - fern]) { const b = j.beine[n], F = h.fuesse[n], w = ((F.ferse ?? 0) * Math.PI) / 180 * F.zeh, at = (x, y) => { const X1 = x * F.zeh * 2.36, Y = y * 2.36; return [b.f[0] + X1 * Math.cos(w) - Y * Math.sin(w), b.f[1] + X1 * Math.sin(w) + Y * Math.cos(w)]; }; linie([b.a, b.k, b.f], 24, n === fern ? dunkel : farbe); linie([at(-5, 3), at(19, 4)], 13, n === fern ? "#5a5f70" : "#3a2a3c"); }
    linie([j.becken, j.ruecken(0.35), j.ruecken(0.7), j.hals], 130, farbe);
    const [kx, ky] = P(j.kopf), r = 118 * mass, g = Math.PI / 180, sx = Math.sin(h.kopf.dreh * g), nick = Math.sin(h.kopf.nick * g) * 0.4, zu = Math.max(h.zu, 0);
    let k2 = `<g transform="rotate(${z(h.kopf.neig)} ${z(kx)} ${z(ky)})"><ellipse cx="${z(kx)}" cy="${z(ky)}" rx="${z(r)}" ry="${z(r * 0.94)}" fill="#fbe6d2" stroke="#241726" stroke-width="1.6"/>`;
    for (const e of [-1, 1]) { const l = h.kopf.dreh * g + e * 0.34; if (Math.cos(l) < 0.12) continue; const x = kx + r * Math.sin(l), y = ky + r * (nick - 0.02), rx = r * 0.2 * Math.max(0.45, Math.cos(l)), ry = r * 0.25 * (1 - 0.9 * zu); k2 += `<ellipse cx="${z(x)}" cy="${z(y)}" rx="${z(rx)}" ry="${z(ry)}" fill="#fff" stroke="#241726"/><circle cx="${z(x + h.blick[0] * rx * 0.6)}" cy="${z(y + h.blick[1] * ry * 0.6)}" r="${z(r * 0.075)}" fill="#241726"/>`; }
    const mu = h.miene.mund, mx = kx + r * sx * 0.95, my = ky + r * (0.55 + nick), mb = r * 0.24 * mu.breit * Math.max(0.5, Math.cos(h.kopf.dreh * g)); k2 += `<ellipse cx="${z(kx + r * sx * 1.03)}" cy="${z(ky + r * (0.23 + nick))}" rx="${z(r * 0.13)}" ry="${z(r * 0.11)}" fill="#e9a48c" stroke="#241726"/><path d="M${z(mx - mb)} ${z(my - mu.bogen * r * 0.06)}Q${z(mx)} ${z(my + mu.bogen * r * 0.18)} ${z(mx + mb)} ${z(my - mu.bogen * r * 0.06)}${mu.offen > 0.05 ? `Q${z(mx)} ${z(my + r * 0.35 * mu.offen + mu.bogen * r * 0.18)} ${z(mx - mb)} ${z(my - mu.bogen * r * 0.06)}` : ""}" fill="${mu.offen > 0.05 ? "#5a1e28" : "none"}" stroke="#241726" stroke-width="1.6"/></g>`;
    aus.push(k2);
    for (const q of ["links", "rechts"]) if (!h[q].hinten) arm(q, vorne);
  });
  for (const { r, lage } of s.dinge) { const ding = M.R.baueRequisit(r); if (lage) { ding.position.set(...lage.bei); ding.quaternion.copy(lage.q); } ding.updateMatrixWorld(true); ding.traverse((o) => { if (!o.isMesh || o.material.side === THREE.BackSide) return; const p = o.geometry.attributes.position, l = [], v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) l.push(X.pix(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray())); aus.push(`<path d="${pfad(huelle(l), true)}" fill="#${o.material.color?.getHexString?.() ?? "f2b632"}" fill-opacity=".85" stroke="#241726"/>`); }); }
  aus.push(...vorne); K?.vorn.forEach((k) => kiste(k, 'fill="#c8283a" fill-opacity=".8" stroke="#5a1620"'));
  return `<rect width="${B}" height="${H}" fill="#f7f1e6"/>${aus.join("")}<rect y="${H - 22}" width="54" height="22" fill="#241726"/><text x="6" y="${H - 6}" font="bold" font-size="14" font-family="sans-serif" fill="#fff">${f}</text>`;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , datei, ziel, wahl, spalten = "8"] = process.argv, X = await buehneVon(path.relative(process.cwd(), path.resolve(datei)));
  mkdirSync(path.dirname(path.resolve(ziel)), { recursive: true });
  if (ziel.endsWith(".html")) {
    const l = Array.from({ length: X.ende }, (_, f) => zeichne(X, f));
    writeFileSync(ziel, `<!doctype html><meta charset="utf-8"><title>Bewegungsprobe (Strichfiguren)</title><style>body{margin:0;background:#241726;color:#fff;font:16px sans-serif;display:grid;place-items:center;min-height:100vh}svg{height:82vh}input{width:320px}</style><svg id="s" viewBox="0 0 ${B} ${H}"></svg><div><button id="k">Pause</button> <button id="l">Halbes Tempo</button> <input id="r" type="range" min="0" max="${X.ende - 1}" value="0"></div><script>const F=${JSON.stringify(l).replaceAll("</", "<\\/")};let f=0,an=1,t=1,z=0;const zeig=()=>{s.innerHTML=F[Math.floor(f)];r.value=f};k.onclick=()=>{an=!an;k.textContent=an?"Pause":"Weiter"};document.getElementById("l").onclick=(e)=>{t=t===1?.5:1;e.target.textContent=t===1?"Halbes Tempo":"Volles Tempo"};r.oninput=()=>{an=0;k.textContent="Weiter";f=+r.value;zeig()};const lauf=(n)=>{if(an&&z)f=(f+(n-z)*.03*t)%F.length;z=n;if(an)zeig();requestAnimationFrame(lauf)};zeig();requestAnimationFrame(lauf)</script>`);
  } else {
    const bilder = (wahl ?? `0-${X.ende - 1}/8`).split(",").flatMap((w) => { const m = w.match(/^(\d+)-(\d+)\/(\d+)$/); return m ? Array.from({ length: Math.floor((m[2] - m[1]) / m[3]) + 1 }, (_, i) => +m[1] + i * m[3]) : [+w]; }), S = +spalten, R = Math.ceil(bilder.length / S);
    writeFileSync(ziel, `<svg xmlns="http://www.w3.org/2000/svg" width="${S * B}" height="${R * H}" viewBox="0 0 ${S * B} ${R * H}">${bilder.map((f, i) => `<svg x="${(i % S) * B}" y="${Math.floor(i / S) * H}" width="${B - 4}" height="${H - 4}" viewBox="0 0 ${B} ${H}">${zeichne(X, f)}</svg>`).join("")}</svg>`);
  }
  console.log(ziel);
}
