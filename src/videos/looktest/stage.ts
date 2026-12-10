// Placeholder set: a lit floor and a sky, so every shot renders before its real place exists. Replace shot by shot
// with real sets (start from a fitting set in src/videos/whalefull/, see .agents/skills/clip-pipeline/SETS.md).
import * as THREE from "three";
import { Batch, Kit, lam } from "../pigeon/build";
import { RoomWorld, ShotCam, Stage, camOf, dofOf } from "../../lib/room";
import { PSHOTS } from "./shots";

const CAMS: Record<number, ShotCam> = Object.fromEntries(PSHOTS.map((s) => [s.id, {
  keys: [{ f: s.a, pos: [0, 1.6, 5], look: [0, 1.3, 0], fov: 40 }], creep: 0.001, cInf: [6] }]));
export const stageCam = camOf(CAMS, PSHOTS);
export const stageDof = dofOf(CAMS);

export class StageWorld extends RoomWorld {
  constructor(_kit: Kit) {
    super(stageCam, PSHOTS);
    const b = new Batch();
    const fl = new THREE.PlaneGeometry(40, 40); fl.rotateX(-Math.PI / 2);
    b.add(fl, lam("stageLooktest", () => ({ color: "#e6c189" })));
    b.build(this.root, false);
  }
  protected stage(_id: number, _f: number, _light: number): Stage { return { places: [], fx: [] }; }
}
