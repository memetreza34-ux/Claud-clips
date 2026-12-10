// Broad Street Soho cobblestone square & cast-iron water pump (shots 4 and 13):
// Shot 4 (day): Dr. John Snow pumps brown germ-filled water into a glass & zooms magnifying lens onto blue cholera germs!
// Shot 13 (day): Happy citizen pumps sparkling crystal cyan water while blue germs burst away ("WEG!")!
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, quad } from "../pigeon/build";
import { cobble, ctex, rep } from "../pigeon/paint";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, personAt, contact, card, ease, clamp01, q, blinkAt, LEAD } from "../../lib/room";
import { CITIZEN, DOCTOR, BADGES, drawBadge, drawMagGerm, drawPuff, drawSpark, drawWaterGlass } from "./draw";
import { addSky, arc3, skyTex } from "./common";
import { A, PSHOTS, beat } from "./shots";
import { dress } from "../../lib/dress";

const S4 = A(4), SNOW = beat(4, "Snow"), CHOLERA = beat(4, "Cholera"), WASSER = beat(4, "Wasser");
const S13 = A(13), TRINK = beat(13, "Trinkwasser"), SAUBER = beat(13, "sauber"), SEUCHE = beat(13, "Seuche");

const CAMS: Record<number, ShotCam> = {
  4: {
    keys: [
      { f: S4, pos: [-0.26, 1.54, 2.48], look: [0.0, 1.18, -1.4], fov: 46 },
      { f: SNOW - 4, dur: 12, pos: [-0.12, 1.5, 2.26], look: [0.02, 1.18, -1.35], fov: 46 },
      { f: CHOLERA - 6, dur: 12, pos: [0.0, 1.48, 2.12], look: [0.04, 1.18, -1.3], fov: 45 },
    ],
    creep: 0.0009,
    punch: [CHOLERA, WASSER],
    kicks: [CHOLERA],
    cInf: [5, 5.5, 6.5],
  },
  13: {
    keys: [
      { f: S13, pos: [0.22, 1.52, 2.45], look: [0.0, 1.18, -1.4], fov: 46 },
      { f: SAUBER - 6, dur: 14, pos: [0.1, 1.48, 2.24], look: [0.02, 1.18, -1.35], fov: 46 },
      { f: SEUCHE - 6, dur: 12, pos: [0.02, 1.46, 2.1], look: [0.02, 1.18, -1.32], fov: 45 },
    ],
    creep: 0.0009,
    punch: [SAUBER, SEUCHE],
    kicks: [SAUBER],
    cInf: [5, 6, 6.5],
  },
};
export const pumpCam = camOf(CAMS, PSHOTS);
export const pumpDof = dofOf(CAMS);

const brickTex = (bg: string) =>
  ctex(`gsPmBrick_${bg}`, 512, 512, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 512);
    for (let y = 70; y < 440; y += 170) {
      for (let x = 60; x < 440; x += 145) {
        g.fillStyle = "#efe5cf";
        g.fillRect(x - 6, y - 6, 92, 118);
        g.fillStyle = "#2b3244";
        g.fillRect(x + 4, y + 4, 72, 98);
      }
    }
  });

export class PumpWorld extends RoomWorld {
  private skyMat: THREE.MeshBasicMaterial;
  private handle: THREE.Mesh;

