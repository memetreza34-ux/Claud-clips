// Library place "bruecke": a modern steel footbridge over a wide city river, stone embankments with lamps, a row of
// town houses with trees on both banks and a domed cathedral behind. From the Millennium short (2026-12), story props
// (signs, feet, hand, damper) removed. Has a crowd area on the deck. No boards.
import * as THREE from "three";
import { Batch, boxGeo, lam, V } from "../videos/pigeon/build";
import { NOINK } from "../videos/pigeon/ink";
import { ctex, rep } from "../videos/pigeon/paint";
import { V3 } from "../lib/room";
import { PlaceDef, PlaceWorld } from "./place";

const DECK = 2.45;
const RAIL = 1.68;
const ROW = 4;
const HALF_LENGTH = 24;
const WET = -0.5;
/** marks near the rail that dressing must leave free (x, z) */
const FREE: [number, number][] = [[1.45, -1.3]];

const brushedTex = () => ctex("milen-deck-plate", 256, 256, (g, r) => {
  const tone = g.createLinearGradient(0, 0, 256, 256);
  tone.addColorStop(0, "#c8a77e");
  tone.addColorStop(0.65, "#b8956c");
  tone.addColorStop(1, "#a8855f");
  g.fillStyle = tone;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 430; i++) {
    g.fillStyle = i % 2 ? "rgba(246,236,202,0.18)" : "rgba(65,49,82,0.15)";
    g.fillRect(r() * 256, r() * 256, 2 + r() * 34, 1);
  }
  g.strokeStyle = "rgba(69,60,85,0.21)";
  g.lineWidth = 2;
  for (let x = 26; x < 256; x += 38) {
    for (let y = 16; y < 256; y += 24) {
      g.beginPath();
      g.moveTo(x + ((y - 16) % 48 ? 14 : 0), y);
      g.lineTo(x + ((y - 16) % 48 ? 23 : 9), y - 5);
      g.stroke();
    }
  }
});

const masonryTex = () => ctex("milen-masonry", 384, 256, (g, r) => {
  g.fillStyle = "#877b83";
  g.fillRect(0, 0, 384, 256);
  for (let row = 0; row < 8; row++) {
    for (let x = row % 2 ? -32 : 0; x < 384; x += 64) {
      g.fillStyle = ["#c2af9e", "#d0bfa8", "#ae9e96", "#b9a69d", "#d8c6b3"][Math.floor(r() * 5)];
      g.fillRect(x + 1, row * 32 + 1, 62, 30);
      g.fillStyle = "rgba(253,230,207,0.26)";
      g.fillRect(x + 1, row * 32 + 1, 62, 3);
      for (let i = 0; i < 20; i++) {
        g.fillStyle = "rgba(79,67,81,0.10)";
        g.fillRect(x + 3 + r() * 57, row * 32 + 4 + r() * 25, 2 + r() * 6, 1);
      }
    }
  }
});

const waterTex = () => ctex("milen-thames-current", 512, 512, (g, r) => {
  g.fillStyle = "#408f9b";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const x = r() * 512, y = r() * 512, w = 3 + r() * 130;
    g.strokeStyle = ["rgba(193,233,208,0.4)", "rgba(155,205,202,0.4)", "rgba(81,127,164,0.5)", "rgba(29,91,125,0.5)"][i % 4];
    g.lineWidth = 1 + r() * 3;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + w * 0.66, y - 4, x + w, y + 1);
    g.stroke();
  }
});

type BuildBox = (min: V3, max: V3, material: THREE.Material, tile?: number) => void;
const boxes = (batch: Batch): BuildBox => (min, max, material, tile = 0) => {
  batch.add(boxGeo(V(...min), V(...max), tile, true), material);
};
const beam = (batch: Batch, a: V3, b: V3, radius: number, material: THREE.Material, sides = 8, end = radius) => {
  const start = V(...a), delta = V(...b).sub(start), length = delta.length();
  const geometry = new THREE.CylinderGeometry(end, radius, length, sides);
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), delta.normalize()));
  geometry.translate(...start.addScaledVector(delta, length / 2).toArray());
  batch.add(geometry, material);
};

