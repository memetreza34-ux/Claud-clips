import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam } from "../pigeon/build";
import { ctex, rep } from "../pigeon/paint";
import { grainTex, plasterTex } from "../pigeon/ptex";
import { Outfit } from "../pigeon/toon";
import { dress } from "../../lib/dress";
import { addLamp } from "../../lib/lamps";
import {
  LEAD, LiveCanvas, RoomWorld, ShotCam, Stage, V3, blinkAt, camOf, glide,
  contact, dofOf, ease, personAt, q, roomShell,
} from "../../lib/room";
import { A, B, PSHOTS, beat } from "./shots";

const start = (id: number) => PSHOTS[id - 1] ? A(id) : 0;
const cue = (id: number, word: string, fraction: number) => {
  if (!PSHOTS[id - 1]) return 0;
  try {
    return beat(id, word) - LEAD;
  } catch {
    return Math.round(A(id) + (B(id) - A(id)) * fraction);
  }
};

const EXAMINE = cue(6, "Stahl", 0.26);
const WATCH = cue(6, "Schaukeln", 0.82);
const FOOT = cue(7, "Schritt", 0.38);
const BUS = cue(8, "Bus", 0.32);
const BALANCE = cue(8, "Gleichgewicht", 0.72);
const ONLOOKERS = cue(9, "Leuten", 0.20);
const SWAY = cue(9, "Schwanken", 0.37);
const CROWD = cue(9, "Leute", 0.64);
const ABSORB = cue(10, "schluckt", 0.52);
const DAMP = cue(10, "Stoßdämpfer", 0.78);
const BIKE = cue(10, "Fahrrad", 0.9);

const CAMS: Record<number, ShotCam> = {
  6: {
    keys: [
      { f: start(6), pos: [-2.77, 1.76, 0.45], look: [-1.48, 1.33, -1.74], fov: 51 },
      { f: Math.max(start(6) + 1, WATCH - 8), dur: 20, pos: [-2.55, 1.62, -0.02], look: [-1.77, 1.49, -1.89], fov: 46 },
    ],
    cInf: [2, 4], creep: 0.00055, punch: [EXAMINE], direct: false,
  },
  7: {
    keys: [
      { f: start(7), pos: [0.83, 0.95, 0.74], look: [0.02, 0.35, -0.60], fov: 44, focus: [0.12, 0.38, -0.55] },
      { f: Math.max(start(7) + 1, FOOT + 4), dur: 18, pos: [0.77, 0.75, 0.45], look: [0.08, 0.29, -0.40], fov: 40, focus: [0.12, 0.32, -0.42] },
    ],
    cInf: [4, 4], creep: 0.00035, kicks: [FOOT], direct: false,
  },
  8: {
    keys: [
      { f: start(8), pos: [1.50, 1.82, 2.45], look: [0.03, 1.13, -0.95], fov: 53 },
      { f: Math.max(start(8) + 1, BALANCE - 7), dur: 28, pos: [1.32, 1.64, 1.64], look: [0.10, 1.10, -1.05], fov: 49, focus: [0.10, 1.18, -0.96] },
    ],
    cInf: [0, 3], creep: 0.00045, kicks: [BUS], direct: false,
  },
  9: {
    keys: [
      { f: start(9), pos: [3.05, 2.10, -0.55], look: [2.12, 1.29, -1.82], fov: 59, focus: [2.13, 1.18, -1.82] },
      { f: Math.max(start(9) + 1, CROWD - 5), dur: 21, pos: [2.91, 1.90, -0.60], look: [2.13, 1.23, -1.82], fov: 55, focus: [2.02, 1.17, -1.84] },
    ],
    cInf: [1.5, 2], creep: 0.00035, direct: false,
  },
  10: {
    keys: [
      { f: start(10), pos: [2.49, 1.53, 1.40], look: [2.00, 1.18, 0.22], fov: 62, focus: [2.0, 1.15, 0.20] },
      { f: Math.max(start(10) + 1, DAMP - 3), dur: 14, pos: [2.41, 1.44, 1.24], look: [2.02, 1.13, 0.20], fov: 58, focus: [2.10, 1.13, 0.20] },
      { f: Math.max(start(10) + 2, BIKE - 5), dur: 12, pos: [2.31, 1.46, 1.25], look: [2.02, 1.15, 0.31], fov: 58, focus: [1.99, 1.17, 0.28] },
    ],
    cInf: [2, 3, 3], creep: 0.00025, direct: false,
  },
};

