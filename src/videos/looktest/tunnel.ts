// Shot 3: 3D subterranean cross-section cutaway beneath Milan cobbles (night light + lamp glow + pickaxe digging).
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, quad } from "../pigeon/build";
import { beamHD, cobbleHD, ctex, rep, stoneHD } from "../pigeon/paint";
import { Stage, ShotCam, RoomWorld, blinkAt, camOf, contact, dofOf, floorPool, personSide, card } from "../../lib/room";
import { PSHOTS } from "./shots";
import { HERO_TUNNEL, drawPickaxeDigger, fxDustBurst, fxSparks } from "./draw";

const T_A = PSHOTS[2].a; // 246
const T_B = PSHOTS[2].b; // 367

const CAMS: Record<number, ShotCam> = {
  3: {
    keys: [
      // open on quiet night street above, then smoothly drop into dual cross-section framing (cobbles top + digger below!)
      { f: T_A, pos: [-0.26, 1.25, 7.6], look: [-0.35, 0.7, -0.4], fov: 40, focus: [-0.4, 0.5, -0.5] },
      { f: T_A + 14, dur: 34, pos: [-0.18, -1.05, 7.55], look: [-0.25, -1.28, -0.35], fov: 42, focus: [-0.25, -2.3, -0.15] },
      { f: T_B, pos: [-0.1, -1.22, 7.05], look: [-0.15, -1.48, -0.35], fov: 40, focus: [-0.25, -2.3, -0.15] },
    ],
    creep: 0.0008,
    cInf: [9, 10, 10],
    noArrive: true,
  },
};

export const tunnelCam = camOf(CAMS, PSHOTS);
export const tunnelDof = dofOf(CAMS);

const STRIKES = [297, 312, 326, 345];