  constructor(_kit: Kit) {
    super(pumpCam, PSHOTS);
    for (const id of [4, 13]) this.seedSun(id, 130, 32);
    this.dust = false;

    const R = this.root, gnd = new Batch(), props = new Batch();
    this.skyMat = addSky(R, "day", -22, 48, 28);

    const M = {
      road: lam("gsPmRd", () => ({ map: rep(cobble(), 5, 7) })),
      walk: lam("gsPmWk", () => ({ color: "#dfd3b8" })),
      fac: lam("gsPmFac", () => ({ map: brickTex("#b86b52") })),
      facB: lam("gsPmFacB", () => ({ map: brickTex("#d9b984") })),
      roof: lam("gsPmRf", () => ({ color: "#4a4e5e" })),
      iron: lam("gsPmIr", () => ({ color: "#2d323c" })),
      wood: lam("gsPmWd", () => ({ color: "#8c5c38" })),
    };

    gnd.add(quad(V(-3.4, 0, 6), V(3.4, 0, 6), V(3.4, 0, -14), V(-3.4, 0, -14), 1, 1), M.road);
    gnd.add(boxGeo(V(-7, 0, -14), V(7, 0.14, -2.0)), M.walk);

    // Soho Victorian brick facades safely behind pump
    props.add(boxGeo(V(-5.5, 0.14, -6.5), V(-0.2, 4.6, -4.4)), M.fac);
    props.add(boxGeo(V(0.1, 0.14, -6.5), V(5.5, 4.8, -4.4)), M.facB);
    props.add(boxGeo(V(-5.6, 4.6, -6.6), V(5.6, 5.2, -4.3)), M.roof);

    // Classic 3D Broad Street cast-iron street pump in right-center (`x=0.35, z=-1.35`)
    const px = 0.36, pz = -1.35;
    const base = new THREE.CylinderGeometry(0.2, 0.24, 0.24, 14);
    base.translate(px, 0.12, pz);
    props.add(base, M.iron);
    const col = new THREE.CylinderGeometry(0.11, 0.13, 1.05, 14);
    col.translate(px, 0.72, pz);
    props.add(col, M.iron);
    const cap = new THREE.SphereGeometry(0.14, 12, 10);
    cap.translate(px, 1.28, pz);
    props.add(cap, M.iron);
    const spout = new THREE.CylinderGeometry(0.04, 0.04, 0.34, 10);
    spout.rotateZ(Math.PI / 2.6);
    spout.translate(px - 0.18, 0.88, pz);
    props.add(spout, M.iron);

    // Wooden trough sitting higher (`y=0..0.56`) so caption at 75% sits cleanly beneath glass!
    props.add(boxGeo(V(px - 0.56, 0, pz - 0.22), V(px - 0.06, 0.56, pz + 0.22)), M.wood);

    // Animated cast-iron pump lever arm (`this.handle`)
    const hGeo = new THREE.BoxGeometry(0.55, 0.06, 0.06);
    hGeo.translate(0.24, 0, 0);
    this.handle = new THREE.Mesh(hGeo, M.iron);
    this.handle.position.set(px + 0.06, 1.08, pz);
    this.handle.castShadow = true;
    R.add(this.handle);

    const dg = new Batch();
    const D = dress(props, dg, R);
    // a lived-in Soho street: windows and doors, a gas lamp, barrels, crates, a cart wheel, buckets, rats
    for (const x of [-2.4, -1.35, 1.0, 2.05]) { D.window(x, 1.0, -4.38, 0.6, 0.95, x === -1.35); D.window(x, 2.45, -4.38, 0.6, 0.85, x === 2.05); }
    props.add(boxGeo(V(-0.75, 0.14, -4.42), V(-0.25, 2.1, -4.36)), lam("gsPmDoor", () => ({ color: "#3a4a3a" })));
    props.add(boxGeo(V(0.35, 0.14, -4.42), V(0.8, 2.1, -4.36)), lam("gsPmDoor2", () => ({ color: "#6a2a2a" })));
    props.add(boxGeo(V(-2.9, 2.1, -4.4), V(-0.9, 2.16, -3.8)), lam("gsPmAwn", () => ({ color: "#b8443a" })));
    D.gasLamp(-1.25, 0.14, -2.4, 2.6, 2.0);
    D.barrel(1.5, 0.14, -3.9); D.barrel(1.95, 0.14, -4.05, 0.95); D.crate(2.45, 0.14, -3.85, 0.5, 0.45, 0.45, 0.2);
    D.sack(-1.7, 0.14, -3.95); D.sack(-1.95, 0.14, -4.1, 0.9, 1.0);
    D.wheel(-2.35, 0.14, -4.3, 0.42);
    D.bucket(0.85, 0, -1.05); D.bucket(-0.8, 0, -1.95, 0.9);
    D.broom(1.2, 0.14, -4.25, 0.18);
    D.rat(-0.9, 0, -0.75, 0.8); D.rat(1.15, 0.14, -3.6, 2.8, 0.9);
    D.papers(0, 0, 0.3, 5, 1.6, 9);
    dg.build(R, false);
    gnd.build(R, false);
    props.build(R, true);
  }

  protected tick(_id: number, f: number) {
    this.skyMat.map = skyTex("day");
    this.handle.rotation.z = -0.25 + Math.sin(f * 0.28) * 0.35;
  }

  protected stage(id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);