const labCam = camOf(CAMS, PSHOTS);
export const labDof = dofOf(CAMS);

const ENGINEER: Outfit = {
  skin: "#fbf8f2", jacket: "#187877", pants: "#345057", boots: "#292940",
  hat: "hair", hair: "#62403d", belt: "#bf702e", buttons: "#ffd26e",
};
const ASSISTANT: Outfit = {
  skin: "#fbf8f2", jacket: "#cd763f", pants: "#484965", boots: "#34293c",
  hat: "cap", cap: "#e1a553", buttons: "#ffdb9c",
};
const WALKER: Outfit = {
  skin: "#fbf8f2", jacket: "#a83b45", pants: "#5e4d76", boots: "#302b43",
  hat: "hair", hair: "#40354b", buttons: "#ffd987",
};

const box = (batch: Batch, material: THREE.Material, lo: V3, hi: V3) =>
  batch.add(boxGeo(V(...lo), V(...hi), 0, true), material);

const beam = (batch: Batch, material: THREE.Material, from: V3, to: V3, radius: number, sides = 10) => {
  const a = V(...from), b = V(...to), axis = b.clone().sub(a);
  const geometry = new THREE.CylinderGeometry(radius, radius, axis.length(), sides);
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), axis.normalize()));
  geometry.translate(...a.add(b).multiplyScalar(0.5).toArray());
  batch.add(geometry, material);
};

const fixedSign = (root: THREE.Object3D, key: string, title: string, pos: V3, width: number, height: number) => {
  const texture = ctex(key, 512, 96, (g) => {
    g.fillStyle = "#183640";
    g.fillRect(0, 0, 512, 96);
    g.strokeStyle = "#f4d69d";
    g.lineWidth = 3;
    g.strokeRect(8, 8, 496, 80);
    g.font = "700 29px sans-serif";
    g.textAlign = "center";
    g.fillStyle = "#fcdfaf";
    g.fillText(title, 256, 58);
  });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture }));
  sign.position.set(...pos);
  root.add(sign);
};

const rubberTex = () => ctex("millLabRubber", 128, 128, (g) => {
  g.fillStyle = "#536168";
  g.fillRect(0, 0, 128, 128);
  for (let x = 8; x < 128; x += 16) {
    for (let y = 8; y < 128; y += 16) {
      g.fillStyle = "#6e8185";
      g.fillRect(x - 1, y - 2, 4, 2);
      g.fillStyle = "#3e5057";
      g.fillRect(x - 1, y, 4, 2);
    }
  }
});

const stripeTex = () => ctex("millLabWarningStripe", 128, 128, (g) => {
  g.fillStyle = "#efb643";
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#29374b";
  g.lineWidth = 11;
  for (let i = -128; i < 145; i += 32) {
    g.beginPath();
    g.moveTo(i, 128);
    g.lineTo(i + 128, 0);
    g.stroke();
  }
});

