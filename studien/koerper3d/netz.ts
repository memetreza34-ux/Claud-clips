// Netze für die 3D-Probefigur: geschlossene Flächen und Röhren mit weichen Normalen. Reine Rechnung, jedes Bild für sich.
import * as THREE from "three";
export type V = THREE.Vector3;
export const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export type Teil = { pos: number[]; nor: number[]; uv: number[]; ao: number[]; idx: number[] };
export const leer = (): Teil => ({ pos: [], nor: [], uv: [], ao: [], idx: [] });
export type Punkt = { p: V; uv?: [number, number]; ao?: number };

/** Fläche über einem Gitter. u läuft ringsum (erste und letzte Spalte liegen aufeinander), v von Pol zu Pol. Normalen über Naht und Pole gemittelt: keine sichtbare Kante */
export const flaeche = (nu: number, nv: number, f: (u: number, v: number) => Punkt, aus: Teil = leer()): Teil => {
  const P: Punkt[] = [], N: V[] = [], b = nu + 1, at = (i: number, j: number) => j * b + i, e1 = v(), e2 = v(), n = v(), mitte = v();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); P.push(q); N.push(v()); mitte.add(q.p); }
  mitte.divideScalar(P.length);
  const D: number[] = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) D.push(at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
  let aussen = 0;
  for (let k = 0; k < D.length; k += 3) { const [a, c, d] = [D[k], D[k + 1], D[k + 2]]; n.crossVectors(e1.subVectors(P[c].p, P[a].p), e2.subVectors(P[d].p, P[a].p)); aussen += n.dot(e1.subVectors(P[a].p, mitte)); for (const q of [a, c, d]) N[q].add(n); }
  if (aussen < 0) { for (let k = 0; k < D.length; k += 3) [D[k + 1], D[k + 2]] = [D[k + 2], D[k + 1]]; N.forEach((x) => x.negate()); }
  for (let j = 0; j <= nv; j++) { const s = N[at(0, j)].clone().add(N[at(nu, j)]); N[at(0, j)].copy(s); N[at(nu, j)].copy(s); }
  for (const j of [0, nv]) if (P[at(0, j)].p.distanceTo(P[at(nu >> 1, j)].p) < 1e-4) { const s = v(); for (let i = 0; i < nu; i++) s.add(N[at(i, j)]); for (let i = 0; i <= nu; i++) N[at(i, j)].copy(s); }
  const o = aus.pos.length / 3;
  P.forEach((q, i) => { aus.pos.push(q.p.x, q.p.y, q.p.z); const m = N[i].lengthSq() > 1e-24 ? N[i].normalize() : N[i].set(0, 1, 0); aus.nor.push(m.x, m.y, m.z); aus.uv.push(...(q.uv ?? [0, 0])); aus.ao.push(q.ao ?? 1); });
  for (const i of D) aus.idx.push(o + i);
  return aus;
};
export const ellipsoid = (c: V, x: V, y: V, z: V, aus?: Teil, nu = 18, nv = 12) => flaeche(nu, nv, (a, b) => { const l = a * Math.PI * 2, t = b * Math.PI; return { p: c.clone().addScaledVector(x, Math.sin(t) * Math.cos(l)).addScaledVector(z, Math.sin(t) * Math.sin(l)).addScaledVector(y, Math.cos(t)) }; }, aus);

/** Röhre um eine Linie mit runden Enden. Der Querschnitt wandert ohne Verdrehung mit */
export const roehre = (L: V[], r: number | ((t: number) => number), aus?: Teil, nu = 12): Teil => {
  const R = typeof r === "number" ? () => r : r, n = L.length - 1, T = L.map((_, i) => L[Math.min(n, i + 1)].clone().sub(L[Math.max(0, i - 1)]).normalize());
  const q0 = Math.abs(T[0].y) < 0.9 ? v(0, 1, 0) : v(1, 0, 0), A: V[] = [], B: V[] = []; let a = q0.sub(T[0].clone().multiplyScalar(q0.dot(T[0]))).normalize();
  for (const t of T) { a = a.clone().sub(t.clone().multiplyScalar(a.dot(t))).normalize(); A.push(a); B.push(t.clone().cross(a)); }
  const K = 5, reihen: { c: V; r: number; i: number }[] = [];
  for (let k = 0; k <= K; k++) { const w = (k / K) * Math.PI / 2; reihen.push({ c: L[0].clone().addScaledVector(T[0], -R(0) * Math.cos(w)), r: R(0) * Math.sin(w), i: 0 }); }
  for (let i = 1; i < n; i++) reihen.push({ c: L[i], r: R(i / n), i });
  for (let k = K; k >= 0; k--) { const w = (k / K) * Math.PI / 2; reihen.push({ c: L[n].clone().addScaledVector(T[n], R(1) * Math.cos(w)), r: R(1) * Math.sin(w), i: n }); }
  return flaeche(nu, reihen.length - 1, (x, y) => { const q = reihen[Math.round(y * (reihen.length - 1))], w = x * Math.PI * 2; return { p: q.c.clone().addScaledVector(A[q.i], Math.cos(w) * q.r).addScaledVector(B[q.i], Math.sin(w) * q.r) }; }, aus);
};
/** ein einziger Schwung von a nach b, zieht zum Punkt g */
export const schwung = (a: V, g: V, b: V, n = 20): V[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return v().addScaledVector(a, s * s).addScaledVector(g, 2 * s * t).addScaledVector(b, t * t); });
/** zwei Knochen im Raum: Gelenk liegt auf der Seite von `pol`. Zu weite Ziele strecken, das meldet `zug` */
export const gelenk = (a: V, b: V, l1: number, l2: number, pol: V) => {
  const d = b.clone().sub(a), L = Math.max(1e-6, d.length()), k = Math.max(1, L / ((l1 + l2) * 0.999)), A = l1 * k, B = l2 * k, e = d.clone().divideScalar(L), x = (A * A + L * L - B * B) / (2 * L), h = Math.sqrt(Math.max(0, A * A - x * x)), q = pol.clone().sub(e.clone().multiplyScalar(pol.dot(e)));
  return { g: a.clone().addScaledVector(e, x).addScaledVector(q.lengthSq() > 1e-12 ? q.normalize() : q, h), zug: L / (l1 + l2) };
};
export const alsGeometrie = (t: Teil) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(t.pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(t.nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(t.uv, 2)); g.setAttribute("aAo", new THREE.Float32BufferAttribute(t.ao, 1)); g.setIndex(t.idx); return g; };