const color = (key: string, value: string) => lam("milen-" + key, () => ({ color: value }));


const buildCity = (root: THREE.Object3D, mat: Record<string, THREE.Material>) => {
  const town = new Batch(), box = boxes(town);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 17; i++) {
      const x = (i - 8) * 4.3 + (side > 0 ? 2 : 0), z = side * (35 + (i % 3) * 1.5);
      if (side < 0 && Math.abs(x) < 7.0) continue;
      const h = 2.65 + ((i * 13 + 5) % 7) * 0.57;
      const facade = [mat.ivory, mat.ivoryShade, mat.stone, mat.paving][i % 4];
      box([x - 1.95, 0.82, z - 1.62], [x + 1.95, 0.82 + h, z + 1.62], facade, 0.55);
      box([x - 2.1, 0.81 + h, z - 1.76], [x + 2.1, 1.07 + h, z + 1.76], mat.steel);
      box([x - 1.46, 1.07 + h, z - 1.35], [x + 1.38, 1.47 + h, z + 1.35], mat.gunmetal);
      const facing = -side, front = z + facing * 1.62;
      for (let row = 0; row < Math.floor(h / 0.90); row++) {
        for (let col = -1; col <= 1; col++) {
          const bx = x + col * 1.14, py = 1.21 + row * 0.91, d = facing * 0.04;
          box([bx - 0.37, py, Math.min(front, front + d)], [bx + 0.37, py + 0.56, Math.max(front, front + d)], mat.ivoryShade);
          box([bx - 0.29, py + 0.06, front + d - 0.012], [bx + 0.29, py + 0.49, front + d + 0.012],
            (i + row + col) % 4 === 0 ? mat.warm : mat.glass);
          box([bx - 0.028, py + 0.05, front + 1.3 * d - 0.013], [bx + 0.028, py + 0.51, front + 1.3 * d + 0.013], mat.ivory);
        }
      }
      if (i % 2 === 0) {
        const tx = x + 0.7, tz = side * 32.7;
        beam(town, [tx, 0.8, tz], [tx, 2.37, tz], 0.11, mat.embank, 7, 0.074);
        const crown = new THREE.IcosahedronGeometry(0.85, 1);
        crown.scale(1.0, 1.14, 0.88);
        crown.translate(tx, 2.83, tz);
        town.add(crown, i % 4 ? mat.green : mat.depthGreen);
      }
    }
  }

  const domeCenter = -39.5;
  box([-5.75, 0.86, -44.0], [5.75, 3.81, -35.95], mat.ivory);
  box([-5.94, 3.78, -44.18], [5.94, 4.01, -35.74], mat.ivoryShade);
  box([-4.50, 3.97, -43.16], [4.50, 6.20, -36.30], mat.ivory);
  box([-4.70, 5.99, -43.34], [4.70, 6.27, -36.08], mat.ivoryShade);
  box([-3.22, 0.87, -36.24], [3.22, 1.1, -35.36], mat.ivoryShade);
  for (const x of [-4.7, -2.72, -1.70, -0.64, 0.64, 1.70, 2.72, 4.7]) {
    beam(town, [x, 1.03, -35.84], [x, 3.77, -35.84], 0.19, mat.ivory, 10, 0.16);
    box([x - 0.29, 0.96, -36.17], [x + 0.29, 1.17, -35.51], mat.ivory);
    box([x - 0.28, 3.63, -36.12], [x + 0.28, 3.81, -35.51], mat.ivory);
  }
  for (const x of [-4.55, 4.55]) {
    box([x - 0.75, 4.03, -38.89], [x + 0.75, 7.70, -36.31], mat.ivoryShade);
    box([x - 0.88, 7.44, -39.02], [x + 0.88, 7.73, -36.18], mat.ivory);
    const crown = new THREE.SphereGeometry(0.69, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    crown.scale(1, 0.93, 1);
    crown.translate(x, 7.73, -37.56);
    town.add(crown, mat.copper);
  }
  beam(town, [0, 6.03, domeCenter], [0, 7.38, domeCenter], 2.53, mat.ivory, 24);
  beam(town, [0, 7.24, domeCenter], [0, 7.56, domeCenter], 2.68, mat.ivoryShade, 24);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    const x = Math.cos(a) * 2.43, z = domeCenter + Math.sin(a) * 2.43;
    beam(town, [x, 6.08, z], [x, 7.33, z], 0.115, mat.ivoryShade);
  }
  const dome = new THREE.SphereGeometry(2.48, 32, 15, 0, Math.PI * 2, 0, Math.PI / 2);
  dome.scale(1, 0.9, 1);
  dome.translate(0, 7.54, domeCenter);
  town.add(dome, mat.copper);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const path = new THREE.CatmullRomCurve3(Array.from({ length: 10 }, (_, j) => {
      const v = 0.10 + j / 9 * 1.435;
      return V(Math.cos(a) * Math.sin(v) * 2.497, 7.54 + Math.cos(v) * 2.247, domeCenter + Math.sin(a) * Math.sin(v) * 2.497);
    }));
    town.add(new THREE.TubeGeometry(path, 13, 0.025, 5, false), mat.copperLight);
  }
  beam(town, [0, 9.62, domeCenter], [0, 10.37, domeCenter], 0.30, mat.ivoryShade, 10, 0.23);
  beam(town, [0, 10.33, domeCenter], [0, 10.75, domeCenter], 0.39, mat.copper, 12, 0.06);
  beam(town, [0, 10.72, domeCenter], [0, 11.18, domeCenter], 0.032, mat.brass, 7);
  beam(town, [-0.16, 11.03, domeCenter], [0.16, 11.03, domeCenter], 0.023, mat.brass, 7);
  town.build(root, false);
};
const build = (w: PlaceWorld) => {
  const root = w.root;
  w.sky({ fogNear: 19, fogFar: 115 });
    const mat = {
      panels: lam("milen-deck", () => ({ map: brushedTex() })),
      trim: color("deck-trim", "#5a637b"),
      chamfer: color("deck-highlight", "#abb9c5"),
      steel: color("steel", "#5a6883"),
      polished: color("steel-light", "#c5d0d5"),
      gunmetal: color("gunmetal", "#4b4561"),
      silver: color("silver", "#e7d8c9"),
      stone: lam("milen-stone-map", () => ({ map: masonryTex() })),
      paving: color("paving", "#a9a09b"),
      embank: color("embank", "#9d8b8b"),
      green: color("green", "#608d71"),
      depthGreen: color("deep-green", "#467773"),
      copper: color("copper", "#5b9191"),
      copperLight: color("copperLight", "#79a19a"),
      ivory: color("limestone", "#e1c5a9"),
      ivoryShade: color("limestoneShade", "#bfa59a"),
      dark: color("night-window", "#4c5572"),
      glass: color("glass", "#6d8999"),
      warm: color("warm-window", "#d8bb80"),
      brass: color("brass", "#d39e56"),
      red: color("enamel-red", "#c8443e"),
      flagB: color("flag-blue", "#2f5fa8"),
      planter: color("planter", "#8a5a3a"),
      flowerA: color("flower-a", "#e8c040"),
      flowerB: color("flower-b", "#d8506a"),
      bench: color("bench", "#a8703e"),
      boot: color("shoe-dark", "#35334b"),
      sole: color("shoe-sole", "#e8d6b7"),
    };
    const riverMap = rep(waterTex(), 10, 7);
    const river = new THREE.Mesh(new THREE.PlaneGeometry(182, 91), lam("milen-water", () => ({ map: riverMap })));
    river.position.set(0, WET, 0);
    river.rotation.x = -Math.PI / 2;
    river.receiveShadow = true;
    river.layers.set(NOINK);
    w.parts.riverMap = Object.assign(new THREE.Object3D(), { userData: { map: riverMap } });
    root.add(river);

    const ground = new Batch(), groundBox = boxes(ground);
    for (const shore of [-1, 1]) {
      const z = shore * 29.0, z0 = z - (shore < 0 ? 31 : 0.4), z1 = z + (shore < 0 ? 0.4 : 28);
      groundBox([-75, -1.2, z0], [75, 0.72, z1], mat.stone, 0.38);
      groundBox([-75, 0.71, z0], [75, 0.88, z1], mat.paving);
      groundBox([-3.1, 0.82, z - 1.4], [3.1, DECK, z + 1.4], mat.stone, 0.4);
      groundBox([-3.18, DECK - 0.13, z - 1.46], [3.18, DECK, z + 1.46], mat.ivoryShade);
      const bankZ = z - 1.0 * shore;
      for (const x of [-23, -18, -13, -8, 8, 13, 18, 23]) {
        groundBox([x - 0.24, 0.6, bankZ - 0.18], [x + 0.24, 1.21, bankZ + 0.18], mat.ivoryShade);
        groundBox([x - 0.31, 1.18, bankZ - 0.24], [x + 0.31, 1.29, bankZ + 0.24], mat.ivory);
        beam(ground, [x, 1.28, bankZ], [x, 2.82, bankZ], 0.085, mat.gunmetal, 8, 0.045);
        groundBox([x - 0.12, 2.70, bankZ - 0.11], [x + 0.12, 2.93, bankZ + 0.11], mat.warm);
        groundBox([x - 0.145, 2.91, bankZ - 0.14], [x + 0.145, 2.99, bankZ + 0.14], mat.gunmetal);
      }
    }
    for (const z of [-8.7, 9.2]) {
      beam(ground, [0, -1.1, z], [0, 1.04, z], 0.78, mat.ivoryShade, 12, 0.57);
      beam(ground, [0, 0.98, z], [-1.28, 2.0, z + 0.25], 0.21, mat.steel, 9, 0.12);
      beam(ground, [0, 0.98, z], [1.28, 2.0, z + 0.25], 0.21, mat.steel, 9, 0.12);
      beam(ground, [0, 0.98, z], [-1.28, 2.0, z - 0.71], 0.18, mat.steel, 9, 0.12);
      beam(ground, [0, 0.98, z], [1.28, 2.0, z - 0.71], 0.18, mat.steel, 9, 0.12);
      groundBox([-0.90, 0.78, z - 0.65], [0.90, 1.03, z + 0.68], mat.paving);
      for (const x of [-2.25, 2.25]) {
        beam(ground, [x, 0.08, z], [x, 3.48, z], 0.12, mat.steel, 8, 0.09);
        beam(ground, [x, 3.34, z], [0, 1.16, z], 0.10, mat.polished, 8, 0.15);
      }
    }
    for (const s of [-1, 1]) {
      for (const offset of [-0.15, -0.06, 0.06, 0.15]) {
        const path = new THREE.CatmullRomCurve3([-29, -20, -8.7, 0, 9.2, 20, 29].map((z, i) =>
          V(s * (2.24 + offset), [2.87, 2.68, 3.43, 2.29, 3.43, 2.68, 2.87][i] + offset * 0.5, z)));
        ground.add(new THREE.TubeGeometry(path, 42, 0.038, 6, false), mat.steel);
      }
    }
    ground.build(root);

    buildCity(root, mat);
  const deckAll = new THREE.Group();
  root.add(deckAll);
  w.parts.deck = deckAll;
    for (let i = 0; i < HALF_LENGTH * 2 / ROW; i++) {
      const z = -HALF_LENGTH + ROW * (i + 0.5);
      const segment = new THREE.Group();
      const p = new Batch(), box = boxes(p), a = -ROW / 2, b = ROW / 2;
      box([-1.72, DECK - 0.36, a - 0.03], [1.72, DECK - 0.07, b + 0.03], mat.trim);
      box([-1.59, DECK - 0.07, a - 0.03], [1.59, DECK, b + 0.03], mat.panels);
      box([-1.4, DECK - 0.43, a - 0.02], [1.4, DECK - 0.34, b + 0.02], mat.steel);
      for (const s of [-1, 1]) {
        const x = s * RAIL;
        box([x - 0.10, DECK - 0.10, a - 0.04], [x + 0.10, DECK + 0.045, b + 0.04], mat.chamfer);
        beam(p, [x, DECK + 1.05, a - 0.07], [x, DECK + 1.05, b + 0.07], 0.047, mat.polished, 8);
        for (const y of [0.18, 0.35, 0.52, 0.69, 0.86]) {
          beam(p, [x, DECK + y, a - 0.045], [x, DECK + y, b + 0.045], 0.011, mat.steel, 6);
        }
        for (let j = 0; j < 4; j++) {
          const u = a + j + 0.5;
          beam(p, [x - s * 0.035, DECK + 0.03, u], [x, DECK + 1.05, u], 0.026, mat.steel, 6, 0.020);
          box([x - 0.071, DECK + 0.021, u - 0.088], [x + 0.071, DECK + 0.058, u + 0.088], mat.gunmetal);
          box([x - 0.045, DECK - 0.24, u - 0.16], [x + 0.045, DECK - 0.11, u + 0.16], mat.brass);
        }
      }
      for (let j = 0; j < 4; j++) {
        const u = a + j;
        box([-1.58, DECK + 0.001, u], [1.58, DECK + 0.008, u + 0.026], mat.trim);
        box([-0.12, DECK + 0.002, u + 0.20], [0.12, DECK + 0.013, u + 0.56], mat.chamfer);
        beam(p, [-1.52, DECK - 0.48, u], [1.52, DECK - 0.48, u + 0.87], 0.048, mat.steel, 6);
      }
      // look probe 2026-12-09: the reference never shows an empty surface. Per segment (moves with the deck):
      // lamp post + flag on alternating sides, planters with flowers, a bench, bunting across the deck
      const side = i % 2 ? 1 : -1;
      beam(p, [side * 1.48, DECK, a + 1.0], [side * 1.48, DECK + 2.55, a + 1.0], 0.04, mat.gunmetal, 8);
      box([side * 1.48 - 0.11, DECK + 2.42, a + 0.89], [side * 1.48 + 0.11, DECK + 2.66, a + 1.11], mat.warm);
      box([side * 1.48 - 0.14, DECK + 2.66, a + 0.86], [side * 1.48 + 0.14, DECK + 2.71, a + 1.14], mat.gunmetal);
      box([side * 1.48 - 0.005, DECK + 2.0, a + 1.02], [side * 1.48 + 0.005, DECK + 2.28, a + 1.45], i % 3 ? mat.red : mat.flagB);
      for (const s2 of [-1, 1]) {
        const pz = a + (s2 === side ? 2.6 : 1.7);
        if (FREE.some(([fx, fz]) => Math.abs(s2 * 1.36 - fx) < 0.6 && Math.abs(z + pz - fz) < 1.0)) continue;
        box([s2 * 1.36 - 0.14, DECK, pz - 0.32], [s2 * 1.36 + 0.14, DECK + 0.3, pz + 0.32], mat.planter);
        for (let k = 0; k < 4; k++) {
          const g = new THREE.SphereGeometry(0.12, 8, 6); g.translate(s2 * 1.36, DECK + 0.36, pz - 0.24 + k * 0.16);
          p.add(g, mat.green);
          const fl = new THREE.SphereGeometry(0.045, 6, 5); fl.translate(s2 * 1.36 + 0.05 * Math.sin(k * 2 + i), DECK + 0.47, pz - 0.24 + k * 0.16);
          p.add(fl, k % 2 ? mat.flowerA : mat.flowerB);
        }
      }
      if (i % 2 === 0) {
        const bx = -side * 1.36, bz = a + 3.3;
        box([bx - 0.2, DECK + 0.4, bz - 0.5], [bx + 0.2, DECK + 0.46, bz + 0.5], mat.bench);
        box([bx - side * 0.17 - 0.03, DECK + 0.46, bz - 0.5], [bx - side * 0.17 + 0.03, DECK + 0.85, bz + 0.5], mat.bench);
        for (const dz of [-0.42, 0.42]) box([bx - 0.17, DECK, bz + dz - 0.03], [bx + 0.17, DECK + 0.4, bz + dz + 0.03], mat.gunmetal);
      }
      const bunt = new THREE.CatmullRomCurve3([V(-1.48, DECK + 2.5, a + 1.0), V(0, DECK + 2.15, a + 1.0), V(1.48, DECK + 2.5, a + 1.0)]);
      p.add(new THREE.TubeGeometry(bunt, 10, 0.008, 4, false), mat.gunmetal);
      for (let k = 1; k < 10; k++) {
        const q = bunt.getPoint(k / 10), tri = new THREE.BufferGeometry().setFromPoints([V(-0.08, 0, 0), V(0.08, 0, 0), V(0, -0.17, 0)]);
        tri.computeVertexNormals(); tri.translate(q.x, q.y, q.z);
        p.add(tri, [mat.red, mat.flagB, mat.brass][k % 3]);
        if (w.neu) { // Rückseite, sonst sieht die Kamera am Deck nur die Umrisse
          const h = new THREE.BufferGeometry().setFromPoints([V(0.08, 0, 0), V(-0.08, 0, 0), V(0, -0.17, 0)]);
          h.computeVertexNormals(); h.translate(q.x, q.y, q.z); p.add(h, [mat.red, mat.flagB, mat.brass][k % 3]);
        }
      }
      p.build(segment);
      segment.position.z = z;
      deckAll.add(segment);
    }

    const approaches = new Batch(), approach = boxes(approaches);
    for (const sign of [-1, 1]) {
      const a = sign < 0 ? -29 : 23.97, b = sign < 0 ? -23.97 : 29;
      approach([-1.72, DECK - 0.36, a], [1.72, DECK, b], mat.panels);
      for (const x of [-RAIL, RAIL]) {
        beam(approaches, [x, DECK + 1.05, a], [x, DECK + 1.05, b], 0.047, mat.polished);
        for (let z = a + 0.4; z < b; z += 0.85) {
          beam(approaches, [x, DECK + 0.02, z], [x, DECK + 1.05, z], 0.028, mat.steel, 6);
        }
      }
    }
    approaches.build(root);
};

