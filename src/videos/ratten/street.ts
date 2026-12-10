// Colonial Hanoi street (shots 1 and 8): cobblestone road, colonial houses with shutters & balconies, trees, streetlamps
// and heavy cast-iron manhole.
// Shot 1 (day): coin rain falls on "Geld", manhole blasts skyward on "tote"/"Ratten" with puff clouds, 6 rats bounce out
// dynamically across the road with coins spinning & stacking up!
// Shot 8 (golden): 5 band-aided tailless rats zig-zag rapidly across camera + center rear-pose rat wags band-aid stub!
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, quad } from "../pigeon/build";
import { cobble, ctex, rep } from "../pigeon/paint";
import { NOINK } from "../pigeon/ink";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, personAt, contact, card, ease, clamp01, q, blinkAt, LEAD } from "../../lib/room";
import { CLERK, drawBadge, drawCoin, drawPuff, drawRat, drawSpark } from "./draw";
import { addSky, arc3, skyTex } from "./common";
import { A, PSHOTS, beat } from "./shots";

const S1 = A(1), GELD = beat(1, "Geld"), TOTE = beat(1, "tote"), RATTEN = beat(1, "Ratten"), ZUECH = beat(1, "züchtete"), MEHR = beat(1, "mehr");
const S8 = A(8), UEBERALL = beat(8, "Überall"), FLITZ = beat(8, "flitzen"), FEHLT = beat(8, "fehlt"), SCHWANZ = beat(8, "Schwanz");

const CAMS: Record<number, ShotCam> = {
  1: {
    keys: [
      { f: S1, pos: [0.3, 1.62, 2.75], look: [0.0, 0.72, -0.9], fov: 46 },
      { f: RATTEN - 4, dur: 12, pos: [0.08, 1.44, 2.25], look: [0.0, 0.66, -0.85], fov: 45 },
      { f: ZUECH, dur: 16, pos: [-0.15, 1.56, 2.65], look: [0.0, 0.74, -0.95], fov: 47 },
    ],
    creep: 0.001,
    punch: [GELD, RATTEN, MEHR],
    kicks: [TOTE, RATTEN],
    cInf: [4.5, 5.5, 5],
  },
  8: {
    keys: [
      { f: S8, pos: [-0.25, 1.38, 2.45], look: [0.0, 0.85, -1.2], fov: 46 },
      { f: FLITZ, dur: 14, pos: [0.22, 1.18, 2.05], look: [0.0, 0.75, -1.1], fov: 46 },
      { f: FEHLT - 6, dur: 10, pos: [0.0, 0.96, 1.65], look: [0.0, 0.64, -0.95], fov: 44 },
    ],
    creep: 0.0009,
    kicks: [FEHLT, SCHWANZ],
    punch: [SCHWANZ],
    cInf: [5, 6, 7],
  },
};
export const streetCam = camOf(CAMS, PSHOTS);
export const streetDof = dofOf(CAMS);

const facadeTex = (bg: string, shutter: string) =>
  ctex(`rtFac_${bg}_${shutter}`, 512, 512, (g, r) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.09)" : "rgba(90,60,40,0.07)";
      g.fillRect(r() * 512, r() * 512, 24 + r() * 40, 10 + r() * 14);
    }
    for (const y of [70, 290]) {
      for (const x of [70, 210, 350]) {
        g.fillStyle = "#5a3d2b";
        g.fillRect(x - 6, y - 6, 98, 132);
        g.fillStyle = "#2b3248";
        g.fillRect(x + 4, y + 4, 78, 112);
        g.fillStyle = shutter;
        g.fillRect(x - 24, y, 24, 120);
        g.fillRect(x + 86, y, 24, 120);
      }
    }
  });

const manholeTex = () =>
  ctex("rtManhole", 256, 256, (g) => {
    g.fillStyle = "#4d525c";
    g.beginPath();
    g.arc(128, 128, 122, 0, 7);
    g.fill();
    g.strokeStyle = "#262430";
    g.lineWidth = 10;
    g.stroke();
    for (const r of [42, 82]) {
      g.lineWidth = 5;
      g.beginPath();
      g.arc(128, 128, r, 0, 7);
      g.stroke();
    }
  });