const soilTex = (key: string, base: string, band: string) =>
  ctex(key, 512, 512, (g, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 36) {
      g.fillStyle = band;
      g.globalAlpha = 0.22 + r() * 0.14;
      g.fillRect(0, y, 512, 14 + r() * 14);
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 420; i++) {
      g.fillStyle = r() > 0.5 ? "rgba(34,24,20,0.28)" : "rgba(218,186,154,0.16)";
      g.beginPath();
      g.ellipse(r() * 512, r() * 512, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
  });

export class TunnelWorld extends RoomWorld {
  private lanternCore: THREE.Mesh;

  constructor(_kit: Kit) {
    super(tunnelCam, PSHOTS);
    this.addSkyDome({ showSun: false, clouds: false, fogNear: 12, fogFar: 62 });

    const b = new Batch();
    const cob = lam("tunCob", () => ({ map: rep(cobbleHD(), 6, 3) }));
    const curb = lam("tunCurb", () => ({ map: rep(stoneHD("tunStone"), 4, 2) }));
    const topSoil = lam("tunSoil", () => ({ map: rep(soilTex("soilTop", "#5d4334", "#4b3528"), 3, 2) }));
    const clay = lam("tunClay", () => ({ map: rep(soilTex("soilClay", "#7e4d37", "#673d2b"), 3, 2) }));
    const rock = lam("tunRock", () => ({ map: rep(soilTex("soilRock", "#454a58", "#353945"), 3, 2) }));
    const wood = lam("tunWood", () => ({ map: rep(beamHD(), 2, 1) }));
    const facadeCafe = lam("tunCafe", () => ({ color: "#c9744d" }));
    const facadeBank = lam("tunBank", () => ({ map: rep(stoneHD("tunBankSt"), 3, 2) }));
    const iron = lam("tunIron", () => ({ color: "#2d323e" }));
    const brass = lam("tunBrass", () => ({ color: "#d4a442" }));

    // ---- ground surface level (y=0 cobble street & night curbstones) ----
    b.add(quad(V(-7.5, 0, 2.5), V(7.5, 0, 2.5), V(7.5, 0, -5.5), V(-7.5, 0, -5.5), 6, 3.2), cob);
    b.add(boxGeo(V(-7.5, 0, -5.5), V(-1.8, 0.14, 0.8), 2), curb);
    b.add(boxGeo(V(1.6, 0, -5.5), V(7.5, 0.14, 0.8), 2), curb);
    b.add(boxGeo(V(-7.5, 0.14, -5.5), V(-2.4, 3.4, -1.6), 2), facadeCafe);
    b.add(boxGeo(V(1.8, 0.14, -5.5), V(7.5, 3.8, -1.6), 2), facadeBank);
    b.add(new THREE.CylinderGeometry(0.05, 0.08, 2.5, 8).translate(0, 1.25, 0), iron, new THREE.Matrix4().makeTranslation(-1.45, 0.14, -1.2));
    b.add(new THREE.BoxGeometry(0.28, 0.34, 0.28), brass, new THREE.Matrix4().makeTranslation(-1.45, 2.75, -1.2));

    // ---- 3D subterranean cutaway surround (stepped strata ledges at z=0.96/0.93/0.90 so InkPass draws bold strata seams!) ----
    b.add(boxGeo(V(-7.5, -0.14, -2.0), V(7.5, 0.0, 0.98), 2), curb);
    b.add(boxGeo(V(-7.5, -0.6, -2.0), V(7.5, -0.14, 0.94), 2), topSoil);
    b.add(boxGeo(V(-7.5, -1.25, -2.0), V(7.5, -0.6, 0.90), 2), clay);
    b.add(boxGeo(V(-7.5, -5.2, -2.0), V(-3.6, -1.25, 0.90), 2), clay);
    b.add(boxGeo(V(1.75, -5.2, -2.0), V(7.5, -1.25, 0.90), 2), rock);
    // jagged dug dirt shelf at right tunnel wall (x=1.45..1.75)
    b.add(boxGeo(V(1.48, -3.45, -1.4), V(1.76, -1.25, 0.55), 1), rock);
    b.add(boxGeo(V(-3.65, -4.4, -2.0), V(1.85, -3.45, 0.9), 2), rock);
    b.add(quad(V(-3.65, -3.45, -1.85), V(1.8, -3.45, -1.85), V(1.8, -1.25, -1.85), V(-3.65, -1.25, -1.85), 3, 1.5), clay);

    // ---- wide open bay around Hero (pit-props only at -3.1, -1.55, +1.35 so Hero at -0.35 has 100% clear silhouette!) ----
    for (const tx of [-3.1, -1.55, 1.35]) {
      for (const tz of [-1.55, 0.52]) {
        b.add(boxGeo(V(tx - 0.1, -3.45, tz - 0.1), V(tx + 0.1, -1.26, tz + 0.1), 1), wood);
      }
      b.add(boxGeo(V(tx - 0.12, -1.42, -1.65), V(tx + 0.12, -1.24, 0.65), 1), wood);
    }
    b.add(boxGeo(V(-3.3, -3.45, -0.6), V(-2.35, -2.85, 0.25), 1), wood);
    b.add(new THREE.ConeGeometry(0.75, 0.55, 9).translate(0, 0.27, 0), clay, new THREE.Matrix4().makeTranslation(-1.85, -3.45, -0.65));

    // glowing overhead brass mining lantern directly above Hero
    b.add(boxGeo(V(-0.32, -1.62, -0.25), V(-0.28, -1.3, -0.21), 1), iron);
    b.add(new THREE.CylinderGeometry(0.11, 0.14, 0.22, 8), brass, new THREE.Matrix4().makeTranslation(-0.3, -1.7, -0.23));

    // far-edge bokeh rock/beam ONLY on outer left frame edge (>=0.65m off ray)
    b.add(boxGeo(V(-2.75, -4.0, 2.2), V(-2.25, -0.6, 2.55), 1), rock);
    b.build(this.root, false);

    const glowMat = new THREE.MeshBasicMaterial({ color: "#ffe39c" });
    this.lanternCore = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), glowMat);
    this.lanternCore.position.set(-0.3, -1.72, -0.23);
    this.root.add(this.lanternCore);

    const streetGlow = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffd884" }));
    streetGlow.position.set(-1.45, 2.75, -1.2);
    this.root.add(streetGlow);
  }

  protected stage(_id: number, f: number, light: number): Stage {
    const fx: Stage["fx"] = [];
    let impactAmt = 0;
    let strikeSeed = 1;
    let activeHit = false;
    const period = 16;
    const localF = (f - T_A) % period;
    const nearest = STRIKES.find((s) => Math.abs(f - s) <= 9);
    let swingPhase: number;
    if (nearest !== undefined) {
      swingPhase = Math.max(0, Math.min(1, (f - (nearest - 8)) / 15));
      if (f >= nearest - 1 && f <= nearest + 6) {
        activeHit = true;
        impactAmt = 1 - (f - nearest) / 7;
        strikeSeed = nearest;
      }
    } else {
      swingPhase = localF / period;
    }

    const windup = swingPhase < 0.55 ? swingPhase / 0.55 : 1 - (swingPhase - 0.55) / 0.45;
    const handX = 378 + 38 * Math.sin(swingPhase * Math.PI);
    const handY = 475 + 95 * (swingPhase < 0.65 ? swingPhase / 0.65 : 1 - (swingPhase - 0.65) * 1.4);
    const axeAng = -0.95 + 1.48 * Math.pow(swingPhase, 0.85);
    const pose = 0.25 + 0.7 * (1 - windup);

    // Hero stands unobstructed at x=-0.15 right inside open central bay swinging pickaxe at x=1.45 rock face
    const out: Stage = {
      places: [
        personSide(
          "heroTun",
          HERO_TUNNEL,
          [-0.15, -3.45, -0.15],
          {
            mode: "push",
            pose,
            hand: [handX, handY],
            expr: swingPhase > 0.5 && swingPhase < 0.85 ? "stern" : "smile_closed",
            blink: blinkAt(f, 19),
            light,
            seed: 11,
          },
          false,
          0.95,
          (p, so) => drawPickaxeDigger(p, HERO_TUNNEL, so, axeAng),
        ),
      ],
      fx,
    };

    contact(out, -0.15, -3.45, -0.15, 0.9);
    floorPool(out, -0.2, -3.45, -0.18, 3.1, "255,194,104", 0.45);
    floorPool(out, -1.45, 0.0, -1.2, 2.8, "255,214,132", 0.28);

    if (activeHit && impactAmt > 0) {
      const puffW = 0.48 + 0.55 * (1 - impactAmt);
      card(out, `tDust|${strikeSeed}|${Math.round(impactAmt * 4)}`, 128, 128, (p) => fxDustBurst(p, strikeSeed), 0.98, -2.55, 0.08, puffW, true);
      if (impactAmt > 0.45) {
        card(out, `tSpk|${strikeSeed}`, 128, 128, (p) => fxSparks(p, strikeSeed), 1.12, -2.48, 0.16, 0.72, true);
      }
    }
    return out;
  }
}
