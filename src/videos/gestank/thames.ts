// Thames embankment below Westminster / Big Ben (shots 1 and 3): flowing brown river, stone embankment wall,
// iron drainage pipe pouring waste, Westminster palace towers, billowing green stink, and thermometer heatwave.
// Shot 1 (day): Brown river ripples past Westminster; waste splashes from pipe, MPs gag by stone railing ("IGITT!").
// Shot 3 (golden): Sun blazes hot above, wall thermometer spikes crimson to burst while brown river boils with bubbles.
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, quad } from "../pigeon/build";
import { ctex, rep } from "../pigeon/paint";
import { NOINK } from "../pigeon/ink";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, personAt, contact, card, ease, clamp01, q, blinkAt, LEAD } from "../../lib/room";
import { MP, MP_ALT, BADGES, drawBadge, drawBubble, drawPuff, drawSpark, drawStink, drawThermo } from "./draw";
import { addSky, arc3, skyTex, thamesWaterTex } from "./common";
import { A, PSHOTS, beat } from "./shots";
import { dress } from "../../lib/dress";

const S1 = A(1), KANAELE = beat(1, "Abwasserkanäle"), PARL = beat(1, "Parlament"), GESTANK = beat(1, "Gestank");
const S3 = A(3), HITZE = beat(3, "Hitzewelle"), BRAUNE = beat(3, "braune"), BRODELN = beat(3, "brodeln");

// Single-direction smooth camera pushes (never left -> right -> left zig-zags!)
const CAMS: Record<number, ShotCam> = {
  1: {
    keys: [
      { f: S1, pos: [0.35, 1.56, 2.75], look: [0.0, 1.02, -1.6], fov: 46 },
      { f: PARL - 8, dur: 16, pos: [0.16, 1.5, 2.35], look: [0.0, 1.12, -1.75], fov: 45 },
      { f: GESTANK - 6, dur: 14, pos: [0.04, 1.48, 2.08], look: [0.0, 1.16, -1.85], fov: 44 },
    ],
    creep: 0.0009,
    punch: [KANAELE, GESTANK],
    kicks: [GESTANK],
    cInf: [5, 6, 7],
  },
  3: {
    keys: [
      { f: S3, pos: [-0.24, 1.46, 2.55], look: [0.0, 1.08, -1.5], fov: 46 },
      { f: HITZE - 4, dur: 14, pos: [-0.08, 1.42, 2.28], look: [0.0, 1.12, -1.5], fov: 46 },
      { f: BRODELN - 8, dur: 12, pos: [0.04, 1.38, 2.04], look: [0.0, 1.06, -1.45], fov: 45 },
    ],
    creep: 0.0009,
    punch: [BRAUNE, BRODELN],
    kicks: [BRODELN],
    cInf: [5, 5.5, 6.5],
  },
};
export const thamesCam = camOf(CAMS, PSHOTS);
export const thamesDof = dofOf(CAMS);

const clockDialTex = () =>
  ctex("gsBigBen", 200, 200, (g) => {
    g.fillStyle = "#fff8df";
    g.beginPath();
    g.arc(100, 100, 92, 0, 7);
    g.fill();
    g.strokeStyle = "#3a2e28";
    g.lineWidth = 10;
    g.stroke();
    g.strokeStyle = "#2b242c";
    g.lineWidth = 8;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(100, 100);
    g.lineTo(100, 42);
    g.moveTo(100, 100);
    g.lineTo(148, 110);
    g.stroke();
  });

const palaceTex = () =>
  ctex("gsThPalT", 256, 256, (g) => {
    g.fillStyle = "#d5b978";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#b59656";
    for (const y of [76, 158]) g.fillRect(0, y, 256, 10);
    g.fillStyle = "#48424d";
    for (let row = 0; row < 2; row++) {
      const y = row === 0 ? 22 : 104;
      for (let col = 0; col < 5; col++) {
        const x = 16 + col * 48;
        g.beginPath();
        g.arc(x + 12, y + 12, 12, Math.PI, 0);
        g.lineTo(x + 24, y + 42);
        g.lineTo(x, y + 42);
        g.closePath();
        g.fill();
      }
    }
  });

export class ThamesWorld extends RoomWorld {
  private skyMat: THREE.MeshBasicMaterial;
  private riverTex: THREE.Texture;
  private sunDisc: THREE.Mesh;

