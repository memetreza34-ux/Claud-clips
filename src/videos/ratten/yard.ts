// Moonlit suburban courtyard (shots 10 and 12): deep indigo sky + stars + moon, plank fence, brick shed, stacked ZUCHT boxes.
// Shot 10 (night): side-by-side comparison — left box dead rat + single clinking 1¢ coin; right box live rat + growing coin fountain!
// Shot 12 (night): grinning Catcher clips pink tail with animated snapping scissors -> tail arcs into crate -> band-aided rats boing away!
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, quad } from "../pigeon/build";
import { ctex, grass, planks, rep } from "../pigeon/paint";
import { NOINK } from "../pigeon/ink";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, personAt, contact, card, ease, clamp01, q, blinkAt, LEAD } from "../../lib/room";
import { CATCHER, drawCoin, drawRat, drawScissors, drawSpark, drawTail } from "./draw";
import { addSky, arc3, fxPool } from "./common";
import { A, PSHOTS, beat } from "./shots";

const S10 = A(10), TOTE = beat(10, "Tote"), EINMAL = beat(10, "einmal"), LEBENDE = beat(10, "lebende"), NACHSCHUB = beat(10, "Nachschub");
const S12 = A(12), KUERZTEN = beat(12, "kürzten"), SCHWANZ = beat(12, "Schwanz"), LAUFEN = beat(12, "laufen");

const CAMS: Record<number, ShotCam> = {
  10: {
    keys: [
      { f: S10, pos: [-0.15, 1.54, 2.48], look: [-0.08, 0.96, -1.15], fov: 47 },
      { f: EINMAL - 4, dur: 10, pos: [-0.18, 1.48, 2.3], look: [-0.08, 0.98, -1.15], fov: 46 },
      { f: LEBENDE - 6, dur: 14, pos: [0.12, 1.54, 2.42], look: [0.06, 1.04, -1.15], fov: 47 },
    ],
    creep: 0.0008,
    punch: [EINMAL, LEBENDE, NACHSCHUB],
    cInf: [5, 6, 6],
  },
  12: {
    keys: [
      { f: S12, pos: [-0.22, 1.5, 2.65], look: [-0.02, 1.04, -1.35], fov: 46 },
      { f: SCHWANZ - 6, dur: 12, pos: [0.05, 1.45, 2.45], look: [0.02, 0.98, -1.25], fov: 46 },
      { f: LAUFEN - 6, dur: 12, pos: [0.18, 1.42, 2.58], look: [0.1, 0.92, -1.2], fov: 46 },
    ],
    creep: 0.0008,
    kicks: [SCHWANZ],
    punch: [SCHWANZ, LAUFEN],
    cInf: [5, 5.5, 5.5],
  },
};
export const yardCam = camOf(CAMS, PSHOTS);
export const yardDof = dofOf(CAMS);

const cageTex = () =>
  ctex("rtYardCage", 256, 256, (g) => {
    g.fillStyle = "#8a5a34";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#262834";
    g.fillRect(28, 34, 200, 178);
    g.strokeStyle = "#adb4be";
    g.lineWidth = 6;
    for (let x = 44; x < 224; x += 26) {
      g.beginPath();
      g.moveTo(x, 34);
      g.lineTo(x, 212);
      g.stroke();
    }
    g.fillStyle = "#f2df9a";
    g.fillRect(58, 8, 140, 32);
    g.fillStyle = "#2b2030";
    g.font = "bold 24px Arial Black, sans-serif";
    g.textAlign = "center";
    g.fillText("ZUCHT", 128, 32);
  });