const blueprintTex = () => ctex("millLabBlueprint", 640, 320, (g) => {
  g.fillStyle = "#22546d";
  g.fillRect(0, 0, 640, 320);
  g.strokeStyle = "#39728c";
  g.lineWidth = 1;
  for (let x = 0; x < 640; x += 20) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 320);
    g.stroke();
  }
  for (let y = 0; y < 320; y += 20) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(640, y);
    g.stroke();
  }
  g.strokeStyle = "#c4eced";
  g.lineWidth = 3;
  g.strokeRect(15, 15, 610, 290);
  g.strokeRect(58, 158, 525, 10);
  g.beginPath();
  g.moveTo(60, 127);
  g.bezierCurveTo(170, 197, 200, 197, 316, 122);
  g.bezierCurveTo(418, 195, 492, 189, 581, 127);
  g.stroke();
  for (const x of [193, 454]) {
    g.strokeRect(x, 170, 16, 62);
    g.strokeRect(x - 20, 232, 56, 9);
  }
  g.font = "600 21px monospace";
  g.fillStyle = "#d5f9f2";
  g.fillText("MILLENNIUM FOOTBRIDGE", 43, 61);
  g.font = "14px monospace";
  g.fillText("LATERAL RESPONSE  /  TEST SECTION", 285, 278);
});

const platformShift = (id: number, frame: number) => {
  if (id === 7) {
    const dt = Math.max(0, frame - FOOT);
    return 0.135 * Math.sin(dt * 0.31) * Math.exp(-dt * 0.032);
  }
  if (id === 8) {
    return 0.22 * ease.out((frame - BUS + 9) / 18) * Math.sin((frame - BUS) * 0.16);
  }
  return 0.035 * Math.sin(frame * 0.14);
};

export class LabWorld extends RoomWorld {
  private platform = new THREE.Group();
  private busRig = new THREE.Group();
  private boot = new THREE.Group();
  private modelDeck = new THREE.Group();
  private modelPeople: THREE.Group[] = [];
  private damperPiston = new THREE.Group();
  private bike = new THREE.Group();
  private screen: LiveCanvas;

  constructor(_kit: Kit) {
    super(labCam, PSHOTS);
    for (const id of [6, 7, 8, 9, 10]) this.seedSun(id, 84, 37);

    const wall = new Batch(), fixtures = new Batch(), glow = new Batch();
    const M = {
      floor: lam("millLabConcrete", () => ({ map: rep(plasterTex("#9a8b7b"), 3, 3) })),
      low: lam("millLabLow", () => ({ map: plasterTex("#457477") })),
      wall: lam("millLabWall", () => ({ map: plasterTex("#d2bca0") })),
      rail: lam("millLabRail", () => ({ color: "#3d6668" })),
      ceil: lam("millLabCeiling", () => ({ color: "#c5b194" })),
      ink: lam("millLabSteelDark", () => ({ color: "#334458" })),
      metal: lam("millLabSteel", () => ({ color: "#889fa8" })),
      chrome: lam("millLabChrome", () => ({ color: "#d1e5e6" })),
      gold: lam("millLabGold", () => ({ color: "#e9ab4e" })),
      teal: lam("millLabTeal", () => ({ color: "#397e83" })),
      orange: lam("millLabOrange", () => ({ color: "#d76038" })),
      wood: lam("millLabWood", () => ({ map: grainTex("#bb8a52") })),
      darkWood: lam("millLabWoodDark", () => ({ color: "#65473e" })),
      rubber: lam("millLabRubber", () => ({ map: rubberTex() })),
      caution: lam("millLabCaution", () => ({ map: stripeTex() })),
    };
    const b = (material: THREE.Material, lo: V3, hi: V3) => box(fixtures, material, lo, hi);
    const line = (material: THREE.Material, a: V3, z: V3, r: number) => beam(fixtures, material, a, z, r);

    roomShell(wall, fixtures, M, [[-3.45, -1.60, 1.70, 2.80], [0.54, 2.64, 1.94, 2.80]]);
    for (const [left, right, bottom] of [[-3.45, -1.60, 1.70], [0.54, 2.64, 1.94]]) {
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(right - left + 0.15, 2.87 - bottom), new THREE.MeshBasicMaterial({ color: "#98bed5" }));
      glass.position.set((left + right) / 2, (2.80 + bottom) / 2, -3.08);
      this.root.add(glass);
      b(M.chrome, [left - 0.05, bottom - 0.06, -3.03], [right + 0.05, bottom + 0.04, -2.91]);
      b(M.chrome, [left - 0.05, 2.77, -3.02], [right + 0.05, 2.86, -2.92]);
      for (let x = left; x <= right + 0.01; x += (right - left) / 4) {
        b(M.metal, [x - 0.027, bottom, -2.99], [x + 0.027, 2.79, -2.93]);
      }
      b(M.chrome, [left, (bottom + 2.80) / 2, -2.98], [right, (bottom + 2.80) / 2 + 0.038, -2.93]);
      addLamp(this.root, [(left + right) / 2, 2.24, -2.76], { power: 1.3, reach: 5.4, bulb: 0, halo: 0, color: "#91baff" });
    }
    for (const x of [-3.53, -1.47, 0.45, 2.76]) {
      b(M.teal, [x - 0.04, 0.03, -3.00], [x + 0.04, 3.17, -2.89]);
      b(M.chrome, [x - 0.015, 0.02, -2.89], [x + 0.015, 3.14, -2.87]);
    }
    b(M.teal, [-4, 2.91, -3.01], [4, 3.09, -2.87]);
    b(M.metal, [-3.96, 0.03, -3.00], [3.96, 0.10, -2.90]);
    b(M.teal, [-3.5, 2.98, -2.9], [-3.3, 3.18, 2.8]);
    b(M.teal, [2.67, 2.98, -2.9], [2.86, 3.18, 2.8]);

