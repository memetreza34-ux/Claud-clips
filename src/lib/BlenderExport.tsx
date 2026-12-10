// Blender pipeline, step 1 (scripts/blender/README.md): runs a clip's sets headless (no WebGL) for the shots asked for
// and prints, through console.log, what Blender needs to render them: per frame the camera (world matrix, fov, focus),
// every character card and effect card (world matrix, drawing key, kind), and once per drawing its PNG (data URL, in
// chunks). scripts/blender/export.mjs renders frame 0 of this composition and collects the lines.
// Matrices are three.js world matrices (column-major, y up); Blender converts them (scripts/blender/render.py).
import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender } from "remotion";
import type { Kit } from "../videos/pigeon/build";
import type { OwnSet } from "./CodeShort";
import type { ShotRow } from "./room";

type Mesh = THREE.Mesh & { visible: boolean };
type Slot = { mesh: Mesh; r: { key: string; tex?: THREE.CanvasTexture } | null };
type WorldLike = { update: (id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => THREE.Vector3 };

const CHUNK = 180000;
const SKIP = /\|dust$|\|blob\||\|pool\|/; // dust motes, contact blobs and floor glows: Blender makes its own

export type BlenderExportProps = { shots: ShotRow[]; sets: Record<number, OwnSet>; places: string[]; only: number[] };

export const BlenderExport: React.FC<BlenderExportProps> = ({ shots, sets, places, only }) => {
  const [h] = useState(() => delayRender("blender export"));
  useEffect(() => {
    const seen = new Set<string>();
    const worlds = new Map<string, WorldLike>();
    const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.12, 1500), scene = new THREE.Scene();
    const out = (o: unknown) => console.log("BLX " + JSON.stringify(o));
    const png = (key: string, tex?: THREE.CanvasTexture) => {
      if (seen.has(key) || !tex) return;
      seen.add(key);
      const url = (tex.image as HTMLCanvasElement).toDataURL("image/png");
      const n = Math.ceil(url.length / CHUNK);
      for (let i = 0; i < n; i++) out({ t: "png", key, i, n, d: url.slice(i * CHUNK, (i + 1) * CHUNK) });
    };
    const m16 = (o: THREE.Object3D) => { o.updateMatrixWorld(true); return o.matrixWorld.elements.map((v) => Math.round(v * 1e5) / 1e5); };
    for (const id of only) {
      const sh = shots[id - 1], set = sets[id];
      let w = worlds.get(set.key);
      if (!w) { w = set.make({} as Kit); worlds.set(set.key, w); }
      out({ t: "shot", id, a: sh.a, b: sh.b, light: sh.light, place: places[id - 1] });
      for (let f = sh.a; f < sh.b; f++) {
        const focus = w.update(id, f, cam, scene);
        const d = set.dof(id, f), fp = d.focus ? d.focus(f) : [focus.x, focus.y, focus.z];
        const any = w as unknown as { actors: Slot[]; fxs: Slot[] };
        const cards = [];
        for (const s of any.actors) if (s.mesh.visible && s.r) { png(s.r.key, s.r.tex); cards.push({ k: s.r.key, m: m16(s.mesh), body: 1 }); }
        for (const s of any.fxs) if (s.mesh.visible && s.r && !SKIP.test(s.r.key)) {
          png(s.r.key, s.r.tex);
          const soft = s.mesh.material !== (s as unknown as { mat: THREE.Material }).mat;
          cards.push({ k: s.r.key, m: m16(s.mesh), body: 0, soft: soft ? 1 : 0 });
        }
        out({ t: "frame", id, f, cam: m16(cam), fov: cam.fov, focus: fp, cards });
      }
    }
    out({ t: "done" });
    continueRender(h);
  }, [h, shots, sets, places, only]);
  return null;
};
