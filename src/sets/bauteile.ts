// Kleine Bauhelfer für Orte: Kisten, Rohre zwischen zwei Punkten, strömendes Wasser als Band, Ringe auf dem Wasser, Reiher.
import * as THREE from "three";
import { Batch, V, boxGeo } from "../videos/pigeon/build";
import { NOINK } from "../videos/pigeon/ink";
import { ctex, rng } from "../videos/pigeon/paint";
import { twoTone, untone } from "../videos/pigeon/shade";
import { V3 } from "../lib/room";
import { matt, platte } from "../lib/raumbild";

export const k01 = (x: number) => Math.max(0, Math.min(1, x)), sanft = (x: number) => { const u = k01(x); return u * u * (3 - 2 * u); }, misch = (a: number, b: number, u: number) => a + (b - a) * u;
export const kiste = (b: Batch, a: V3, c: V3, m: THREE.Material) => b.add(boxGeo(V(...a), V(...c), 0, true), m);
/** Rohr oder Balken von a nach c */
export const stab = (b: Batch, a: V3, c: V3, r: number, m: THREE.Material, seiten = 10) => {
  const p = V(...a), q = V(...c), d = q.clone().sub(p), l = d.length();
  b.add(new THREE.CylinderGeometry(r, r, l, seiten), m, new THREE.Matrix4().compose(p.addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)));
};
export const gruppe = (bau: (b: Batch, g: THREE.Group) => void) => { const g = new THREE.Group(), b = new Batch(); bau(b, g); b.build(g); return g; };

/** Strähnen für fallendes und strömendes Wasser, senkrecht kachelbar */
const straehnen = (key: string, grund: string, hell: string, dunkel: string) => ctex("btStr" + key, 256, 512, (g) => {
  const r = rng(77); g.fillStyle = grund; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 46; i++) { const x = r() * 256, y = r() * 512, l = 60 + r() * 190, w = 3 + r() * 9; g.fillStyle = i % 3 ? hell : dunkel; g.globalAlpha = i % 3 ? 0.85 : 0.6; for (const o of [0, -512]) { g.beginPath(); g.ellipse(x, y + o, w / 2, l / 2, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + o + 512, w / 2, l / 2, 0, 0, 7); g.fill(); } } g.globalAlpha = 1;
});
/** Band aus fließendem Wasser: `rand(i, n)` gibt linke und rechte Kante der Reihe i. Jedes Bild neu gesetzt */
export class Strombahn extends THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> {
  constructor(private n: number, key: string, farben: [string, string, string], private kachel: [number, number] = [2, 5]) {
    const g = new THREE.BufferGeometry(), idx: number[] = []; g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((n + 1) * 4), 2));
    for (let i = 0; i < n; i++) idx.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3); g.setIndex(idx);
    const map = straehnen(key, ...farben).clone(); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.needsUpdate = true;
    super(g, new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide })); this.layers.set(NOINK); this.frustumCulled = false;
  }
  setze(rand: (u: number) => [V3, V3], lauf: number) {
    const p = this.geometry.attributes.position as THREE.BufferAttribute, uv = this.geometry.attributes.uv as THREE.BufferAttribute; let s = 0, vor: V3 | null = null;
    for (let i = 0; i <= this.n; i++) { const [a, b] = rand(i / this.n), m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; if (vor) s += Math.hypot(m[0] - vor[0], m[1] - vor[1], m[2] - vor[2]); vor = m; const w = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / this.kachel[0];
      p.setXYZ(2 * i, ...a); p.setXYZ(2 * i + 1, ...b); uv.setXY(2 * i, 0.5 - w / 2, (lauf - s) / this.kachel[1]); uv.setXY(2 * i + 1, 0.5 + w / 2, (lauf - s) / this.kachel[1]); }
    p.needsUpdate = uv.needsUpdate = true;
  }
}
/** Ringe, die auf dem Wasser nach außen laufen */
export class Ringe extends THREE.Group {
  constructor(private zahl = 4) { super(); for (let i = 0; i < zahl; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 72).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: untone("#eefaf8"), transparent: true, depthWrite: false })); m.layers.set(NOINK); this.add(m); } }
  zeige(ort: V3 | null, seit: number, weit = 7) { this.visible = !!ort && seit > 0; if (ort) this.position.set(ort[0], ort[1] + 0.07, ort[2]); this.children.forEach((o, i) => { const u = (seit - i * 0.42) / 2.4; o.visible = u > 0 && u < 1; o.scale.setScalar(0.4 + weit * Math.max(0, u) ** 0.8); ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - k01(u)) ** 1.2; }); }
}
/** Schaumballen am Fuß eines Strahls: brodeln am Ort */
export class Gischt extends THREE.InstancedMesh {
  constructor(private zahl = 40, farbe = "#eefaf8") { super(new THREE.SphereGeometry(1, 12, 9), new THREE.MeshBasicMaterial({ color: untone(farbe) }), zahl); this.layers.set(NOINK); this.frustumCulled = false; for (let i = 0; i < zahl; i++) this.setColorAt(i, new THREE.Color(...([[0.4, 0.74, 0.84], [0.95, 0.98, 0.98], [0.72, 0.9, 0.94]] as V3[])[i % 3])); }
  zeige(ort: V3, weit: [number, number], groesse: number, t: number, an = 1) { const M = new THREE.Matrix4(); this.visible = an > 0.01; for (let i = 0; i < this.zahl; i++) { const h = (k: number) => { const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return s - Math.floor(s); }, u = (t * (0.9 + h(1) * 0.7) + h(2)) % 1, w = h(3) * 6.283, r = Math.sqrt(h(4)) * (0.5 + 0.6 * u), s = groesse * an * (0.4 + 0.8 * h(5)) * Math.sin(Math.PI * Math.min(1, u * 1.15)); this.setMatrixAt(i, M.makeScale(s, s * 0.8, s).setPosition(ort[0] + Math.cos(w) * r * weit[0], ort[1] + groesse * 1.4 * Math.sin(Math.PI * u) * h(6), ort[2] + Math.sin(w) * r * weit[1])); } this.instanceMatrix.needsUpdate = true; }
}