    for (const [x, z] of [[-1.6, -0.54], [1.42, -1.12], [2.1, 0.72]]) {
      line(M.ink, [x, 3.18, z], [x, 2.78, z], 0.022);
      const shade = new THREE.CylinderGeometry(0.105, 0.26, 0.14, 14).translate(x, 2.74, z);
      fixtures.add(shade, M.teal);
      addLamp(this.root, [x, 2.64, z], { color: "#ffd096", power: 2.3, reach: 4.7, bulb: 0.052, halo: 0.17 });
    }

    // Fixed steel frame and guides underneath the transversely driven platform.
    b(M.ink, [-1.48, 0.05, -1.7], [1.32, 0.14, -0.30]);
    for (const z of [-1.49, -0.50]) {
      b(M.metal, [-1.40, 0.12, z - 0.038], [1.22, 0.18, z + 0.038]);
      line(M.chrome, [-1.34, 0.192, z], [1.20, 0.192, z], 0.024);
    }
    b(M.caution, [-1.38, 0.05, -0.33], [1.20, 0.115, -0.302]);
    b(M.ink, [-0.71, 0.115, -0.34], [0.75, 0.191, -0.29]);
    for (let i = 0; i <= 16; i++) {
      const x = -0.65 + i * 0.082;
      b(i === 8 ? M.orange : M.chrome, [x, 0.155 - (i % 4 === 0 ? 0.018 : 0), -0.29], [x + 0.009, 0.179, -0.279]);
    }
    const slide = new Batch();
    box(slide, M.ink, [-1.18, 0.18, -1.58], [1.0, 0.30, -0.39]);
    box(slide, M.rubber, [-1.15, 0.30, -1.56], [0.97, 0.325, -0.41]);
    box(slide, M.chrome, [-1.18, 0.264, -0.41], [1.0, 0.29, -0.385]);
    box(slide, M.orange, [-0.04, 0.132, -0.320], [0.04, 0.271, -0.37 + 0.098]);
    for (const x of [-1.04, -0.69, -0.34, 0.34, 0.69, 0.86]) {
      beam(slide, M.chrome, [x, 0.279, -0.382], [x, 0.279, -0.370], 0.014, 6);
    }
    slide.build(this.platform);
    this.root.add(this.platform, this.boot);