  constructor(_kit: Kit) {
    super(thamesCam, PSHOTS);
    for (const id of [1, 3]) this.seedSun(id, 128, 30);
    this.dust = false;

    const R = this.root, gnd = new Batch(), props = new Batch();
    this.skyMat = addSky(R, "day", -24, 48, 28);
    this.riverTex = rep(thamesWaterTex(), 3, 5);

    const M = {
      river: lam("gsThRiv", () => ({ map: this.riverTex })),
      stone: lam("gsThStone", () => ({ color: "#c2b698" })),
      stoneD: lam("gsThStoneD", () => ({ color: "#8c826a" })),
      palace: lam("gsThPal", () => ({ map: rep(palaceTex(), 3, 2) })),
      tower: lam("gsThTow", () => ({ map: palaceTex() })),
      roof: lam("gsThRoof", () => ({ color: "#4d5669" })),
      iron: lam("gsThIron", () => ({ color: "#343a44" })),
      clock: lam("gsThClk", () => ({ map: clockDialTex() })),
      copper: lam("gsThCop", () => ({ color: "#4e606b" })),
    };

    // Murky Thames foreground + Embankment parapet wall & paved promenade behind
    gnd.add(quad(V(-9, 0.16, 4), V(9, 0.16, 4), V(9, 0.16, -2.1), V(-9, 0.16, -2.1), 1, 1), M.river);
    props.add(boxGeo(V(-9, 0, -2.2), V(9, 0.88, -1.95)), M.stoneD);
    props.add(boxGeo(V(-9, 0.88, -2.26), V(9, 1.0, -1.88)), M.stone);
    props.add(boxGeo(V(-9, 0, -6.5), V(9, 0.5, -2.2)), M.stone);

    // Big iron sewer discharge pipe jutting through stone embankment into river!
    const pipe = new THREE.CylinderGeometry(0.18, 0.18, 0.7, 16);
    pipe.rotateX(Math.PI / 2);
    pipe.translate(-0.78, 0.48, -1.78);
    props.add(pipe, M.copper);

    // Background Westminster Palace & Big Ben framed cleanly with open sky above
    props.add(boxGeo(V(-2.8, 0.5, -5.6), V(0.75, 2.05, -4.4)), M.palace);
    props.add(boxGeo(V(-2.9, 2.05, -5.7), V(0.85, 2.34, -4.3)), M.roof);
    props.add(boxGeo(V(0.72, 0.5, -5.5), V(1.38, 3.15, -4.5)), M.tower);
    props.add(boxGeo(V(0.65, 3.15, -5.6), V(1.45, 3.65, -4.4)), M.roof);
    const clk = new THREE.CircleGeometry(0.28, 20);
    clk.translate(1.05, 2.75, -4.48);
    props.add(clk, M.clock);

    // Embankment lamp posts left/right cleanly away from center ray
    for (const lx of [-2.4, 2.6]) {
      const post = new THREE.CylinderGeometry(0.05, 0.08, 2.3, 10);
      post.translate(lx, 1.65, -2.1);
      props.add(post, M.iron);
    }

    // Heatwave sun disc high in open upper sky (grows blazing orange during shot 3!)
    this.sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.85, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.5, 0.6) }),
    );
    this.sunDisc.position.set(0.15, 2.55, -8.5);
    this.sunDisc.layers.set(NOINK);
    R.add(this.sunDisc);

    const dg = new Batch();
    const D = dress(props, dg, R);
    // river full of rubbish, lamps on the embankment, cargo on the promenade, lit palace windows
    D.barrel(-0.95, 0.1, -0.9, 0.9, true, 0.6);
    D.barrel(1.45, 0.1, -1.4, 0.8, true, -0.4);
    D.crate(0.9, 0.06, -0.35, 0.45, 0.3, 0.4, 0.5);
    D.sack(0.4, 0.02, -1.35, 0.8, 0.7);
    D.bottle(-0.35, 0.12, -0.15, 1); D.bottle(-1.4, 0.12, 0.4, 2);
    D.papers(0.1, 0.17, 0.6, 4, 1.2, 3);
    D.gasLamp(-1.15, 1.0, -2.07, 1.7, 1.6);
    D.gasLamp(1.3, 1.0, -2.07, 1.7, 1.6);
    D.rope(0.75, 1.0, -2.07, 0.7);
    D.rat(-0.55, 1.0, -2.02, 0.3, 1.1);
    D.crate(-1.65, 0.5, -3.0, 0.55, 0.45, 0.5, 0.2); D.crate(-1.6, 0.95, -3.0, 0.4, 0.35, 0.4, -0.3);
    D.barrel(1.85, 0.5, -3.1); D.barrel(2.3, 0.5, -3.3, 0.95);
    D.sack(-1.2, 0.5, -3.25); D.sack(-1.0, 0.5, -3.45, 0.9, 1.2);
    for (const [i, x] of [-2.5, -2.0, -1.5, -1.0, -0.5, 0.0, 0.5].entries()) for (const y of [0.85, 1.45]) D.window(x, y, -4.38, 0.22, 0.38, (i + (y > 1 ? 1 : 0)) % 3 === 0);
    dg.build(R, false);
    gnd.build(R, false);
    props.build(R, true);
  }

  protected tick(id: number, f: number) {
    this.skyMat.map = skyTex(id === 3 ? "golden" : "day");
    // Scroll brown murky water continually left-to-right + gently vertically
    this.riverTex.offset.x = (f * 0.012) % 1;
    this.riverTex.offset.y = (Math.sin(f * 0.08) * 0.03) % 1;
    const sunS = id === 3 ? 1.0 + 0.65 * ease.out(clamp01((f - (HITZE - 6)) / 18)) : 0.85;
    this.sunDisc.scale.set(sunS, sunS, 1);
  }

  protected stage(id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);

    if (id === 1) {
      const shock = f >= PARL - LEAD;
      const gagged = f >= GESTANK - LEAD;
      out.places.push(
        personAt("MP1", MP, 0.24, -2.35, {
          mode: "stand",
          expr: gagged ? "pained" : shock ? "shock" : "nervous",
          facing: -1,
          look: -0.4,
          blink: !gagged && blinkAt(f, 2),
          arms: gagged ? ["cheek", "cheek"] : shock ? ["cheek", "hip"] : ["hip", "hip"],
          headTilt: gagged ? -10 : Math.round(Math.sin(f * 0.25) * 3),
          light: L,
          seed: 4,
        }),
      );
      out.places.push(
        personAt("MP1b", MP_ALT, -0.38, -2.55, {
          mode: "stand",
          expr: gagged ? "shock" : "pained",
          facing: 1,
          look: 0.3,
          blink: blinkAt(f, 7),
          arms: gagged ? ["up", "cheek"] : ["hip", "hip"],
          headTilt: gagged ? 8 : Math.round(Math.cos(f * 0.22) * 3),
          light: L,
          seed: 9,
        }),
      );
      contact(out, 0.24, 0.5, -2.35, 0.5);
      contact(out, -0.38, 0.5, -2.55, 0.48);

      // Continuous dirty splats & bubbles spilling out of the iron sewer pipe into river
      const streamU = (f % 18) / 18;
      const splashPos = arc3([-0.78, 0.48, -1.45], [-0.42, 0.18, -1.15], 0.12, streamU);
      card(out, `th_sp_${f % 3}`, 200, 140, drawPuff(f % 4, "#8a6e3e"), splashPos[0], splashPos[1], splashPos[2], 0.34);

      const b1 = Math.abs(Math.sin(f * 0.22)) * 0.14;
      card(out, "th_bub1", 220, 200, drawBubble(f >> 2, true), -0.15, 0.24 + b1, -0.95, 0.32);
      card(out, "th_bub2", 220, 200, drawBubble((f + 5) >> 2, true), 0.45, 0.22 + (0.14 - b1), -0.75, 0.28);

      // Stink clouds curl upward right into Westminster MPs' faces!
      const rise = clamp01((f - (KANAELE - 6)) / 24);
      if (rise > 0.01) {
        const ph = (f % 16) / 16;
        const sy = 0.42 + rise * 0.85;
        card(out, `th_st_${Math.floor(ph * 4)}`, 260, 340, drawStink(ph), -0.1, sy, -1.55, 0.52);
        if (gagged) {
          const bs = Math.max(0.1, ease.back((f - (GESTANK - LEAD)) / 7, 2.2));
          if (BADGES) card(out, "th_igitt", 320, 220, drawBadge("IGITT!", "#97cf48"), -0.04, 2.15, -2.15, 0.54 * bs);
        }
      }
      return out;
    }

    // Shot 3 (golden): heatwave spikes thermometer past max -> boiling green cauldron bubbles!
    const fill = clamp01((f - (S3 + 4)) / Math.max(12, BRODELN - S3 - 6)) * 1.08;
    const fq = Math.round(fill * 12) / 12;
    card(out, `th_therm_${fq}`, 180, 360, drawThermo(fq), -0.44, 1.56, -1.7, 0.44);

    if (f >= BRODELN - LEAD) {
      const sp = (f >> 1) % 3;
      card(out, `th3_sp_${sp}`, 160, 160, drawSpark(sp), -0.44, 1.98, -1.62, 0.34, false, f * 0.35);
    }

    // 4 boiling bubbles & dense stink plumes across the river foreground
    const bubbleCount = f >= BRAUNE - LEAD ? 5 : 2;
    for (let k = 0; k < bubbleCount; k++) {
      const bx = -0.65 + k * 0.36;
      const by = 0.26 + Math.abs(Math.sin(f * 0.3 + k * 1.4)) * 0.28;
      card(out, `th3_b_${k % 2}`, 220, 200, drawBubble(k + (f >> 2), true), bx, by, -0.8 - (k % 2) * 0.35, 0.36);
    }
    const ph = (f % 16) / 16;
    for (let s = 0; s < 3; s++) {
      const sy = 0.65 + ((f * 0.02 + s * 0.33) % 1) * 0.72;
      card(out, `th3_st_${Math.floor(ph * 4)}`, 260, 340, drawStink(ph), -0.2 + s * 0.36, sy, -1.2, 0.46);
    }
    return out;
  }
}