/** Reiher, stiller Zeuge: 1,55 m hoch, schaut nach +x. `kopf`: Drehung um hoch (0 = +x), nach unten; `flug` 0 = steht, 1 = fliegt; `schlag` = Flügelphase */
export class Reiher extends THREE.Group {
  private hals = new THREE.Group(); private kopf = new THREE.Group(); private fluegel: THREE.Group[] = []; private beine: THREE.Object3D; private lid: THREE.Object3D[] = [];
  constructor() {
    super(); const grau = matt("#9fb2c8"), hell = matt("#f2f0ea"), dunkel = matt("#39405e"), schnabel = matt("#f0a53a"), bein = matt("#c98a3c");
    const teil = (g: THREE.Object3D, bau: (b: Batch) => void) => { const b = new Batch(); bau(b); b.build(g); return g; };
    this.beine = teil(new THREE.Group(), (b) => { for (const s of [-1, 1]) { stab(b, [0.02, 0, s * 0.07], [-0.03, 0.36, s * 0.07], 0.02, bein); stab(b, [-0.03, 0.36, s * 0.07], [0.03, 0.72, s * 0.06], 0.024, bein); b.add(new THREE.SphereGeometry(0.034, 10, 8).translate(-0.03, 0.36, s * 0.07), bein); for (const w of [-0.5, 0, 0.5]) stab(b, [0.02, 0.012, s * 0.07], [0.02 + 0.15 * Math.cos(w), 0.012, s * 0.07 + 0.15 * Math.sin(w)], 0.013, bein); } }); this.add(this.beine);
    teil(this, (b) => { b.add(new THREE.SphereGeometry(1, 26, 18).scale(0.33, 0.17, 0.16).rotateZ(0.3).translate(-0.04, 0.84, 0), grau); b.add(new THREE.ConeGeometry(0.1, 0.32, 14).scale(1, 1, 0.7).rotateZ(1.85).translate(-0.4, 0.73, 0), dunkel); b.add(new THREE.SphereGeometry(1, 18, 12).scale(0.12, 0.14, 0.12).translate(0.2, 0.9, 0), hell); });
    this.hals.position.set(0.23, 0.92, 0); this.add(this.hals);
    teil(this.hals, (b) => b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.05, -0.05, 0), V(0.09, 0.1, 0), V(0.05, 0.25, 0), V(-0.03, 0.38, 0), V(0.01, 0.51, 0)]), 26, 0.052, 12), hell));
    this.kopf.position.set(0.02, 0.55, 0); this.hals.add(this.kopf);
    teil(this.kopf, (b) => { b.add(new THREE.SphereGeometry(1, 22, 16).scale(0.125, 0.1, 0.1), hell); b.add(new THREE.ConeGeometry(0.042, 0.34, 12).rotateZ(-Math.PI / 2).translate(0.27, -0.015, 0), schnabel); b.add(new THREE.ConeGeometry(0.035, 0.3, 8).scale(1, 1, 0.6).rotateZ(1.75).translate(-0.2, 0.05, 0), dunkel); b.add(new THREE.SphereGeometry(1, 16, 10).scale(0.115, 0.045, 0.1).translate(-0.015, 0.075, 0), dunkel); });
    for (const s of [-1, 1]) { const auge = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), new THREE.MeshBasicMaterial({ color: untone("#ffffff") })), p = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), new THREE.MeshBasicMaterial({ color: untone("#1b1626") })); auge.position.set(0.055, 0.03, s * 0.075); p.position.set(0.078, 0.03, s * 0.103); this.kopf.add(auge, p); const l = new THREE.Mesh(new THREE.SphereGeometry(0.044, 16, 12), twoTone(new THREE.MeshLambertMaterial({ color: "#d9d4cc" }))); l.position.copy(auge.position); l.layers.set(NOINK); this.lid.push(l); this.kopf.add(l); auge.layers.set(NOINK); p.layers.set(NOINK); }
    for (const s of [-1, 1]) { const f = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(0.2, 0); sh.bezierCurveTo(0.24, 0.45, 0.12, 0.85, -0.16, 1.05); sh.bezierCurveTo(-0.24, 0.8, -0.34, 0.4, -0.3, 0); teil(f, (b) => { b.add(platte(sh, 0.02).rotateX((s * Math.PI) / 2), grau); }); f.position.set(0, 0.94, s * 0.1); this.fluegel.push(f); this.add(f); }
  }
  zeige(o: { kopf?: number; tief?: number; flug?: number; schlag?: number; zu?: boolean }) {
    const flug = o.flug ?? 0, tief = o.tief ?? 0; this.hals.rotation.z = -0.5 * tief - 0.75 * flug; this.kopf.rotation.set(0, o.kopf ?? 0, 0); this.kopf.rotation.order = "YZX"; this.kopf.rotation.z = -0.95 * tief + 0.65 * flug;
    this.fluegel.forEach((f, i) => { const s = i ? 1 : -1; f.visible = flug > 0.02; f.scale.setScalar(Math.max(0.05, flug)); f.rotation.x = s * -(0.25 + 0.75 * Math.sin(o.schlag ?? 0)); }); this.beine.rotation.z = -1.15 * flug; this.beine.position.set(-0.55 * flug, 0.62 * flug, 0); for (const l of this.lid) l.visible = !!o.zu;
  }
}
/** Dieselbe Fläche noch einmal, unsichtbar: Sie verdeckt im Tuschepass, was unter Wasser liegt. Sonst zeichnet er versunkene Dinge durch */
export const deckel = (fl: THREE.Mesh) => { const m = new THREE.Mesh(fl.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = -2; return m; };
/** Schild auf zwei Pfosten, Schrift gemalt */
export const schild = (b: Batch, key: string, text: string[], x: number, y: number, z: number, br: number, h: number, farbe = "#2f6fa8", dreh = 0) => {
  const T = ctex("btSchild" + key, 1024, Math.round((1024 * h) / br), (g) => { const H = g.canvas.height; g.fillStyle = farbe; g.fillRect(0, 0, 1024, H); g.strokeStyle = "#fff6df"; g.lineWidth = 22; g.strokeRect(34, 34, 956, H - 68); g.fillStyle = "#fff6df"; g.textAlign = "center"; g.textBaseline = "middle"; const s = Math.min((H - 130) / text.length, 230); g.font = `900 ${s * 0.86}px "Arial Rounded MT Bold", Arial, sans-serif`; text.forEach((t, i) => g.fillText(t, 512, H / 2 + (i - (text.length - 1) / 2) * s, 880)); });
  const M = new THREE.Matrix4().makeRotationY(dreh).setPosition(x, y, z), pf = matt("#8a5b3c"); for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.06, 0.07, 2.6, 10).translate(s * br * 0.36, -0.7, -0.06), pf, M);
  b.add(new THREE.BoxGeometry(br, h, 0.08), matt(farbe), M); b.add(new THREE.PlaneGeometry(br - 0.02, h - 0.02).translate(0, 0, 0.045), new THREE.MeshLambertMaterial({ map: T }) && twoTone(new THREE.MeshLambertMaterial({ map: T })), M);
};
