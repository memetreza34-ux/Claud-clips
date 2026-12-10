import * as THREE from "three";
import { Batch, boxGeo, Kit, lam, V } from "../pigeon/build";
import { NOINK } from "../pigeon/ink";
import { ctex, rep } from "../pigeon/paint";
import { Outfit } from "../pigeon/toon";
import { RoomWorld, ShotCam, Stage, V3, blinkAt, camOf, clamp01, contact, dofOf, personAt, q } from "../../lib/room";
import { A, B, PSHOTS, words } from "./shots";

const DECK = 2.45;
const RAIL = 1.68;
const ROW = 4;
const HALF_LENGTH = 24;
const DAMPER_Z = -4.7;
const REACH_X = RAIL - 0.075;
const WET = -0.5;
const LEAD = 2;
const cue = (id: number, stems: string[], fallback: number) => {
  const match = words.find((w) => w.s * 30 >= A(id) - 1 && w.s * 30 < B(id) && stems.some((stem) =>
    w.w.toLowerCase().replace(/^[„"“]/, "").startsWith(stem)));
  return match ? Math.round(match.s * 30) - LEAD : Math.round(A(id) + (B(id) - A(id)) * fallback);
};
const SWAY = cue(1, ["liefen"], 0.39);
const SUDDEN = cue(4, ["links"], 0.32);
const REBOUND = cue(4, ["rechts"], 0.48);
const GRAB = cue(5, ["geländer"], 0.45);
const CLOSED = cue(5, ["gesperrt"], 0.78);
const PRESS = cue(11, ["dämpfer", "stoßdämpfer"], 0.26);

const shot = (id: number, pos: V3, look: V3, fov: number, cInf: number, drift: V3, focus?: V3): ShotCam => ({
  keys: [{ f: A(id), pos, look, fov, focus }],
  cInf: [cInf], drift, creep: 0, direct: false, noArrive: true,
});
const CAMS: Record<number, ShotCam> = {
  1: { ...shot(1, [1.18, 3.94, 2.7], [0.26, 3.65, -0.53], 36, 8, [-0.09, 0.02, 0.50], [0.32, 3.75, -0.42]),
    punch: [SWAY], kicks: [SWAY] },
  2: shot(2, [10.8, 8.0, 17.9], [0.0, 3.0, -11.0], 38, 0, [-2.7, -0.6, 2]),
  3: shot(3, [0.69, 2.76, 2.0], [0.12, 2.63, -0.67], 37, 10, [0.07, 0.02, 0.26], [0.12, 2.64, -0.67]),
  4: { ...shot(4, [-1.22, 5.85, 6.1], [0.12, 3.06, -4.35], 39, 3, [-0.32, -0.25, 0.78]),
    punch: [SUDDEN], kicks: [SUDDEN, REBOUND] },
  5: { ...shot(5, [0.24, 3.88, 2.37], [1.43, 3.45, -0.44], 33, 9, [0.09, 0.03, 0.28], [1.53, 3.52, -0.43]),
    keys: [
      { f: A(5), pos: [0.24, 3.88, 2.37], look: [1.43, 3.45, -0.44], fov: 34, focus: [1.53, 3.52, -0.43] },
      { f: CLOSED, cut: true, pos: [0.28, 4.12, 2.64], look: [0.04, 3.38, -0.84], fov: 43, focus: [0, 3.35, -0.76] },
    ], cInf: [9, 5], kicks: [GRAB] },
  11: { ...shot(11, [2.41, 1.55, -1.32], [0.62, 1.77, DAMPER_Z], 35, 8, [-0.45, 0.26, 0.44],
    [0.56, 1.80, DAMPER_Z]), punch: [PRESS] },
  12: shot(12, [-6.4, 6.2, 14.8], [0.0, 3.4, -10.0], 40, 0, [1.6, -0.3, 1.3]),
  13: shot(13, [-0.82, 4.12, 4.12], [0.22, 3.48, -1.78], 38, 6, [-0.1, 0.14, 0.58], [0.42, 3.57, -1.36]),
};

const thamesCam = camOf(CAMS, PSHOTS);
export const thamesDof = dofOf(CAMS);

const PERSON: Outfit = { jacket: "#e96442", pants: "#31374f", boots: "#292337", skin: "#fbf8f2", hair: "#523747", belt: "#762d43" };
const CROWD: Outfit[] = [
  PERSON,
  { ...PERSON, jacket: "#2b9c9b", hat: "cap", cap: "#e3a34c", hair: "#434053" },
  { ...PERSON, jacket: "#6d578f", dress: "#965e84", hair: "#4b3b62", belt: null },
  { ...PERSON, jacket: "#4d7bba", hair: "#8c5a36", moustache: "#74472c" },
  { ...PERSON, jacket: "#e3af54", hat: "cap", cap: "#527ca2", build: "kid", hair: "#382742" },
  { ...PERSON, jacket: "#5b9d65", hair: "#302837", build: "stout", boots: "#513d4d" },
];

const brushedTex = () => ctex("milen-deck-plate", 256, 256, (g, r) => {
  const tone = g.createLinearGradient(0, 0, 256, 256);
  tone.addColorStop(0, "#b2bfc6");
  tone.addColorStop(0.65, "#a0a9ba");
  tone.addColorStop(1, "#9298ac");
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

export class ThamesWorld extends RoomWorld {
  private readonly deck: THREE.Group[] = [];
  private readonly riverMap: THREE.Texture;
  private readonly testFeet: THREE.Group;
  private readonly hand: THREE.Group;
  private readonly damperRod: THREE.Group;
  private readonly launchSigns: THREE.Group;

  constructor(_kit: Kit) {
    super(thamesCam, PSHOTS);
    this.dust = false;
    this.addSkyDome({ fogNear: 19, fogFar: 115, showSun: (id) => id >= 12 });
    this.seedSun(1, 101, 42);
    this.seedSun(3, 106, 38);
    this.seedSun(5, 96, 36);
    this.seedSun(11, 92, 24);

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
      red: color("enamel-red", "#b44c53"),
      boot: color("shoe-dark", "#35334b"),
      sole: color("shoe-sole", "#e8d6b7"),
    };
    this.riverMap = rep(waterTex(), 10, 7);
    const river = new THREE.Mesh(new THREE.PlaneGeometry(182, 91), lam("milen-water", () => ({ map: this.riverMap })));
    river.position.set(0, WET, 0);
    river.rotation.x = -Math.PI / 2;
    river.receiveShadow = true;
    river.layers.set(NOINK);
    this.root.add(river);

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
    ground.build(this.root);

    this.buildCity(mat);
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
      p.build(segment);
      segment.position.z = z;
      this.deck.push(segment);
      this.root.add(segment);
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
    approaches.build(this.root);
    this.launchSigns = this.buildSigns(mat);
    this.testFeet = this.buildFootsteps(mat);
    this.hand = this.buildHand(mat);
    this.damperRod = this.buildDamper(mat);
  }

  private buildCity(mat: Record<string, THREE.Material>) {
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
    town.build(this.root, false);
  }

  private buildSigns(mat: Record<string, THREE.Material>) {
    const sign = new THREE.Group();
    const warning = lam("milen-closure-sign", () => ({
      map: ctex("milen-closure-lettering", 512, 288, (g) => {
        g.fillStyle = "#decfc0";
        g.fillRect(0, 0, 512, 288);
        g.fillStyle = "#a7404c";
        g.fillRect(13, 13, 486, 262);
        g.fillStyle = "#eddfce";
        g.fillRect(23, 23, 466, 242);
        g.fillStyle = "#853443";
        g.font = "bold 84px sans-serif";
        g.textAlign = "center";
        g.fillText("CLOSED", 256, 150);
        g.fillStyle = "#3e4056";
        g.font = "bold 23px sans-serif";
        g.fillText("MILLENNIUM BRIDGE", 256, 206);
      }),
    }));
    const props = new Batch(), box = boxes(props);
    const z = -0.85;
    box([-1.54, DECK + 0.84, z - 0.048], [1.54, DECK + 1.03, z + 0.048], mat.red);
    box([-1.54, DECK + 0.36, z - 0.048], [1.54, DECK + 0.52, z + 0.048], mat.ivory);
    for (const x of [-1.40, 1.40]) {
      box([x - 0.06, DECK, z - 0.085], [x + 0.06, DECK + 1.13, z + 0.085], mat.steel);
      box([x - 0.25, DECK, z - 0.14], [x + 0.25, DECK + 0.09, z + 0.14], mat.gunmetal);
    }
    const label = new THREE.PlaneGeometry(1.45, 0.81);
    label.translate(0, DECK + 0.9, z + 0.097);
    props.add(label, warning);
    props.build(sign);
    sign.visible = false;
    this.root.add(sign);
    return sign;
  }

  private buildFootsteps(mat: Record<string, THREE.Material>) {
    const shoePair = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const pair = new THREE.Group(), p = new Batch(), box = boxes(p), jeans = i < 2 ? mat.gunmetal : mat.steel;
      const knee: V3 = [i % 2 ? 0.024 : -0.024, 0.49, 0.035];
      beam(p, [0, 0.125, -0.037], knee, 0.047, jeans, 9, 0.059);
      beam(p, knee, [i % 2 ? -0.031 : 0.031, 1.26, -0.15], 0.059, jeans, 9, 0.078);
      beam(p, [0, 0.124, -0.038], [0, 0.176, -0.030], 0.053, mat.trim, 9, 0.051);
      beam(p, [i % 2 ? 0.033 : -0.033, 0.19, -0.015], [knee[0] + (i % 2 ? 0.044 : -0.044), 0.48, 0.047], 0.006, mat.trim, 5);
      box([-0.075, 0.013, -0.105], [0.075, 0.052, 0.188], mat.sole);
      const toe = new THREE.SphereGeometry(0.10, 12, 8);
      toe.scale(0.76, 0.57, 1.65);
      toe.translate(0, 0.082, 0.056);
      p.add(toe, mat.boot);
      box([-0.067, 0.046, -0.105], [0.067, 0.137, 0.012], mat.boot);
      for (let lace = 0; lace < 3; lace++) {
        const z = 0.03 + lace * 0.031;
        beam(p, [-0.045, 0.13 - lace * 0.004, z], [0.045, 0.13 - lace * 0.004, z + 0.014], 0.006, mat.sole, 5);
      }
      p.build(pair);
      shoePair.add(pair);
    }
    shoePair.visible = false;
    this.root.add(shoePair);
    return shoePair;
  }

  private buildHand(mat: Record<string, THREE.Material>) {
    const hand = new THREE.Group(), geo = new Batch();
    const fingers = color("hand-ivory", "#fbf8f2");
    const sleeve = color("reach-sleeve", "#d86449");
    beam(geo, [-1.12, -0.28, 0.22], [-0.50, -0.27, 0.08], 0.104, sleeve, 10, 0.069);
    const elbow = new THREE.SphereGeometry(0.074, 12, 8);
    elbow.translate(-0.49, -0.264, 0.078);
    geo.add(elbow, sleeve);
    beam(geo, [-0.51, -0.26, 0.08], [-0.085, -0.014, 0.008], 0.066, sleeve, 10, 0.041);
    beam(geo, [-0.125, -0.037, 0.016], [-0.078, -0.009, 0.008], 0.047, mat.red, 10, 0.040);
    const palm = new THREE.SphereGeometry(0.075, 14, 8);
    palm.scale(1.25, 0.58, 1.38);
    palm.translate(-0.02, 0.011, 0.008);
    geo.add(palm, fingers);
    for (let i = 0; i < 3; i++) {
      const z = -0.049 + i * 0.047;
      beam(geo, [0.005, 0.025, z], [0.092, 0.020, z], 0.018, fingers, 8);
      beam(geo, [0.092, 0.020, z], [0.115, -0.069, z], 0.017, fingers, 8);
    }
    beam(geo, [-0.053, 0.013, 0.065], [0.012, -0.050, 0.080], 0.021, fingers, 8);
    geo.build(hand);
    hand.visible = false;
    this.root.add(hand);
    return hand;
  }

  private buildDamper(mat: Record<string, THREE.Material>) {
    const base = new Batch(), box = boxes(base);
    const z = DAMPER_Z, y = 1.82;
    for (const x of [-1.55, 1.55]) {
      box([x - 0.13, 1.61, z - 0.26], [x + 0.13, 2.12, z + 0.26], mat.steel);
      for (const k of [-1, 1]) {
        beam(base, [x + k * 0.135, y, z - 0.18], [x + k * 0.16, y, z - 0.18], 0.037, mat.brass, 6);
        beam(base, [x + k * 0.135, y, z + 0.18], [x + k * 0.16, y, z + 0.18], 0.037, mat.brass, 6);
      }
    }
    beam(base, [-1.55, y, z], [-1.10, y, z], 0.115, mat.gunmetal, 12);
    beam(base, [-1.05, y, z], [0.43, y, z], 0.164, mat.brass, 20);
    for (const x of [-1.04, -0.87, 0.22, 0.44]) {
      beam(base, [x - 0.035, y, z], [x + 0.035, y, z], 0.18, mat.gunmetal, 14);
    }
    beam(base, [0.42, y, z], [0.55, y, z], 0.12, mat.steel, 16);
    const sticker = lam("milen-damper-tag", () => ({
      map: ctex("milen-tag-drawing", 256, 96, (g) => {
        g.fillStyle = "#eddbb6";
        g.fillRect(0, 0, 256, 96);
        g.strokeStyle = "#333043";
        g.lineWidth = 6;
        g.strokeRect(7, 7, 242, 82);
        g.fillStyle = "#333043";
        g.font = "bold 33px sans-serif";
        g.textAlign = "center";
        g.fillText("DAMPER", 128, 57);
      }),
    }));
    const tag = new THREE.PlaneGeometry(0.44, 0.16);
    tag.translate(-0.18, y + 0.012, z + 0.165);
    base.add(tag, sticker);
    base.build(this.root);

    const rod = new THREE.Group(), steel = new Batch();
    beam(steel, [0.21, y, z], [1.52, y, z], 0.063, mat.silver, 16);
    beam(steel, [1.37, y, z], [1.56, y, z], 0.122, mat.gunmetal, 13);
    steel.build(rod);
    this.root.add(rod);
    return rod;
  }

  private wobble(id: number, f: number, z: number) {
    const local = f - A(id);
    const depth = Math.cos(Math.min(1, Math.abs(z) / HALF_LENGTH) * Math.PI / 2);
    const hit = id === 1 ? SWAY : id === 4 ? SUDDEN : GRAB;
    const growth = clamp01((f - hit + 21) / 25);
    const quarterPeriod = Math.max(5, (REBOUND - SUDDEN) / 2);
    const angle = f < SUDDEN
      ? -Math.PI * clamp01((SUDDEN - f) / (quarterPeriod * 2)) / 2
      : (f - SUDDEN) / quarterPeriod * Math.PI / 2;
    const lean = -0.43 * Math.cos(angle);
    const motion =
      id === 1 ? (0.15 + 0.13 * growth) * Math.sin(local * 0.117 + 0.7) :
      id === 3 ? 0.047 * Math.sin(local * 0.105) :
      id === 4 ? lean :
      id === 5 && f < CLOSED ? 0.26 * Math.sin((f - GRAB) * 0.087) :
      id === 11 ? 0.14 * Math.sin((f - PRESS) * 0.102) * (1 - 0.82 * clamp01((f - PRESS) / 90)) : 0;
    return depth * motion;
  }

  protected tick(id: number, f: number) {
    for (let i = 0; i < this.deck.length; i++) {
      const segment = this.deck[i], z = segment.position.z;
      const left = this.wobble(id, f, z - ROW / 2);
      const right = this.wobble(id, f, z + ROW / 2);
      segment.position.x = this.wobble(id, f, z);
      segment.rotation.y = Math.atan((right - left) / ROW);
    }
    this.riverMap.offset.x = f * 0.0014;
    this.riverMap.offset.y = f * 0.0003;

    const footCue = f - A(id);
    this.testFeet.visible = id === 3;
    if (this.testFeet.visible) {
      this.testFeet.position.set(this.wobble(id, f, 0), DECK, -1.20 + footCue * 0.012);
      this.testFeet.children.forEach((foot, i) => {
        const phase = ((footCue + 12 * (i % 2) + (i >= 2 ? 7 : 0)) % 24) / 24;
        const step = phase < 0.56 ? 0.36 - phase / 0.56 * 0.70 : -0.34 + (phase - 0.56) / 0.44 * 0.70;
        const lift = phase < 0.56 ? 0 : Math.sin((phase - 0.56) / 0.44 * Math.PI) * 0.14;
        foot.position.set((i >= 2 ? -0.43 : 0.44) + (i % 2 ? 0.11 : -0.11), lift, step - (i >= 2 ? 0.48 : 0));
        foot.rotation.x = lift * 1.6;
      });
    }

    this.hand.visible = id === 5 && f < CLOSED;
    if (this.hand.visible) {
      const reach = clamp01((f - GRAB + 11) / 11);
      this.hand.position.set(REACH_X + this.wobble(id, f, -0.45) - 0.38 * (1 - reach), DECK + 1.065 + 0.15 * (1 - reach), -0.43);
      this.hand.rotation.z = (1 - reach) * 0.23;
    }
    this.launchSigns.visible = id === 5 && f >= CLOSED;
    this.damperRod.position.x = id === 11 ? 0.20 * Math.sin((f - PRESS) * 0.101) * (1 - 0.88 * clamp01((f - PRESS) / 94)) : 0;
  }

  protected stage(id: number, f: number, light: number): Stage {
    const scene: Stage = { places: [], fx: [] };
    const t = f - A(id);
    const walker = (seed: number, x: number, z: number, scale = 1, near = false) => {
      const phase = (t + seed * 9) / (near ? 25 : 31);
      const shift = this.wobble(id, f, z);
      const ahead = this.wobble(id, f + 2, z), behind = this.wobble(id, f - 2, z);
      const struggling = (id === 4 && f >= SUDDEN - 8) || (id === 1 && f >= SWAY) || id === 5;
      const halted = id === 5;
      const stand = halted || (struggling && seed % 3 === 0);
      const offset = (near ? 0.036 : 0.013) * Math.sin(phase * Math.PI * 2);
      const place = personAt("milen-cast-" + seed, CROWD[seed % CROWD.length], x + shift + offset, z, {
        phase: q(phase % 1),
        mode: stand ? "stand" : "stroll",
        expr: struggling ? (seed % 2 ? "shock" : "nervous") : seed % 4 ? "neutral" : "grin",
        blink: blinkAt(f, seed, struggling ? [id === 1 ? SWAY : id === 4 ? SUDDEN : GRAB] : []),
        headTilt: q((behind - ahead) * 1.3),
        tilt: q((behind - ahead) * 1.85),
        arms: struggling && id !== 5 ? (seed % 2 ? ["reach", "reach"] : ["lift", "reach"]) : undefined,
        light,
        seed: seed + 2,
      }, undefined, DECK + 0.012, false, scale);
      place.roll = (behind - ahead) * 2.2;
      scene.places.push(place);
      if (near) contact(scene, x + shift, DECK + 0.015, z + 0.03, scale * 0.55);
    };

    if (id === 1) {
      walker(0, 0.37, -0.55 + Math.min(t, 75) * 0.006, 1.02, true);
      walker(1, -0.42, -2.35 + t * 0.009, 0.93, true);
      walker(5, 0.62, -3.09 + t * 0.009, 0.86);
      walker(2, -0.28, -5.4 + t * 0.009, 0.96);
    } else if (id === 2 || id === 12) {
      for (let i = 0; i < 14; i++) {
        const x = ((i * 3) % 7 - 3) * 0.32;
        walker(i, x, -20.5 + i * 2.21 + t * 0.012, 0.80 + (i % 5) * 0.044);
      }
    } else if (id === 3) {
      for (let i = 0; i < 6; i++) walker(i + 2, ((i % 3) - 1) * 0.64, -3.35 - i * 0.98 + t * 0.008, 0.87 + i * 0.022);
    } else if (id === 4) {
      for (let i = 0; i < 17; i++) {
        const col = i % 4, row = Math.floor(i / 4);
        walker(i, (col - 1.5) * 0.63 + (row % 2 ? 0.16 : 0), -0.75 - row * 2.12 - col * 0.38 + Math.min(t, 100) * 0.006,
          0.82 + ((i * 7) % 8) * 0.025, row < 2);
      }
    } else if (id === 5 && f < CLOSED) {
      walker(2, 0.60, -0.97, 0.96, true);
      walker(1, 0.15, -2.35, 0.92);
      walker(5, 0.45, -4.55, 0.93);
    } else if (id === 13) {
      walker(0, 0.42, -1.96 + t * 0.012, 1.00, true);
      walker(1, -0.59, -3.17 + t * 0.011, 0.92, true);
      walker(3, 0.70, -5.49 + t * 0.012, 0.89);
      walker(5, -0.52, -7.76 + t * 0.014, 0.94);
    }
    return scene;
  }
}