    // A bus handrail and transit seat bolt onto the same moving platform.
    const bus = new Batch();
    for (const [x, z] of [[-0.82, -0.61], [0.92, -1.44]]) {
      beam(bus, M.gold, [x, 0.32, z], [x, 2.41, z], 0.027);
      beam(bus, M.metal, [x, 0.323, z], [x, 0.398, z], 0.06);
    }
    beam(bus, M.gold, [-0.82, 2.41, -0.61], [0.92, 2.41, -1.44], 0.025);
    for (const x of [-0.19, 0.30]) {
      beam(bus, M.ink, [x, 2.41, -1.02 - 0.42 * x], [x, 2.23, -1.02 - 0.42 * x], 0.013);
      const loop = new THREE.TorusGeometry(0.055, 0.013, 8, 14).translate(x, 2.17, -1.02 - 0.42 * x);
      bus.add(loop, M.ink);
    }
    box(bus, M.teal, [0.38, 0.75, -1.58], [0.86, 0.82, -1.20]);
    box(bus, M.teal, [0.38, 0.78, -1.62], [0.86, 1.16, -1.53]);
    for (const x of [0.42, 0.82]) beam(bus, M.metal, [x, 0.33, -1.37], [x, 0.75, -1.37], 0.024);
    bus.build(this.busRig);
    this.platform.add(this.busRig);

    const shoe = new Batch();
    const leather = lam("millLabShoeLeather", () => ({ color: "#b86b43" }));
    const sole = new THREE.SphereGeometry(1, 16, 10).scale(0.17, 0.023, 0.091).translate(0.041, 0.023, 0);
    const vamp = new THREE.SphereGeometry(1, 18, 12).scale(0.165, 0.066, 0.085).translate(0.039, 0.071, 0);
    const tongue = new THREE.SphereGeometry(1, 16, 10).scale(0.082, 0.063, 0.064).translate(-0.035, 0.116, 0);
    shoe.add(sole, M.ink);
    shoe.add(vamp, leather);
    shoe.add(tongue, leather);
    shoe.add(new THREE.CylinderGeometry(0.079, 0.053, 0.41, 12).rotateZ(0.11).translate(-0.065, 0.374, 0), M.ink);
    shoe.add(new THREE.CylinderGeometry(0.059, 0.058, 0.042, 12).rotateZ(0.11).translate(-0.043, 0.173, 0), M.metal);
    for (const [x, y] of [[0.008, 0.154], [0.035, 0.138], [0.064, 0.124]]) {
      beam(shoe, M.chrome, [x - 0.009, y - 0.012, -0.043], [x + 0.009, y - 0.008, 0.043], 0.005);
    }
    shoe.build(this.boot);