    if (id === 4) {
      const warn = f >= CHOLERA - LEAD;
      out.places.push(
        personAt("DOC4", DOCTOR, -0.34, -1.52, {
          mode: "stand",
          expr: warn ? "stern" : "nervous",
          facing: 1,
          look: 0.4,
          blink: blinkAt(f, 3),
          arms: warn ? ["point", "hip"] : ["reach", "hip"],
          headTilt: Math.round(Math.sin(f * 0.22) * 3),
          light: L,
          seed: 6,
        }),
      );
      contact(out, -0.34, 0, -1.52, 0.54);

      // Brown germ-water droplets splash continually out of spout into glass on trough!
      const u = (f % 16) / 16;
      const drop = arc3([0.04, 0.88, -1.35], [0.06, 0.72, -1.28], 0.04, u);
      card(out, `pm4_dr_${f % 2}`, 200, 140, drawPuff(f % 3, "#6d5838"), drop[0], drop[1], drop[2], 0.16);

      // Glass resting cleanly ON top of taller wooden trough (`y = 0.56 + 0.16 = 0.72`)
      const gPh = Math.round(f * 0.3);
      card(out, `pm4_gl_${gPh % 6}`, 240, 260, drawWaterGlass(false, gPh), 0.05, 0.72, -1.25, 0.32);

      // Magnifying glass held/popped cleanly to the RIGHT over spout/glass (`x = 0.32, y = 1.48`, clear of face!)
      if (f >= SNOW - 4) {
        const ms = Math.max(0.15, ease.back((f - (SNOW - 4)) / 8, 2.0));
        const gq = Math.round(Math.sin(f * 0.3) * 4);
        card(out, `pm4_mag_${gq}`, 240, 240, drawMagGerm(f * 0.28), 0.32, 1.48, -1.18, 0.44 * ms);
      }
      if (warn) {
        const bs = Math.max(0.15, ease.back((f - (CHOLERA - LEAD)) / 7, 2.2));
        if (BADGES) card(out, "pm4_ch", 320, 220, drawBadge("CHOLERA!", "#d93a2f", "#ffffff"), 0.04, 1.94, -1.35, 0.5 * bs);
      }
      return out;
    }

    // Shot 13 (day): Sparkling clean blue water pours into glass; cholera germs burst into stars!
    const clean = f >= SAUBER - LEAD;
    const cured = f >= SEUCHE - LEAD;
    out.places.push(
      personAt("CIT13", CITIZEN, -0.34, -1.52, {
        mode: "stand",
        expr: cured ? "laugh" : clean ? "grin" : "smile",
        facing: 1,
        look: 0.4,
        blink: blinkAt(f, 8),
        arms: cured ? ["up", "up"] : ["reach", "hip"],
        light: L,
        seed: 5,
      }),
    );
    contact(out, -0.34, 0, -1.52, 0.54);

    // Sparkling cyan water drops
    const u = (f % 14) / 14;
    const drop = arc3([0.04, 0.88, -1.35], [0.06, 0.72, -1.28], 0.04, u);
    card(out, `pm13_dr_${f % 2}`, 200, 140, drawPuff(f % 3, "#64cdf5"), drop[0], drop[1], drop[2], 0.16);

    // Glass cleanly ON taller wooden trough (`y = 0.72`)
    card(out, clean ? "pm13_gl_clean" : "pm13_gl_dirty", 240, 260, drawWaterGlass(clean, f * 0.2), 0.05, 0.72, -1.25, 0.32);

    if (clean) {
      const sp = (f >> 1) % 3;
      card(out, `pm13_sp_${sp}`, 160, 160, drawSpark(sp), 0.05, 1.0, -1.16, 0.26, false, f * 0.3);
      if (f < SAUBER + 16) {
        const s2 = Math.max(0.15, ease.back((f - (SAUBER - LEAD)) / 7, 2.2));
        if (BADGES) card(out, "pm13_ok", 320, 220, drawBadge("SAUBER!", "#52c46e", "#ffffff"), 0.24, 1.56, -1.22, 0.46 * s2);
      }
    }
    if (cured) {
      const sp = (f >> 1) % 3;
      card(out, `pm13_sp2_${sp}`, 160, 160, drawSpark(sp + 1), -0.06, 1.66, -1.25, 0.26, false, -f * 0.3);
      if (BADGES) card(out, "pm13_weg", 320, 220, drawBadge("GEHEILT!", "#ffe24a"), 0.12, 1.96, -1.3, 0.5);
    }
    return out;
  }
}
