// Place 10, the end: "Also schmier die Butter morgen einfach unten drauf": you hold up a dry slice, butter its
// underside in big strokes, slap it butter-down onto the plate on "unten" and lift it on "drauf": the plate comes up
// with it, stuck. The cat looks straight into the lens. Ends on that picture.
import * as THREE from "three";
import { lam } from "../pigeon/build";
import { Stage, V3, clamp01, contact, ease, lerp3 } from "../../lib/room";
import { flight } from "../../lib/flight";
import { drawCat } from "../whalefull/kitchen";
import { makeToast } from "../toastprobe/toast";
import { A, END, PSHOTS, at } from "./shots";
import { KitchenRoom, TOP, YOU, you } from "./kitchen";
import { Puppet, S, hit, path } from "./puppet";

const K = { also: at("Also"), schmier: at("schmier"), butter: at("Butter", 4), morgen: at("morgen"), einfach: at("einfach", 2), unten: at("unten"), drauf: at("drauf") };
const ME: V3 = [-0.08, -0.2, -1.2], PL: V3 = [0.14, TOP, -0.62], HOLD: V3 = [0.1, 1.02, -0.86], SLAP = K.unten + 1, LIFT = K.drauf;
const toastAt = (f: number): { p: V3; rx: number } => {
  if (f < K.einfach + 2) return { p: [HOLD[0], HOLD[1] + 0.01 * Math.sin(f / 4), HOLD[2]], rx: -Math.PI / 2 + 0.08 * Math.sin(f / 9) };
  if (f < SLAP) { const u = clamp01((f - K.einfach - 2) / (SLAP - K.einfach - 2)) ** 2; return { p: lerp3(HOLD, [PL[0], PL[1] + 0.045, PL[2]], u), rx: -Math.PI / 2 - (Math.PI / 2) * u }; }
  const l = S(LIFT, LIFT + 12, f); return { p: [PL[0] - 0.02 * l, PL[1] + 0.045 + 0.24 * l + 0.02 * Math.abs(hit(f, SLAP, 3, 1.4)), PL[2] + 0.08 * l], rx: -Math.PI + 0.25 * l };
};
export const endFlight = flight([
  { f: A.end - 12, dur: 0, pos: [0.3, 1.22, 0.45], look: [0.0, 1.02, -0.95], toPos: [0.24, 1.2, 0.3], fov: 42, blur: 3 },
  { f: K.schmier - 4, dur: 12, pos: [0.36, 1.06, -0.2], look: [HOLD[0], HOLD[1], HOLD[2]], toPos: [0.32, 1.04, -0.28], fov: 40, blur: 5 },
  { f: K.einfach - 2, dur: 10, pos: [0.7, 0.98, 0.1], look: [PL[0], PL[1] + 0.05, PL[2]], toPos: [0.66, 0.96, 0.02], fov: 42, blur: 4 },
  { f: LIFT - 2, dur: 12, pos: [0.22, 1.24, 0.72], look: [0.06, 1.08, -0.95], toPos: [0.2, 1.24, 0.6], fov: 46, blur: 3 },
], END + 12, [{ f: SLAP, k: 0.7 }]);