export class StreetWorld extends RoomWorld {
  private lid: THREE.Mesh;
  private skyMat: THREE.MeshBasicMaterial;
  private lamps: THREE.MeshBasicMaterial[] = [];

  constructor(_kit: Kit) {
    super(streetCam, PSHOTS);
    for (const id of [1, 8]) this.seedSun(id, 130, 32);
    this.dust = false;

    const R = this.root, gnd = new Batch(), houses = new Batch(), props = new Batch();
    this.skyMat = addSky(R, "day", -24, 48, 28);

    const M = {
      road: lam("rtRoad", () => ({ map: rep(cobble(), 5, 9) })),
      curb: lam("rtCurb", () => ({ color: "#dfd3b8" })),
      walk: lam("rtWalk", () => ({ color: "#e5cfb0" })),
      darkPit: lam("rtPit", () => ({ color: "#1c1824" })),
      lid: lam("rtLid", () => ({ map: manholeTex() })),
      facY: lam("rtFacY", () => ({ map: facadeTex("#f3d27a", "#3d7a5a") })),
      facC: lam("rtFacC", () => ({ map: facadeTex("#f4e8ce", "#3b6288") })),
      facP: lam("rtFacP", () => ({ map: facadeTex("#e89a78", "#50785a") })),
      roof: lam("rtRoof", () => ({ color: "#c45139" })),
      iron: lam("rtIron", () => ({ color: "#2d323c" })),
      trunk: lam("rtTrunk", () => ({ color: "#7d5134" })),
      leaf: lam("rtLeaf", () => ({ color: "#589e48" })),
      leafL: lam("rtLeafL", () => ({ color: "#73b856" })),
      crate: lam("rtCrate", () => ({ color: "#b57a42" })),
    };

    gnd.add(quad(V(-2.4, 0, 6), V(2.4, 0, 6), V(2.4, 0, -20), V(-2.4, 0, -20), 1, 1), M.road);
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -7.5 : 2.35, x1 = s < 0 ? -2.35 : 7.5;
      gnd.add(boxGeo(V(x0, 0, -20), V(x1, 0.14, 6)), M.walk);
      props.add(boxGeo(V(s < 0 ? -2.5 : 2.3, 0, -20), V(s < 0 ? -2.3 : 2.5, 0.16, 6)), M.curb);
    }

    const hole = new THREE.CylinderGeometry(0.46, 0.46, 0.04, 24);
    hole.translate(0, 0.005, -0.75);
    gnd.add(hole, M.darkPit);
    const rim = new THREE.TorusGeometry(0.48, 0.05, 8, 24);
    rim.rotateX(Math.PI / 2);
    rim.translate(0, 0.025, -0.75);
    props.add(rim, M.iron);

