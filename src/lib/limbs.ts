// Real 3D arms for flat character cards: an ink-dark noodle from the shoulder to any point in the room, so a hand can
// actually hold, push, drop or wipe a thing that stands in front of the card. Use with FrontOpts.noArms.
import * as THREE from "three";
import { NOINK } from "../videos/pigeon/ink";
import { untone } from "../videos/pigeon/shade";
import type { V3 } from "./room";

/** card units per metre (toon.ts design card, feet at y = 975, centre x = 300) */
export const UPM = 462;
/** hip height, shoulder height, half shoulder width of the "kid" build (the default is the adult) */
export const KID_BODY: [number, number, number] = [0.495, 0.75, 0.13];
/** shoulder of an adult card standing at `at`, turned to the camera; side -1 = screen left, 1 = screen right */
export const shoulder = (at: V3, cam: THREE.Vector3, side: number, scale = 1, tilt = 0, body: [number, number, number] = [0.73, 1.13, 0.15]): V3 => {
  const yaw = Math.atan2(cam.x - at[0], cam.z - at[2]), [hip, sh, half] = body, up = sh - hip, a = (tilt * Math.PI) / 180;
  const lx = side * half, x = lx * Math.cos(a) + up * Math.sin(a), y = hip + up * Math.cos(a) - lx * Math.sin(a);
  return [at[0] + scale * (x * Math.cos(yaw) + 0.012 * Math.sin(yaw)), at[1] + scale * y, at[2] + scale * (-x * Math.sin(yaw) + 0.012 * Math.cos(yaw))];
};

const N = 18, R = 7;
export class Noodle {
  mesh: THREE.Mesh; hand: THREE.Mesh;
  private pos: THREE.BufferAttribute;
  constructor(parent: THREE.Object3D, col = "#3a2836", private w = 0.026, handR = 0.036) {
    const g = new THREE.BufferGeometry(), idx: number[] = [];
    this.pos = new THREE.BufferAttribute(new Float32Array((N + 1) * R * 3), 3);
    g.setAttribute("position", this.pos);
    for (let i = 0; i < N; i++) for (let k = 0; k < R; k++) { const a = i * R + k, b = i * R + ((k + 1) % R), c = a + R, d = b + R; idx.push(a, b, c, b, d, c); }
    g.setIndex(idx);
    const mat = new THREE.MeshBasicMaterial({ color: untone(col), side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(g, mat);
    this.hand = new THREE.Mesh(new THREE.SphereGeometry(handR, 16, 12), new THREE.MeshBasicMaterial({ color: untone("#241726") }));
    for (const m of [this.mesh, this.hand]) { m.frustumCulled = false; m.castShadow = true; m.layers.set(NOINK); m.renderOrder = 2; parent.add(m); }
  }
  show(v: boolean) { this.mesh.visible = this.hand.visible = v; }
  /** bend = offset of the elbow from the middle of the straight line */
  set(a: V3, b: V3, bend: V3 = [0, -0.12, 0]) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), M = A.clone().add(B).multiplyScalar(0.5).add(new THREE.Vector3(...bend).multiplyScalar(2));
    const p = new THREE.Vector3(), t = new THREE.Vector3(), n = new THREE.Vector3(), bn = new THREE.Vector3(), ref = new THREE.Vector3(0.31, 0.2, 0.93);
    for (let i = 0; i <= N; i++) {
      const u = i / N, v = 1 - u;
      p.set(0, 0, 0).addScaledVector(A, v * v).addScaledVector(M, 2 * u * v).addScaledVector(B, u * u);
      t.copy(M).sub(A).multiplyScalar(v).addScaledVector(B.clone().sub(M), u).normalize();
      n.crossVectors(t, ref).normalize(); bn.crossVectors(t, n);
      for (let k = 0; k < R; k++) {
        const an = (k / R) * Math.PI * 2, c = Math.cos(an) * this.w * 0.5, s = Math.sin(an) * this.w * 0.5;
        this.pos.setXYZ(i * R + k, p.x + n.x * c + bn.x * s, p.y + n.y * c + bn.y * s, p.z + n.z * c + bn.z * s);
      }
    }
    this.pos.needsUpdate = true;
    this.hand.position.copy(B);
  }
}