export class EndWorld extends KitchenRoom {
  private me: Puppet; private dry = makeToast(0.21, false); private coat: THREE.Mesh;
  constructor() {
    super((_id, f) => endFlight.cam(f), PSHOTS, [10]);
    this.me = new Puppet(this.root, "you", YOU, 5, 1, "#6e2c22", you); this.root.add(this.dry);
    this.coat = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.02, 0.82), lam("enButter", () => ({ color: "#ffd84a" }))); this.coat.position.y = -0.1; this.dry.add(this.coat);
  }
  protected tick(_id: number, f: number) {
    const t = toastAt(f); this.toast.visible = false; this.dry.position.set(...t.p); this.dry.rotation.set(t.rx, 0.1, 0); this.dry.scale.setScalar(0.21);
    const spread = S(K.schmier, K.morgen + 6, f); this.coat.scale.set(Math.max(0.05, spread), 1, Math.max(0.05, 0.3 + 0.7 * spread)); this.coat.visible = f > K.schmier - 2;
    const l = S(LIFT, LIFT + 12, f); this.plate.position.set(PL[0] - 0.02 * l, PL[1] + 0.24 * l, PL[2] + 0.08 * l); this.plate.rotation.set(0.25 * l + 0.04 * hit(f, SLAP, 4, 1.2), 0, 0.12 * Math.sin(f / 3) * l);
    const kp = this.knifeAt(f); this.knife.position.set(...kp); if (f > K.schmier - 6 && f < K.einfach) this.knife.rotation.set(Math.PI / 2, Math.PI / 2 + 0.3 * Math.sin(f / 3), 0, "YXZ"); else this.knife.rotation.set(0, -0.9, 0, "YXZ");
    this.mug.position.set(-0.3, TOP, -0.6); this.juice.position.y = -5; this.pop.position.y = -5; this.pop2.position.y = -5; this.rag.visible = false; this.smear.mesh.visible = false;
    this.splash.set(-1, [0, -9, 0]); this.cr1.set(f - SLAP, [PL[0], TOP + 0.06, PL[2]], TOP, 1); this.cr2.set(-1, [0, -9, 0], 0);
    this.lamp.rotation.z = 0.03 * Math.sin(f / 19); this.motto.rotation.z = 0; this.hand.rotation.z = -Math.floor(f / 15) * 0.21; this.curt.forEach((g, i) => { g.rotation.x = 0.04 * Math.sin(f / 14 + i); });
  }
  private knifeAt(f: number): V3 {
    if (f < K.schmier - 6) return [0.3, TOP + 0.005, -0.5];
    if (f < K.einfach) { const s = Math.sin((f - K.schmier) / 3); return [HOLD[0] + 0.08 * s, HOLD[1] + 0.04 * Math.cos((f - K.schmier) / 6), HOLD[2] + 0.05]; }
    return path([[K.einfach, [HOLD[0] + 0.2, 1.0, -0.8]], [K.einfach + 8, [0.34, TOP + 0.005, -0.5]]], f);
  }
  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] }, c = endFlight.cam(f).pos, tp = this.dry.position, kp = this.knife.position, lifted = f >= LIFT;
    const ex = f < K.schmier ? "stern" : f < K.einfach ? "lick" : f < LIFT ? "grin" : "laugh";
    const hl: V3 = [tp.x - 0.1, tp.y + (f < K.einfach + 2 ? 0 : 0.03), tp.z + 0.02], hr: V3 = f < K.einfach + 8 ? [kp.x + 0.05, kp.y + 0.02, kp.z] : lifted ? [tp.x + 0.1, tp.y + 0.03, tp.z + 0.02] : [0.3, TOP + 0.05, -0.62];
    this.me.put(out, c, f, light, [ME[0], ME[1] + 0.02 * Math.abs(hit(f, SLAP, 4, 1.3)), ME[2]], { expr: ex, tilt: lifted ? 6 * Math.sin(f / 4) : f < K.schmier ? 0 : -3, look: f < K.schmier || lifted ? 0 : 0.6, facing: 0, noShadow: true }, hl, hr);
    const cs = lifted ? 0 : f > SLAP - 2 ? 2 : 0;
    out.places.push({ key: "cat" + cs, x: 0.72, y: 0.92 + 0.06 * Math.max(0, Math.sin((f - SLAP) / 4)) * (f > SLAP && f < SLAP + 12 ? 1 : 0), z: -2.56, scale: 0.5, draw: drawCat(cs, light) });
    contact(out, PL[0], TOP - 0.003, PL[2], 0.36 * (1 - 0.6 * clamp01((f - LIFT) / 12)));
    return out;
  }
}