export class YardWorld extends RoomWorld {
  constructor(_kit: Kit) {
    super(yardCam, PSHOTS);
    for (const id of [10, 12]) this.seedSun(id, 130, 34);
    this.dust = false;

    const R = this.root, gnd = new Batch(), props = new Batch();
    addSky(R, "night", -18, 40, 24);

    const M = {
      grass: lam("rtYdGrass", () => ({ map: rep(grass(), 6, 6) })),
      fence: lam("rtYdFence", () => ({ map: rep(planks(), 4, 1) })),
      crate: lam("rtYdCrate", () => ({ color: "#a46a3c" })),
      crateD: lam("rtYdCrateD", () => ({ color: "#6f4324" })),
      cage: lam("rtYdCage", () => ({ map: cageTex() })),
      shed: lam("rtYdShed", () => ({ color: "#6c5244" })),
      roof: lam("rtYdRoof", () => ({ color: "#443a4c" })),
      post: lam("rtYdPost", () => ({ color: "#4e3424" })),
    };

    gnd.add(quad(V(-10, 0, 6), V(10, 0, 6), V(10, 0, -14), V(-10, 0, -14), 1, 1), M.grass);
    props.add(boxGeo(V(-6, 0, -3.55), V(6, 1.55, -3.4)), M.fence);
    for (let x = -5.5; x <= 5.5; x += 2.2) {
      props.add(boxGeo(V(x - 0.08, 0, -3.6), V(x + 0.08, 1.72, -3.32)), M.post);
    }

    props.add(boxGeo(V(1.4, 0, -6.5), V(4.4, 2.35, -3.8)), M.shed);
    props.add(boxGeo(V(1.2, 2.35, -6.7), V(4.6, 2.85, -3.6)), M.roof);
    const warmWin = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.3, 0.65) }));
    warmWin.position.set(2.4, 1.35, -3.79);
    warmWin.layers.set(NOINK);
    R.add(warmWin);

    props.add(boxGeo(V(-0.92, 0, -1.52), V(-0.18, 0.68, -0.78)), M.crate);
    props.add(boxGeo(V(0.18, 0, -1.52), V(0.92, 0.68, -0.78)), M.crate);
    props.add(boxGeo(V(-2.05, 0, -2.5), V(-1.25, 0.72, -1.7)), M.cage);
    props.add(boxGeo(V(-1.95, 0.72, -2.42), V(-1.35, 1.36, -1.8)), M.cage);

    props.add(boxGeo(V(-0.05, 0, -2.75), V(0.05, 2.4, -2.65)), M.post);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.48, 0.8) }));
    bulb.position.set(0, 2.35, -2.6);
    bulb.layers.set(NOINK);
    R.add(bulb);
    props.add(boxGeo(V(-1.5, 0, 0.8), V(-1.25, 0.82, 1.05)), M.crateD);

    gnd.build(R, false);
    props.build(R, true);
  }

  protected stage(id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);
    card(out, "pool|yd", 256, 256, fxPool(0.45), 0, 2.0, -2.55, 2.2, true);

    if (id === 10) {
      // Left crate: knockout rat drops onto crate + single 1¢ coin tumbles once and stops
      if (f >= TOTE - LEAD) {
        const dropU = clamp01((f - (TOTE - LEAD)) / 10);
        const y = 0.85 + (1 - ease.out(dropU)) * 0.35;
        card(out, "dead_r10", 320, 240, drawRat({ tail: "curly", pose: "faint", expr: "x" }), -0.58, y, -1.1, 0.56);
      }
      if (f >= EINMAL - LEAD) {
        const cu = clamp01((f - (EINMAL - LEAD)) / 10);
        const cy = 1.65 - 0.45 * ease.spring(cu, 2.0, 5.5);
        card(out, "coin_one", 200, 200, drawCoin("1¢"), -0.45, cy, -1.05, 0.28);
      }

      // Right crate: lively band-aided rat bounces while a 5-coin tower stacks dynamically from the sky!
      if (f >= LEBENDE - LEAD) {
        const hop = Math.abs(Math.sin(f * 0.3)) * 0.08;
        card(out, "live_r10", 320, 240, drawRat({ tail: "none", pose: "stand", expr: "smug" }), 0.45, 0.86 + hop, -1.1, 0.56);
        for (let k = 0; k < 5; k++) {
          const dropU = clamp01((f - (LEBENDE - LEAD + k * 5)) / 12);
          if (dropU > 0.01) {
            const targetY = 0.82 + k * 0.14;
            const y = 1.9 - (1.9 - targetY) * ease.spring(dropU, 1.8, 5.0);
            const sp = Math.round(Math.cos((f + k * 2) * 0.25) * 10) / 10;
            card(out, `c_tw_${sp}`, 200, 200, drawCoin("1¢", sp), 0.72, y, -1.02, 0.26);
          }
        }
      }
      return out;
    }

    // Shot 12: Animated scissors snip cleanly on "Schwanz" -> pink tail flies in parabola into crate -> band-aided rats hop off!
    const snipped = f >= SCHWANZ - LEAD;
    const freed = f >= LAUFEN - 6;
    out.places.push(
      personAt("CATCH12", CATCHER, -0.48, -1.78, {
        mode: "stand",
        expr: snipped ? "laugh" : "grin",
        facing: 1,
        look: 0.4,
        blink: blinkAt(f, 4),
        arms: snipped ? ["up", "hip"] : ["reach", "hip"],
        light: L,
        seed: 11,
      }),
    );
    contact(out, -0.48, 0, -1.78, 0.56);

    // Animated scissors opening -> snapping shut at "Schwanz"!
    const scU = clamp01((f - (KUERZTEN - 4)) / Math.max(8, SCHWANZ - KUERZTEN + 2));
    const openAngle = snipped ? 0 : Math.max(0, 1 - ease.out(scU) * 0.4) * (0.5 + 0.5 * Math.sin(f * 0.45));
    const qOpen = Math.round(openAngle * 10) / 10;
    if (f >= KUERZTEN - 8 && f < LAUFEN + 10) {
      card(out, `scis_${qOpen}`, 260, 260, drawScissors(qOpen), -0.05, 1.15, -1.05, 0.44, false, -0.2);
    }

    // Spark flash + flying pink tail parabola into catcher's left basket on "Schwanz"!
    if (snipped && f < SCHWANZ + 12) {
      const sp = (f >> 1) % 3;
      card(out, `snip_sp_${sp}`, 160, 160, drawSpark(sp), 0.14, 1.0, -1.0, 0.28, false, f * 0.4);
    }
    if (snipped) {
      const flyU = clamp01((f - (SCHWANZ - LEAD)) / 14);
      const tp = arc3([0.1, 0.96, -1.05], [-0.55, 0.78, -1.15], 0.45, ease.out(flyU));
      card(out, "fly_tail12", 160, 140, drawTail, tp[0], tp[1], tp[2], 0.26, false, flyU * 2.5);
    }

    // Rats get snipped cleanly and boing joyfully rightwards!
    const hopA = freed ? clamp01((f - (LAUFEN - 6)) / 28) : 0;
    const pA = arc3([0.2, 0.86, -1.05], [0.95, 0.86, -1.05], 0.28, hopA);
    const pB = arc3([-0.1, 0.22, -0.58], [0.92, 0.22, -0.58], 0.26, hopA);
    const st = Math.round(Math.sin(f * 0.5) * 16);
    card(out, `r12_a_${st}`, 320, 240, drawRat({ tail: snipped ? "none" : "curly", pose: freed ? "scurry" : "stand", expr: "smug", stride: st }),
      pA[0], pA[1] + Math.abs(Math.sin(f * 0.4)) * (freed ? 0.08 : 0), pA[2], 0.46);
    card(out, `r12_b_${st}`, 320, 240, drawRat({ tail: snipped ? "none" : "curly", pose: "scurry", expr: "smug", stride: -st }),
      pB[0], pB[1] + Math.abs(Math.sin(f * 0.4 + 1.5)) * (freed ? 0.08 : 0), pB[2], 0.44);
    return out;
  }
}
