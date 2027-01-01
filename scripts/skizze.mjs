// Rechenskizze: ein Bild eines Plans grob gerechnet, ohne Browser, ohne Grafikkarte, ohne Render. Zeigt Aufbau, Verdeckung, Ausschnitt, Farben und
// ungefähres Lampenlicht. Kein Produktionslook: ohne Umrisslinien, Schlagschatten, Schärfentiefe, Dunst, Leuchten.
//   node scripts/skizze.mjs <shots.json> <ziel.svg> [bild,bild,…]
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path"; import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const N = 64, zahl = (c) => { if (typeof c !== "string") return c?.mittel?.() ?? [128, 128, 128, 1]; if (c[0] === "#") { const h = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join("") : c.slice(1); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(1); } const m = c.match(/[\d.]+/g)?.map(Number) ?? [128, 128, 128]; return [m[0], m[1], m[2], m[3] ?? 1]; };
/** kleine Zeichenfläche: malt Texturen mit 64 × 64 Punkten, nur Flächen, Linien und Rechtecke */
class Mini {
  constructor(cv) { this.cv = this.canvas = cv; this.p = new Float32Array(N * N * 4); this.m = [1, 0, 0, 1, 0, 0]; this.st = []; this.w = []; this.globalAlpha = 1; this.lineWidth = 1; this.fillStyle = this.strokeStyle = "#000"; }
  t(x, y) { const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  save() { this.st.push([[...this.m], this.globalAlpha]); } restore() { const s = this.st.pop(); if (s) [this.m, this.globalAlpha] = s; }
  mul(b) { const a = this.m; this.m = [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
  translate(x, y) { this.mul([1, 0, 0, 1, x, y]); } scale(x, y) { this.mul([x, 0, 0, y, 0, 0]); } rotate(a) { this.mul([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]); }
  beginPath() { this.w = []; } moveTo(x, y) { this.w.push([this.t(x, y)]); } lineTo(x, y) { this.w.length ? this.w.at(-1).push(this.t(x, y)) : this.moveTo(x, y); } closePath() {}
  rect(x, y, w, h) { this.w.push([[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map((q) => this.t(...q))); }
  ellipse(x, y, a, b, d, s, e) { const l = [], u = Math.min(6.284, e - s < 0 ? 6.284 + (e - s) : e - s); for (let i = 0; i <= 20; i++) { const q = s + (u * i) / 20, c = a * Math.cos(q), k = b * Math.sin(q); l.push(this.t(x + c * Math.cos(d) - k * Math.sin(d), y + c * Math.sin(d) + k * Math.cos(d))); } this.w.push(l); }
  arc(x, y, r, s, e) { this.ellipse(x, y, r, r, 0, s, e); } quadraticCurveTo(a, b, x, y) { this.lineTo(a, b); this.lineTo(x, y); } bezierCurveTo(a, b, c, d, x, y) { const [p0] = [this.w.at(-1).at(-1)], P = [p0, this.t(a, b), this.t(c, d), this.t(x, y)]; for (let i = 1; i <= 8; i++) { const u = i / 8, v = 1 - u; this.w.at(-1).push([0, 1].map((k) => v ** 3 * P[0][k] + 3 * v * v * u * P[1][k] + 3 * v * u * u * P[2][k] + u ** 3 * P[3][k])); } }
  male(l, c) { const f = [N / this.cv.width, N / this.cv.height], P = l.map(([x, y]) => [x * f[0], y * f[1]]), al = c[3] * this.globalAlpha; for (let y = 0; y < N; y++) { const s = []; for (let i = 0; i < P.length; i++) { const [a, b] = [P[i], P[(i + 1) % P.length]], Y = y + 0.5; if (a[1] <= Y !== b[1] <= Y) s.push(a[0] + ((Y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); } s.sort((a, b) => a - b); for (let i = 0; i + 1 < s.length; i += 2) for (let x = Math.max(0, Math.ceil(s[i] - 0.5)); x < Math.min(N, s[i + 1] - 0.5 + 1e-6); x++) { const o = (y * N + x) * 4; for (let k = 0; k < 3; k++) this.p[o + k] = this.p[o + k] * (1 - al) + c[k] * al; this.p[o + 3] = Math.max(this.p[o + 3], al); } } }
  fill() { const c = zahl(this.fillStyle); this.w.forEach((l) => this.male(l, c)); }
  stroke() { const c = zahl(this.strokeStyle), b = this.lineWidth / 2; this.w.forEach((l) => { for (let i = 0; i + 1 < l.length; i++) { const [a, e] = [l[i], l[i + 1]], d = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, n = [(-(e[1] - a[1]) / d) * b, ((e[0] - a[0]) / d) * b]; this.male([[a[0] + n[0], a[1] + n[1]], [e[0] + n[0], e[1] + n[1]], [e[0] - n[0], e[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], c); } }); }
  fillRect(x, y, w, h) { const a = this.w; this.w = []; this.rect(x, y, w, h); this.fill(); this.w = a; } strokeRect(x, y, w, h) { const a = this.w; this.w = []; this.rect(x, y, w, h); this.w[0].push(this.w[0][0]); this.stroke(); this.w = a; } clearRect() { this.p.fill(0); }
  createLinearGradient() { const s = []; return { addColorStop: (_, c) => s.push(zahl(c)), mittel: () => [0, 1, 2, 3].map((k) => s.reduce((a, c) => a + c[k], 0) / s.length) }; } createRadialGradient() { return this.createLinearGradient(); } createPattern() { return "#888888"; }
  measureText(t) { return { width: t.length * 20 }; } getImageData(x, y, w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } createImageData(w, h) { return this.getImageData(0, 0, w, h); }
  putImageData() {} drawImage() {} clip() {} fillText() {} strokeText() {} setLineDash() {} setTransform(...m) { this.m = m; } roundRect(x, y, w, h) { this.rect(x, y, w, h); } arcTo(a, b, x, y) { this.lineTo(a, b); this.lineTo(x, y); }
}
globalThis.Path2D ??= class { constructor() { return new Proxy(this, { get: () => () => {} }); } };
globalThis.document = { createElement: () => { const c = { width: 300, height: 150, style: {}, addEventListener() {} }; c.getContext = () => (c.mini ??= new Mini(c)); return c; }, createElementNS: () => ({ style: {}, addEventListener() {} }) };
const { buehneVon } = await import("./bewegungsbogen.mjs"), { SvgFlaeche } = await import("./figurenblatt.mjs"), { laden } = await import("./ts_bundle.mjs");

const crc = (() => { const t = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }); return (b) => { let c = ~0; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; }; })();
export const png = (w, h, rgba) => { const teil = (n, d) => { const k = Buffer.concat([Buffer.from(n), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(k)); return Buffer.concat([l, k, c]); }, kopf = Buffer.alloc(13); kopf.writeUInt32BE(w, 0); kopf.writeUInt32BE(h, 4); kopf.set([8, 6, 0, 0, 0], 8); const roh = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) Buffer.from(rgba.buffer, y * w * 4, w * 4).copy(roh, y * (w * 4 + 1) + 1); return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), teil("IHDR", kopf), teil("IDAT", deflateSync(roh)), teil("IEND", Buffer.alloc(0))]); };
const lin = (c) => (c / 255) ** 2.2;

const weite = (s, p) => { const e = s.cam.matrixWorldInverse.elements; return -(e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]); };
/** Tiefe greifender und haltender Hände, wie place.ts sie setzt */
export const handAnker = (X, s, K, h) => Object.fromEntries(["links", "rechts"].flatMap((q) => { const v = h[q].vor ?? 0, haelt = s.dinge.some(({ r }) => r.hand === `${K.wer}.${q}`); return Math.abs(v) > 1e-4 || haelt ? [[q, X.M.imRaum(K.pos, K.k, s.auge, h[q].zu, Math.abs(v) > 1e-4 ? v : X.Z.IN_DER_HAND).toArray()]] : []; }));
/** Orte, deren Licht aus Lampen und Fenstern kommt: Tageslicht liegt dort nicht überall */
const licht_innen = (w) => ["funkwohnung", "wache", "ladentisch", "pausenkiste", "tuerschnitt", "unterwelt"].includes(w.def.key);
export const skizze = async (X, f, B = 540, H = 960) => {
  const s = X.stand(f), T = X.M.THREE, { cam, w } = s, wurzel = w.root, zu = new T.Vector3(); w.def.tick?.(w, s.id, f);
  // Die Engine stellt Dinge, Fenster und Lampen selbst (update). Nur wenn das ohne Browser scheitert, rechnet die Skizze die Dinge nach
  let echt = true; if (X.M.LOOK && !w.lichtplan) w.beleuchten(X.satz, X.M.LOOK); try { w.update(s.id, f, cam, new T.Scene()); } catch (e) { if (!skizze.warnung) console.log(`Skizze ohne update: ${e.message}`); skizze.warnung = true; echt = false; }
  const tag = { day: [0.62, 0.6, 0.6], golden: [0.62, 0.46, 0.4], warm: [0.4, 0.33, 0.3] }[X.licht?.(s.id, f)] ?? [0.075, 0.12, 0.3], innen = licht_innen(w);
  const dinge = (echt ? [] : s.dinge).map(({ r, lage }) => { const d = X.M.R.baueRequisit(r); if (lage) { d.position.set(...lage.bei); d.quaternion.copy(lage.q); } d.visible = true; const zeit = (x) => X.M.zeitVon?.(w, s.id, x) ?? 0; if (r.stand || r.lauf) d.userData.werte = X.M.R.standAuf(r, f, zeit); d.userData.leben?.(f - w.beginn(s.id)); if ((r.ab && f < zeit(r.ab)) || (r.bis && f >= zeit(r.bis))) d.visible = false; if (r.hand) { const [wer, q] = r.hand.split("."), k = s.figuren.find((x) => x.K.wer === wer); if (k) d.position.copy(X.M.imRaum(k.K.pos, k.K.k, s.auge, k.h[q].zu, 0.03).addScaledVector(zu.subVectors(cam.position, d.position).normalize(), 0.2)); if (k) d.rotation.z = (((r.dreh?.[2] ?? 0) + 180 - (k.h[q].finger ?? 180)) * Math.PI) / 180; } wurzel.add(d); return d; });
  wurzel.updateMatrixWorld(true); const licht = [], netze = [];
  const geh = (o, da) => { da &&= o.visible; if (!da) return; if (o.isPointLight) licht.push({ p: new T.Vector3().setFromMatrixPosition(o.matrixWorld), c: o.color.clone().multiplyScalar(o.intensity), d: o.distance, a: o.decay }); if (o.isMesh && !o.customDepthMaterial && o.material.blending !== T.AdditiveBlending && o.material.side !== T.BackSide && !o.material.isShaderMaterial && o.material.depthWrite && !(o.material.transparent && o.material.opacity < 0.6)) netze.push(o); o.children.forEach((c) => geh(c, da)); }; geh(wurzel, true);
  const tief = new Float32Array(B * H).fill(Infinity), bild = new Float32Array(B * H * 3); for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) bild.set(!innen && tag[0] > 0.3 ? [0.35 + (0.4 * y) / H, 0.55 + (0.1 * y) / H, 0.75 - (0.2 * y) / H] : [0.02, 0.035 + (0.03 * y) / H, 0.13 + (0.12 * y) / H], (y * B + x) * 3);
  const VP = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), A = [new T.Vector4(), new T.Vector4(), new T.Vector4()], W = [new T.Vector3(), new T.Vector3(), new T.Vector3()], n = new T.Vector3(), e = new T.Vector3(), M4 = new T.Matrix4(), FARBE = new T.Color();
  for (const o of netze) {
    const g = o.geometry, P = g.attributes.position, U = g.attributes.uv, I = g.index, mat = Array.isArray(o.material) ? o.material[0] : o.material, col = mat.color ?? new T.Color(1, 1, 1), tex = mat.map?.image?.mini, rep = mat.map?.repeat, em = mat.emissive, emT = mat.emissiveMap?.image?.mini, selbst = mat.isMeshBasicMaterial;
    for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
      if (o.isInstancedMesh) { o.getMatrixAt(k, M4); M4.premultiply(o.matrixWorld); } else M4.copy(o.matrixWorld);
      for (let i = 0; i < (I ? I.count : P.count); i += 3) {
        const v = [0, 1, 2].map((j) => (I ? I.getX(i + j) : i + j)); v.forEach((q, j) => { W[j].fromBufferAttribute(P, q).applyMatrix4(M4); A[j].set(W[j].x, W[j].y, W[j].z, 1).applyMatrix4(VP); });
        if (o.instanceColor) { o.getColorAt(k, FARBE); } let poly = A.map((a, j) => [a.x, a.y, a.w, ...(U ? [U.getX(v[j]), U.getY(v[j])] : [0, 0]), W[j].x, W[j].y, W[j].z]); const NAH = 0.12; if (poly.every((a) => a[2] < NAH)) continue;
        if (poly.some((a) => a[2] < NAH)) { const q = []; poly.forEach((a, j) => { const b = poly[(j + 1) % 3]; if (a[2] >= NAH) q.push(a); if (a[2] >= NAH !== b[2] >= NAH) { const u = (NAH - a[2]) / (b[2] - a[2]); q.push(a.map((x, m) => x + (b[m] - x) * u)); } }); poly = q; }
        n.subVectors(W[1], W[0]).cross(e.subVectors(W[2], W[0])).normalize(); const vorn = n.dot(zu.subVectors(cam.position, W[0])) > 0; if (!vorn && mat.side !== T.DoubleSide) continue; if (!vorn) n.negate();
        for (let j = 1; j + 1 < poly.length; j++) {
          const q = [poly[0], poly[j], poly[j + 1]].map((a) => [((a[0] / a[2] + 1) / 2) * B, ((1 - a[1] / a[2]) / 2) * H, 1 / a[2], ...a.slice(3).map((x) => x / a[2])]), F = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]); if (Math.abs(F) < 1e-9) continue;
          const xs = q.map((a) => a[0]), ys = q.map((a) => a[1]);
          for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(H - 1, Math.max(...ys)); y++) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(B - 1, Math.max(...xs)); x++) {
            const px = x + 0.5, py = y + 0.5, b1 = ((px - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (py - q[0][1])) / F, b2 = ((q[1][0] - q[0][0]) * (py - q[0][1]) - (px - q[0][0]) * (q[1][1] - q[0][1])) / F, b0 = 1 - b1 - b2; if (b0 < 0 || b1 < 0 || b2 < 0) continue;
            const iw = b0 * q[0][2] + b1 * q[1][2] + b2 * q[2][2], z = 1 / iw, o0 = y * B + x; if (z >= tief[o0]) continue; const wert = (m) => (b0 * q[0][m] + b1 * q[1][m] + b2 * q[2][m]) * z; let c = o.instanceColor ? [FARBE.r, FARBE.g, FARBE.b] : [col.r, col.g, col.b], E = em ? [em.r, em.g, em.b] : [0, 0, 0];
            const u = wert(3) * (rep?.x ?? 1), v0 = wert(4) * (rep?.y ?? 1), ort = (Math.min(N - 1, Math.floor((1 - (v0 - Math.floor(v0))) * N)) * N + Math.min(N - 1, Math.floor((u - Math.floor(u)) * N))) * 4; if (tex) { if (tex.p[ort + 3] < 0.4 && mat.transparent) continue; c = c.map((a, m) => a * lin(tex.p[ort + m])); } if (emT) E = E.map((a, m) => a * lin(emT.p[ort + m]) * (mat.emissiveIntensity ?? 1)); tief[o0] = z;
            if (!selbst) { const p = [wert(5), wert(6), wert(7)], L = (innen ? [0.075, 0.12, 0.3] : tag).map((a) => a * (0.75 + 0.25 * n.y + (innen ? 0 : 0.25 * n.z))); for (const l of licht) { const dx = l.p.x - p[0], dy = l.p.y - p[1], dz = l.p.z - p[2], d = Math.max(0.05, Math.hypot(dx, dy, dz)); if (l.d && d > l.d) continue; const ab = d ** -l.a * (l.d ? Math.max(0, 1 - (d / l.d) ** 4) ** 2 : 1), nl = Math.max(0, (n.x * dx + n.y * dy + n.z * dz) / d), g0 = ab * (0.3 + 0.7 * nl) * 0.8; L[0] += l.c.r * g0; L[1] += l.c.g * g0; L[2] += l.c.b * g0; } c = c.map((a, m) => a * L[m] + E[m]); }
            bild.set(c, o0 * 3);
          }
        }
      }
    }
  }
  dinge.forEach((d) => wurzel.remove(d));
  const ton = (c) => Math.round(255 * Math.min(1, Math.max(0, c < 0.76 ? c : 0.76 + 0.24 * (1 - Math.exp(-(c - 0.76) * 2)))) ** (1 / 2.2)), ebene = (ab) => { const p = new Uint8Array(B * H * 4); for (let i = 0; i < B * H; i++) if (tief[i] < ab) { p[i * 4] = ton(bild[i * 3]); p[i * 4 + 1] = ton(bild[i * 3 + 1]); p[i * 4 + 2] = ton(bild[i * 3 + 2]); p[i * 4 + 3] = 255; } else if (ab === Infinity) { for (let k = 0; k < 3; k++) p[i * 4 + k] = ton(bild[i * 3 + k]); p[i * 4 + 3] = 255; } return `<image width="${B}" height="${H}" href="data:image/png;base64,${png(B, H, p).toString("base64")}"/>`; };
  if (X.nurRaum) return { s, tief, rgba: ebene(Infinity) && Uint8Array.from({ length: B * H * 3 }, (_, i) => ton(bild[i])) };
  let aus = ebene(Infinity); const P2 = (k, x, y) => X.pix(X.M.imRaum(k.pos, k.k, s.auge, [x, y], 0).toArray(), B, H);
  const versteckt = (K) => (K.c?.on ?? []).reduce((v, o) => (o.show || o.hide) && f >= w.T.beat(s.id, o.word) ? !!o.hide : v, !!K.c?.hidden);
  for (const { K, h } of s.figuren.filter((x) => !versteckt(x.K)).sort((a, b) => cam.position.distanceTo(new T.Vector3(...b.K.pos)) - cam.position.distanceTo(new T.Vector3(...a.K.pos)))) {
    const wer = K.c?.who ?? K.wer ?? K.name, anzug = K.anzug ?? X.leute[wer];
    const o = P2(K, 300, 500), a = P2(K, 400, 500), b = P2(K, 300, 600), m = [(a[0] - o[0]) / 100, (a[1] - o[1]) / 100, (b[0] - o[0]) / 100, (b[1] - o[1]) / 100]; const z = Math.min(...[K.pos, ...K.fuesse.map((x) => x.bei)].map((p) => -new T.Vector3(p[0], 1, p[2]).applyMatrix4(cam.matrixWorldInverse).z)) - 0.02;
    // greifende Arme liegen wie im Film auf eigenen Karten in der Tiefe ihres Ziels
    const anker = handAnker(X, s, K, h), lagen = Object.keys(anker), T1 = X.Z.lagenVon({ anker, haltung: h }).map((l) => ({ ...l, z: l.anker ? weite(s, l.anker) - l.vor : z })).sort((p, q) => q.z - p.z);
    for (const l of T1) { const c = new SvgFlaeche(); c.ton = tonFuer(X, s, K, h, anzug); X.Z.zeichneFigur(new X.Z.Pen(c), anzug, h, l.lage, { seed: 11, lagen }); aus += `<g transform="matrix(${m.join(" ")} ${o[0] - m[0] * 300 - m[2] * 500} ${o[1] - m[1] * 300 - m[3] * 500})">${c.svg()}</g>` + ebene(l.z); }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${B}" height="${H}" viewBox="0 0 ${B} ${H}">${aus}</svg>`;
};
/** Licht auf der Figur wie im Shader (src/lib/figurlicht.ts), auf jede gezeichnete Farbe gerechnet. Ohne "figuren": "C" bleibt die Zeichnung hell wie auf Papier */
export const lichtAuf = (X, s, K, h, anzug) => (anzug?.stil === "C" && s.w.figurLicht && K.c ? s.w.figurLicht(s.q, K.c, anzug, X.M.imRaum(K.pos, K.k, s.auge, X.M.gelenke(h, 11).kopf)) : undefined);
const tonFuer = (X, s, K, h, anzug) => { const F = lichtAuf(X, s, K, h, anzug); if (!F) return undefined; const da = new Map(); return (c) => { if (da.has(c)) return da.get(c); const m = c.match(/^#([0-9a-f]{6})$/i) ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/^rgb/) ? c.match(/[\d.]+/g).slice(0, 3).map(Number) : c === "#000" ? [0, 0, 0] : c === "#fff" ? [255, 255, 255] : null, r = m ? `rgb(${X.Z.imBild(m.map(lin), F).map(Math.round).join(",")})` : c; da.set(c, r); return r; }; };
/** Bühne mit allem, was die Skizze braucht */
export const buehneFuer = async (datei) => { const X = await buehneVon(path.relative(process.cwd(), path.resolve(datei))); X.Z = await laden(`export { zeichneFigur } from "./src/lib/figur.ts"; export { Pen } from "./src/videos/pigeon/toon.ts"; export { CAST } from "./src/sets/place.ts"; export { eigenesLicht } from "./src/videos/pigeon/cardshade.ts"; export { imBild, hell, linear } from "./src/lib/figurlicht.ts"; export { lidStand } from "./src/lib/figur.ts"; export { lagenVon } from "./src/lib/spiel.ts"; export { IN_DER_HAND } from "./src/sets/auftritt.ts";`); X.satz = X.Z.eigenesLicht({}); X.licht = (id) => X.M.plan.shots[id - 1]?.light; X.leute = { ...X.Z.CAST, ...X.M.plan.people }; return X; };
const [, , datei, ziel, wahl = "0"] = process.argv; if (datei && process.argv[1] === fileURLToPath(import.meta.url)) {
  const X = await buehneFuer(datei);
  const l = []; for (const f of wahl.split(",")) l.push(await skizze(X, +f)); const n = l.length, gr = Math.max(n * 540, 960); mkdirSync(path.dirname(path.resolve(ziel)), { recursive: true });
  writeFileSync(ziel, `<svg xmlns="http://www.w3.org/2000/svg" width="${gr}" height="${gr}" viewBox="0 0 ${gr} ${gr}">${l.map((t, i) => t.replace("<svg ", `<svg x="${i * 540}" `)).join("")}</svg>`); console.log(ziel);
}