    // Test console with a working trace, offset in depth from the observer.
    b(M.ink, [-2.31, 0.05, -2.11], [-1.40, 0.84, -1.69]);
    b(M.teal, [-2.39, 0.84, -2.12], [-1.34, 0.96, -1.59]);
    b(M.metal, [-2.32, 0.96, -2.13], [-1.50, 1.54, -1.94]);
    b(M.ink, [-2.25, 1.02, -1.939], [-1.56, 1.48, -1.92]);
    this.screen = new LiveCanvas(this.root, 360, 232, 0.645, 0.416, [-1.905, 1.251, -1.913]);
    fixedSign(this.root, "millLabSign", "VERSUCHSRAUM", [-2.53, 1.60, -2.91], 1.20, 0.20);
    const plan = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.83), new THREE.MeshBasicMaterial({ map: blueprintTex() }));
    plan.position.set(1.59, 1.48, -2.932);
    b(M.darkWood, [0.735, 1.045, -2.994], [2.45, 1.911, -2.94]);
    this.root.add(plan);
    for (let i = 0; i < 5; i++) {
      const x = -2.24 + i * 0.123;
      beam(fixtures, i === 3 ? M.orange : M.gold, [x, 0.959, -1.72], [x, 0.986, -1.72], 0.026);
    }
    line(M.chrome, [-2.27, 0.65, -1.678], [-2.02, 0.65, -1.678], 0.013);
    line(M.chrome, [-1.75, 0.65, -1.678], [-1.49, 0.65, -1.678], 0.013);

    // Two bays of the workbench, with the physical bridge model at the back.
    for (const [a, z] of [[1.14, -2.37], [1.14, -0.14]]) {
      b(M.wood, [a, 0.83, z], [2.98, 0.91, z + 0.75]);
      b(M.darkWood, [a, 0.79, z + 0.70], [2.98, 0.83, z + 0.75]);
      for (const x of [a + 0.10, 2.78]) {
        for (const depth of [z + 0.06, z + 0.61]) {
          b(M.teal, [x, 0.025, depth], [x + 0.07, 0.85, depth + 0.08]);
        }
      }
    }

    const model = new Batch();
    for (const x of [1.56, 2.66]) {
      b(M.chrome, [x - 0.065, 0.913, -1.98], [x + 0.065, 1.085, -1.73]);
      b(M.teal, [x - 0.105, 0.914, -2.04], [x + 0.105, 0.947, -1.69]);
    }
    box(model, M.metal, [1.34, 1.079, -1.96], [2.88, 1.120, -1.74]);
    box(model, M.chrome, [1.35, 1.117, -1.95], [2.87, 1.132, -1.75]);
    for (const z of [-1.953, -1.747]) {
      for (let i = 0; i <= 12; i++) {
        const x = 1.37 + i * 0.124;
        beam(model, M.ink, [x, 1.128, z], [x, 1.191, z], 0.007);
      }
      beam(model, M.ink, [1.37, 1.192, z], [2.86, 1.192, z], 0.008);
      beam(model, M.chrome, [1.37, 1.092, z - 0.025], [2.86, 1.092, z - 0.025], 0.013);
    }
    box(model, M.orange, [2.08, 1.048, -1.72], [2.14, 1.101, -1.59]);
    model.build(this.modelDeck);
    b(M.ink, [1.86, 1.02, -1.62], [2.36, 1.052, -1.57]);
    for (let i = 0; i < 9; i++) {
      const x = 1.88 + i * 0.057;
      b(i === 4 ? M.orange : M.chrome, [x, 1.052, -1.606], [x + 0.007, 1.057, -1.575]);
    }
    this.root.add(this.modelDeck);
    for (let i = 0; i < 7; i++) {
      const mover = new THREE.Group(), parts = new Batch(), shirt = i % 2 ? M.orange : M.teal;
      beam(parts, M.ink, [-0.012, 0, 0], [-0.004, 0.030, 0], 0.004, 6);
      beam(parts, M.ink, [0.012, 0, 0], [0.004, 0.030, 0], 0.004, 6);
      beam(parts, shirt, [0, 0.028, 0], [0, 0.068, 0], 0.015, 8);
      parts.add(new THREE.SphereGeometry(0.019, 10, 7).translate(0, 0.083, 0), M.chrome);
      parts.build(mover);
      this.modelPeople.push(mover);
      this.modelDeck.add(mover);
    }

    // A full-size cutaway, with stout orange casing and a bright piston.
    for (const x of [1.48, 2.65]) {
      b(M.teal, [x - 0.10, 0.91, 0.04], [x + 0.10, 1.06, 0.40]);
      b(M.ink, [x - 0.14, 0.91, 0.012], [x + 0.14, 0.96, 0.43]);
      for (const z of [0.062, 0.384]) beam(fixtures, M.chrome, [x + 0.08, 0.96, z], [x + 0.08, 0.982, z], 0.019, 6);
    }
    line(M.orange, [1.52, 1.135, 0.20], [2.10, 1.135, 0.20], 0.116);
    for (const x of [1.55, 1.68, 2.06, 2.10]) {
      line(M.ink, [x - 0.018, 1.135, 0.20], [x + 0.018, 1.135, 0.20], 0.121);
    }
    b(M.gold, [1.74, 1.099, 0.305], [1.95, 1.153, 0.32]);
    line(M.ink, [2.55, 1.135, 0.20], [2.82, 1.135, 0.20], 0.078);
    line(M.chrome, [2.64, 1.16, 0.13], [2.64, 1.16, 0.27], 0.022);
    const piston = new Batch();
    beam(piston, M.chrome, [1.96, 1.135, 0.20], [2.62, 1.135, 0.20], 0.048, 18);
    beam(piston, M.ink, [2.42, 1.135, 0.20], [2.56, 1.135, 0.20], 0.066, 12);
    piston.build(this.damperPiston);
    this.root.add(this.damperPiston);

    // Small bench-mounted cycle suspension for the analogy.
    const bike = new Batch();
    for (const x of [1.66, 2.40]) {
      bike.add(new THREE.TorusGeometry(0.16, 0.022, 8, 24).translate(x, 1.073, 0.47), M.ink);
      bike.add(new THREE.TorusGeometry(0.135, 0.009, 6, 24).translate(x, 1.073, 0.47), M.chrome);
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;
        beam(bike, M.metal, [x, 1.073, 0.47], [x + Math.cos(angle) * 0.134, 1.073 + Math.sin(angle) * 0.134, 0.47], 0.004, 6);
      }
    }
    for (const [a, z] of [
      [[1.66, 1.073, 0.47], [1.89, 1.342, 0.47]], [[1.66, 1.073, 0.47], [1.96, 1.073, 0.47]],
      [[1.89, 1.342, 0.47], [1.96, 1.073, 0.47]], [[1.90, 1.302, 0.47], [2.29, 1.284, 0.47]],
      [[1.96, 1.073, 0.47], [2.29, 1.284, 0.47]], [[2.28, 1.282, 0.47], [2.40, 1.073, 0.47]],
    ] as [V3, V3][]) beam(bike, M.teal, a, z, 0.018);
    beam(bike, M.gold, [2.31, 1.235, 0.47], [2.36, 1.148, 0.47], 0.027);
    beam(bike, M.chrome, [2.29, 1.27, 0.47], [2.27, 1.40, 0.47], 0.013);
    beam(bike, M.ink, [2.21, 1.406, 0.47], [2.31, 1.406, 0.47], 0.016);
    box(bike, M.ink, [1.81, 1.342, 0.436], [1.95, 1.37, 0.503]);
    bike.build(this.bike);
    this.root.add(this.bike);

    const D = dress(fixtures, glow, this.root);
    D.shelf(-3.74, -2.48, 1.16, -2.87, 36, "jars");
    D.shelf(-0.88, 0.25, 1.76, -2.85, 9, "books");
    D.shelf(-0.88, 0.25, 2.37, -2.85, 7, "jars");
    D.crate(-3.04, 0, -2.30, 0.5, 0.38, 0.45, 0.2);
    D.crate(3.35, 0, -1.80, 0.52, 0.49, 0.50, -0.14);
    D.books(2.77, 0.91, -1.71, 3, 0.2, 38);
    D.papers(1.25, 0.91, -2.19, 4, 0.28, 30);
    D.bottle(2.76, 0.91, -0.02, 1);
    D.jar(2.79, 0.91, 0.47, 0.7, "#b28944");
    D.pipe([-3.77, 0.19, -2.70], [-1.95, 0.19, -2.70], 0.045, "#9d6b43");
    D.pipe([-3.77, 0.34, -2.72], [-1.95, 0.34, -2.72], 0.032, "#9d6b43");
    D.papers(-2.87, 0.002, -1.25, 5, 0.57, 14);

    wall.build(this.root, false);
    fixtures.build(this.root);
    glow.build(this.root, false);
  }

  protected tick(id: number, f: number) {
    this.platform.position.x = platformShift(id, f);
    this.busRig.visible = id === 8;
    this.boot.visible = id === 7;
    const stride = ease.out((f - (FOOT - 20)) / 20);
    const lift = 0.20 * Math.sin(stride * Math.PI) + 0.045 * (1 - stride);
    this.boot.position.set(-0.31 + 0.30 * stride + this.platform.position.x, 0.324 + lift, -0.57);
    this.boot.rotation.z = -(1 - stride) * 0.23;

    const swing = 0.015 + 0.145 * glide((f - SWAY) / Math.max(20, CROWD - SWAY + 17));
    this.modelDeck.position.z = id === 9 ? swing * Math.sin((f - SWAY) * 0.25) : 0;
    this.modelPeople.forEach((person, i) => {
      person.visible = id === 9 && (i < 2 || f >= ONLOOKERS + i * 2);
      person.position.set(1.48 + i * 0.19 + 0.08 * Math.sin(f * 0.042 + i), 1.13, -1.82 + 0.032 * (i % 2));
      person.rotation.z = -0.13 * Math.sin(f * 0.25 + i * 0.30);
    });

    const cycle = Math.max(0, f - ABSORB);
    const damped = Math.cos(cycle * 0.25) * Math.exp(-cycle / 20);
    this.damperPiston.position.x = id === 10 ? -0.145 * (1 - damped) * (1 - ease.out((f - BIKE) / 10)) : 0;
    this.bike.visible = id === 10 && f >= BIKE;
    this.bike.position.y = id === 10 ? -0.05 * (1 - ease.out((f - BIKE) / 7)) : 0;

    const amplitude = id === 6 ? 9 + 25 * ease.out((f - EXAMINE) / 18) : 14;
    const phase = f * 0.24;
    this.screen.redraw(id === 6 ? `${id}:${f}` : "idle", (g) => {
      g.fillStyle = "#183b46";
      g.fillRect(0, 0, 360, 232);
      g.strokeStyle = "#2f5c5d";
      g.lineWidth = 1;
      for (let x = 12; x < 360; x += 24) {
        g.beginPath();
        g.moveTo(x, 11);
        g.lineTo(x, 204);
        g.stroke();
      }
      for (let y = 12; y <= 204; y += 24) {
        g.beginPath();
        g.moveTo(12, y);
        g.lineTo(348, y);
        g.stroke();
      }
      g.strokeStyle = "#8ff1b6";
      g.lineWidth = 4;
      g.beginPath();
      for (let x = 12; x <= 347; x += 3) {
        const y = 108 + Math.sin(x * 0.044 + phase) * amplitude;
        if (x === 12) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
      g.font = "bold 13px monospace";
      g.fillStyle = "#a0cdb0";
      g.fillText("QUERBEWEGUNG    /    ZEIT", 13, 221);
    });
  }

  protected stage(id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);
    if (id === 6) {
      const inspect = f >= EXAMINE;
      const puzzled = f >= WATCH;
      out.places.push(personAt("lab-engineer", ENGINEER, -1.19, -1.39, {
        mode: "stand", facing: -1, expr: puzzled ? "nervous" : "neutral",
        arms: inspect ? ["point", "cheek"] : ["hip", "hang"], look: -0.35,
        headTilt: Math.round(Math.sin(f * 0.14) * 3) - 6, blink: blinkAt(f, 24, [WATCH]), light: L, seed: 24,
      }));
      contact(out, -1.19, 0, -1.39, 0.54);
    }
    if (id === 8) {
      const dx = platformShift(id, f);
      const lean = Math.round(-27 * dx);
      const intent = f >= BALANCE;
      for (const [index, x, z, outfit] of [[0, -0.39, -0.76, WALKER], [1, 0.34, -1.11, ASSISTANT]] as [number, number, number, Outfit][]) {
        const step = Math.sin(f * 0.20 + index * 0.85);
        out.places.push(personAt(`lab-rider-${index}`, outfit, x + dx - 0.062 * step, z, {
          mode: intent ? "stroll" : "stand", phase: q((f % 30) / 30), lift: 29, tilt: lean, headTilt: -lean,
          facing: index === 0 ? -1 : 0, expr: intent ? "nervous" : "neutral", arms: intent ? ["up", "reach"] : ["reach", "hang"],
          blink: blinkAt(f, 35 + index, [BALANCE]), light: L, seed: 35 + index,
        }, undefined, 0.327, false, 0.85));
        contact(out, x + dx, 0.326, z, 0.39);
      }
    }
    return out;
  }
}