    const lidGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.05, 24);
    this.lid = new THREE.Mesh(lidGeo, M.lid);
    this.lid.position.set(0, 0.04, -0.75);
    this.lid.castShadow = true;
    R.add(this.lid);

    const specs = [
      [-6.5, -2.5, -4.8, 0.4, M.facY, 4.4],
      [-6.5, -2.5, -10.8, -5.2, M.facC, 4.8],
      [2.5, 6.5, -4.8, 0.5, M.facP, 4.5],
      [2.5, 6.5, -10.8, -5.2, M.facY, 4.6],
      [-4.2, 4.2, -17.5, -13.2, M.facC, 5.2],
    ] as const;
    for (const [x0, x1, z0, z1, m, h] of specs) {
      houses.add(boxGeo(V(x0, 0.14, z0), V(x1, h, z1)), m);
      houses.add(boxGeo(V(x0 - 0.18, h, z0 - 0.18), V(x1 + 0.18, h + 0.55, z1 + 0.18)), M.roof);
      props.add(boxGeo(V(x0 < 0 ? x1 : x0 - 0.55, 2.35, z0 + 0.2), V(x0 < 0 ? x1 + 0.55 : x0, 2.48, z1 - 0.2)), M.roof);
    }

    for (const [x, z] of [[-2.05, -2.6], [2.05, -3.2], [-2.05, -8.5], [2.05, -9.0]]) {
      const post = new THREE.CylinderGeometry(0.05, 0.08, 2.9, 10);
      post.translate(x, 1.5, z);
      props.add(post, M.iron);
      const gm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.38, 0.8) });
      this.lamps.push(gm);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), gm);
      globe.position.set(x, 3.05, z);
      globe.layers.set(NOINK);
      R.add(globe);
    }

    for (const [tx, tz, s] of [[-2.15, -5.6, 1.0], [2.25, -6.2, 1.15], [-1.9, -12.2, 1.2], [2.1, -12.4, 1.0]]) {
      const tr = new THREE.CylinderGeometry(0.11 * s, 0.15 * s, 1.8 * s, 10);
      tr.translate(tx, 0.9 * s, tz);
      props.add(tr, M.trunk);
      for (const [dx, dy, dz, r] of [[0, 2.1, 0, 0.72], [-0.4, 1.85, 0.2, 0.52], [0.42, 1.9, -0.1, 0.5]] as const) {
        const cr = new THREE.IcosahedronGeometry(r * s, 1);
        cr.translate(tx + dx * s, dy * s, tz + dz * s);
        props.add(cr, dy > 2 ? M.leafL : M.leaf);
      }
    }

    const bld = new THREE.CylinderGeometry(0.11, 0.13, 0.85, 12);
    bld.translate(-1.35, 0.42, 1.35);
    props.add(bld, M.iron);
    props.add(boxGeo(V(1.05, 0.14, 0.9), V(1.65, 0.62, 1.45)), M.crate);

    gnd.build(R, false);
    houses.build(R, true);
    props.build(R, true);
  }

  protected tick(id: number, f: number) {
    this.skyMat.map = skyTex(id === 8 ? "golden" : "day");
    const glow = id === 8 ? new THREE.Color(1.9, 1.45, 0.78) : new THREE.Color(1.1, 1.05, 0.95);
    this.lamps.forEach((m) => m.color.copy(glow));

    if (id === 1) {
      // Manhole rattles before popping, then launches off in an arc and lands tilted beside pit
      const rumble = f < TOTE - 2 ? Math.sin(f * 1.4) * 0.03 * clamp01((f - S1) / 14) : 0;
      const u = clamp01((f - (TOTE - 4)) / 14);
      const lift = ease.back(u, 1.8);
      this.lid.position.set(0.58 * u, 0.04 + 0.65 * Math.sin(Math.min(1, u) * Math.PI * 0.72) + rumble, -0.75 - 0.15 * u);
      this.lid.rotation.set(0.55 * lift, u * 0.8, -0.45 * lift + rumble * 2);
    } else {
      this.lid.position.set(0, 0.04, -0.75);
      this.lid.rotation.set(0, 0, 0);
    }
  }

  protected stage(id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);

    if (id === 1) {
      // Raining spinning 1-cent coins on "Geld"!
      if (f >= GELD - 4) {
        const spin = Math.round(Math.cos(f * 0.28) * 10) / 10;
        for (let k = 0; k < 4; k++) {
          const cu = clamp01((f - (GELD - 4 + k * 4)) / 14);
          const cy = 2.0 - (1.72 - k * 0.14) * ease.spring(cu, 2.0, 5.5);
          card(out, `c1_${spin}`, 200, 200, drawCoin("1¢", spin), -0.56 + (k % 2) * 0.08, cy, -0.68, 0.28, false, (k - 1.5) * 0.12);
        }
      }

      // Dust puffs as manhole opens on "tote"/"Ratten"
      if (f >= TOTE - 4 && f < TOTE + 20) {
        const pu = clamp01((f - (TOTE - 4)) / 22);
        for (const s of [-1, 1]) {
          card(out, `pf1_${s}`, 200, 140, drawPuff(s + 3), s * (0.28 + pu * 0.45), 0.18 + pu * 0.42, -0.65, 0.42 * (1 - 0.4 * pu));
        }
      }

      // Hero rat pops up out of manhole holding coin, then 6 rats hop out dynamically on "züchtete"/"mehr"
      const rU = clamp01((f - (RATTEN - 8)) / 12);
      if (rU > 0.01) {
        const pos = arc3([0, 0.02, -0.75], [0, 0.24, -0.72], 0.26, ease.out(rU));
        const st = Math.round(Math.sin(f * 0.4) * 14);
        card(out, `r1_h_${st}`, 320, 240, drawRat({ tail: "curly", expr: "smug", coin: true, stride: st }), pos[0], pos[1], pos[2], 0.72);
      }

      const zU = clamp01((f - (ZUECH - 6)) / 18);
      if (zU > 0.01) {
        const targets: [number, number, number][] = [
          [-0.88, 0.16, -1.2], [0.85, 0.16, -1.15], [-0.52, 0.16, -2.0],
          [0.52, 0.16, -2.1], [-0.15, 0.16, -1.55], [0.28, 0.16, -1.45],
        ];
        const n = f >= MEHR - 6 ? 6 : Math.max(1, Math.round(zU * 4));
        for (let i = 0; i < n; i++) {
          const hopU = clamp01((f - (ZUECH - 6 + i * 4)) / 18);
          const p = arc3([0, 0.12, -0.75], targets[i], 0.35 + (i % 2) * 0.12, ease.out(hopU));
          const idleHop = Math.abs(Math.sin(f * 0.32 + i * 1.4)) * 0.08;
          const st = Math.round(Math.sin(f * 0.45 + i) * 16);
          card(out, `r1_m_${i % 2}_${st}`, 320, 240, drawRat({ tail: "curly", pose: "scurry", expr: "smug", stride: st }),
            p[0], p[1] + idleHop, p[2], 0.45, i % 2 === 1);
        }
      }
      return out;
    }

    // Shot 8 (golden): "Überall flitzen kerngesunde Ratten herum, nur fehlt bei jeder der Schwanz."
    // 4 tailless band-aided rats dart smoothly left-right across cobblestone road + background clerk shocks
    out.places.push(
      personAt("CLERK8", CLERK, -0.58, -2.1, {
        mode: "stand",
        expr: "shock",
        facing: 1,
        look: 0.45,
        blink: blinkAt(f, 9),
        arms: ["cheek", "cheek"],
        headTilt: Math.round(Math.sin(f * 0.35) * 4),
        light: L,
        seed: 12,
      }),
    );
    contact(out, -0.58, 0, -2.1, 0.56);

    const runPhase = clamp01((f - (S8 - 4)) / 58);
    const paths: [[number, number], [number, number], number, boolean][] = [
      [[-1.3, -0.65], [1.25, -0.8], 0.46, false],
      [[1.3, -1.25], [-1.3, -1.1], 0.44, true],
      [[-1.1, -1.65], [1.1, -1.65], 0.4, false],
      [[1.05, -0.55], [-1.05, -0.55], 0.42, true],
    ];
    paths.forEach(([a, b, w, mir], idx) => {
      const p = clamp01(runPhase * 1.3 - idx * 0.12);
      const x = a[0] + (b[0] - a[0]) * p;
      const z = a[1] + (b[1] - a[1]) * p;
      const bounce = Math.abs(Math.sin(f * 0.42 + idx * 1.7)) * 0.12;
      const st = Math.round(Math.sin(f * 0.55 + idx) * 18);
      card(out, `r8_zig_${idx}_${st}`, 320, 240, drawRat({ tail: "none", pose: "scurry", expr: "smug", stride: st }),
        x, 0.16 + bounce, z, w, mir);
    });

    // Center hero rat leaps onto center camera mark & turns proudly showing its rear band-aid stub on "fehlt"/"Schwanz"!
    const heroU = clamp01((f - (FEHLT - 10)) / 14);
    if (heroU > 0.01) {
      const p = arc3([-0.9, 0.16, -0.85], [0.02, 0.2, -0.65], 0.32, ease.back(heroU, 1.5));
      const rear = f >= FEHLT - LEAD;
      const wag = rear ? Math.sin(f * 0.55) * 0.14 : 0;
      card(out, rear ? "r8_rear" : "r8_front", 320, 240,
        drawRat({ tail: "none", pose: rear ? "rear" : "scurry", expr: "smug" }), p[0], p[1], p[2], 0.58, false, wag);
      if (f >= SCHWANZ - LEAD) {
        const sp = (f >> 1) % 3;
        card(out, `r8_sp_${sp}`, 160, 160, drawSpark(sp), 0.12, 0.44, -0.55, 0.24, false, f * 0.3);
        card(out, "r8_badge", 320, 220, drawBadge("WEG!", "#ffe24a"), 0.02, 0.72, -0.6, 0.42 * Math.max(0.1, ease.back((f - (SCHWANZ - LEAD)) / 6, 2.2)));
      }
    }
    return out;
  }
}