const Y = DECK + 0.012;
export const bruecke: PlaceDef = {
  key: "bruecke",
  about: "Moderne Fußgängerbrücke über einen breiten Stadtfluss, Uferpromenade mit Laternen, Häuserzeilen, Kuppelkirche dahinter. Für Stadt, Menschenmengen, Brücken, Ufer, draußen.",
  build,
  cam: { creep: 0, arrive: false, box: false },
  crowd: { x: [-1.2, 1.2], z: [-20, -1.2], y: Y },
  angles: {
    totale: { pos: [10.8, 8.0, 17.9], look: [0.0, 3.0, -11.0], fov: 38, blur: 0, drift: [-2.7, -0.6, 2], note: "ganze Brücke über dem Fluss, Stadt und Kuppel, langsamer Flug" },
    totale_links: { pos: [-6.4, 6.2, 14.8], look: [0.0, 3.4, -10.0], fov: 40, blur: 0, drift: [1.6, -0.3, 1.3], note: "Gegenschuss der Totale von links" },
    deck_hoch: { pos: [-1.22, 5.85, 6.1], look: [0.12, 3.06, -4.35], fov: 39, blur: 3, drift: [-0.32, -0.25, 0.78], note: "von oben über das Deck, gut für Menge" },
    deck: { pos: [-0.82, 4.12, 4.12], look: [0.22, 3.48, -1.78], fov: 38, blur: 6, drift: [-0.1, 0.14, 0.58], note: "Augenhöhe längs über das Deck" },
    deck_nah: { pos: [1.18, 3.94, 2.7], look: [0.26, 3.65, -0.53], fov: 36, focus: [0.32, 3.75, -0.42], blur: 8, drift: [-0.09, 0.02, 0.50], note: "nah auf Person vorne am Deck" },
    deck_tief: { pos: [0.69, 2.76, 2.0], look: [0.12, 2.63, -0.67], fov: 37, blur: 10, drift: [0.07, 0.02, 0.26], note: "ganz tief auf Fußhöhe, Insert Füße/Boden" },
    gelaender: { pos: [0.24, 3.88, 2.37], look: [1.43, 3.45, -0.44], fov: 33, focus: [1.53, 3.52, -0.43], blur: 9, drift: [0.09, 0.03, 0.28], note: "nah aufs Geländer rechts, Fluss dahinter, Insert Hand" },
    unter_deck: { pos: [3.6, 1.25, -2.2], look: [0.0, 1.9, -8.7], fov: 42, blur: 2, drift: [-0.45, 0.2, 0.44], note: "unter der Brücke: Pfeiler, Stahlarme, Fluss" },
  },
  marks: {
    vorne: { x: 0.37, z: -0.55, y: Y, note: "vorne auf dem Deck (deck_nah, deck)" },
    vorne_links: { x: -0.42, z: -1.4, y: Y, note: "links daneben" },
    gelaender: { x: 1.45, z: -1.3, y: Y, facing: 1, note: "am rechten Geländer (gelaender)" },
    mitte: { x: 0.1, z: -3.0, y: Y, scale: 0.95, note: "Mitte des Decks, weiter hinten" },
    hinten: { x: -0.3, z: -6.0, y: Y, scale: 0.92, note: "weit hinten auf dem Deck" },
  },
  effects: {
    welle: "Fahrbahn wellt sich auf und ab (wie ein Teppich), wird stärker",
    verdrehen: "Fahrbahn verdreht sich seitlich, immer heftiger",
    reissen: "Mittelstück reißt und stürzt in den Fluss (danach bleibt es weg)",
  },
  floor: (w, _x, z) => {
    const seg = w.parts.deck.children.find((c) => Math.abs(c.position.z - z) <= ROW / 2);
    return seg ? seg.position.y : 0;
  },
  tick: (w, id, f) => {
    const map = w.parts.riverMap.userData.map as THREE.Texture;
    map.offset.x = f * 0.0014;
    map.offset.y = f * 0.0003;
    const wave = w.effectAt(id, "welle"), twist = w.effectAt(id, "verdrehen"), rip = w.effectAt(id, "reissen");
    for (const seg of w.parts.deck.children) {
      const z = seg.position.z, end = Math.cos(Math.min(1, Math.abs(z) / HALF_LENGTH) * Math.PI / 2);
      let y = 0, roll = 0, drop = 0;
      if (wave !== null && f >= wave) { const k = Math.min(1, (f - wave) / 40); y = end * 0.55 * k * Math.sin(z * 0.42 - (f - wave) * 0.16); }
      if (twist !== null && f >= twist) { const k = Math.min(1, 0.25 + (f - twist) / 50); roll = end * 0.32 * k * Math.sin(z * 0.13) * Math.sin((f - twist) * 0.2); }
      if (rip !== null && f >= rip && Math.abs(z) < 6) { const t = f - rip; drop = 0.012 * t * t; roll += (z > 0 ? 1 : -1) * Math.min(0.9, t * 0.03); }
      seg.position.y = y - drop;
      seg.rotation.z = roll;
    }
  },
};
