// Moonlit Victorian kitchen analogy (shot 11 — "Kennst du das von verdorbener Suppe?"):
// Night-blue checkered floor & plaid tablecloth. Bowl of spoiled green soup rests solidly ON tabletop (`y = 0.88`, never floating!);
// Citizen holds & shakes pink perfume bottle spraying sweet glitter clouds across the bowl — yet a grinning cholera germ still pops up!
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam } from "../pigeon/build";
import { placeProp } from "../pigeon/props";
import { ctex } from "../pigeon/paint";
import { panelTex, plasterTex } from "../pigeon/ptex";
import { NOINK } from "../pigeon/ink";
import { RoomWorld, ShotCam, Stage, camOf, dofOf, roomShell, personAt, contact, card, ease, clamp01, q, blinkAt, LEAD } from "../../lib/room";
import { CITIZEN, BADGES, drawBadge, drawPerfume, drawPuff, drawSoupBowl, drawSpark, drawStink } from "./draw";
import { addClock, addPendant, arc3, skyTex } from "./common";
import { A, PSHOTS, beat } from "./shots";
import { dress } from "../../lib/dress";
import { addLamp } from "../../lib/lamps";

const S11 = A(11), SUPPE = beat(11, "Suppe"), DUFT = beat(11, "Duft"), GESUND = beat(11, "gesund");

const CAMS: Record<number, ShotCam> = {
  11: {
    keys: [
      { f: S11, pos: [-0.14, 1.48, 1.72], look: [0.02, 1.14, -1.3], fov: 46 },
      { f: DUFT - 6, dur: 14, pos: [-0.04, 1.46, 1.54], look: [0.02, 1.14, -1.28], fov: 45 },
      { f: GESUND - 8, dur: 12, pos: [0.02, 1.44, 1.44], look: [0.02, 1.14, -1.28], fov: 45 },
    ],
    creep: 0.0009,
    punch: [SUPPE, GESUND],
    kicks: [GESUND],
    cInf: [5.5, 6.5, 7],
  },
};
export const kitchenCam = camOf(CAMS, PSHOTS);
export const kitchenDof = dofOf(CAMS);

const floorTex = () =>
  ctex("gsKtFl", 512, 512, (g) => {
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        g.fillStyle = (i + j) % 2 ? "#4d6b7c" : "#cad6de";
        g.fillRect(i * 128, j * 128, 128, 128);
      }
    }
  });

const clothTex = () =>
  ctex("gsKtCl", 256, 256, (g) => {
    g.fillStyle = "#fbf4e8";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(196,60,60,0.48)";
    for (let i = 0; i < 256; i += 32) {
      g.fillRect(i, 0, 16, 256);
      g.fillRect(0, i, 256, 16);
    }
  });

export class KitchenWorld extends RoomWorld {
  constructor(kit: Kit) {
    super(kitchenCam, PSHOTS);
    this.seedSun(11, 126, 30);

    const R = this.root, walls = new Batch(), things = new Batch(), glow = new Batch();
    const M = {
      floor: lam("gsKtFl", () => ({ map: floorTex() })),
      low: lam("gsKtLow", () => ({ map: panelTex("#4d7a70") })),
      wall: lam("gsKtWal", () => ({ map: plasterTex("#8fa3bc") })),
      rail: lam("gsKtRl", () => ({ color: "#4d2f22" })),
      ceil: lam("gsKtCl", () => ({ map: plasterTex("#d8dfea") })),
      wood: lam("gsKtWd", () => ({ color: "#784c30" })),
      cloth: lam("gsKtCth", () => ({ map: clothTex() })),
      winF: lam("gsKtWF", () => ({ color: "#e8dfd0" })),
    };

    roomShell(walls, things, M, [[-2.0, -0.7, 1.35, 2.45]], [3.0, 2.4]);
    for (const [a, b] of [
      [V(-2.06, 1.29, -3.04), V(-0.64, 1.37, -2.86)],
      [V(-2.06, 2.42, -3.04), V(-0.64, 2.52, -2.94)],
    ] as const) things.add(boxGeo(a, b), M.winF);

    const view = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: skyTex("night") }));
    view.position.set(-1.35, 1.9, -3.5);
    view.layers.set(NOINK);
    R.add(view);

    addClock(things, walls, 0.85, 2.15, -2.96);

    // Table top sits at `y = 0.78`; props sit cleanly ON `0.78`
    const TX = -0.24, TZ = -1.25;
    things.add(boxGeo(V(TX - 0.56, 0.72, TZ - 0.42), V(TX + 0.56, 0.78, TZ + 0.42)), M.cloth);
    for (const [dx, dz] of [[-0.45, -0.34], [0.45, -0.34], [-0.45, 0.34], [0.45, 0.34]]) {
      things.add(boxGeo(V(TX + dx - 0.03, 0, TZ + dz - 0.03), V(TX + dx + 0.03, 0.72, TZ + dz + 0.03)), M.wood);
    }
    addPendant(things, R, TX, 2.28, TZ, "#d89c2e");

    // Furniture far away from center camera sightline!
    const P = (n: string, x: number, y: number, z: number, h: number, yaw = 0) => placeProp(things, glow, kit, n, x, y, z, { h }, yaw);
    P("chair", TX - 0.86, 0, TZ, 0.92, Math.PI / 2);
    P("pottedPlant", -2.9, 0, -2.55, 1.35);
    P("bookcaseClosedDoors", 2.9, 0, -2.4, 1.75);

    const D = dress(things, glow, R);
    // a poor family's night kitchen: a glowing iron stove, shelves with jars, food and candles on the table
    things.add(boxGeo(V(1.2, 0, -2.95), V(2.1, 0.85, -2.35)), lam("gsKtStove", () => ({ color: "#2e2e36" })));
    things.add(boxGeo(V(1.15, 0.85, -3.0), V(2.15, 0.9, -2.3)), lam("gsKtStoveT", () => ({ color: "#4a4a54" })));
    glow.add(boxGeo(V(1.45, 0.25, -2.34), V(1.85, 0.55, -2.32)), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.1, 0.3) }));
    addLamp(R, [1.65, 0.45, -2.1], { power: 1.6, reach: 2.4, bulb: 0, halo: 0.5, color: "#ff8a3a" });
    D.pipe([1.9, 0.9, -2.7], [1.9, 3.2, -2.7], 0.07, "#2e2e36");
    D.bucket(1.35, 0.9, -2.6, 1.1); D.jar(1.7, 0.9, -2.55, 1.3, "#5a5a62");
    D.shelf(0.25, 1.15, 1.6, -3.0, 2, "jars"); D.shelf(-2.6, -2.1, 1.5, -3.0, 6, "jars");
    D.candle(-0.55, 0.78, -1.05, 0.6); D.candle(-0.48, 0.78, -1.12, 0.0, 0.08);
    D.bottle(0.12, 0.78, -1.45, 1); D.sack(-0.62, 0.78, -1.5, 0.45);
    D.sack(2.4, 0, -2.6); D.sack(2.6, 0, -2.3, 0.9, 1.3);
    D.broom(-2.4, 0, -2.8, -0.15); D.bucket(-1.95, 0, -2.6);
    D.rat(1.0, 0, -1.9, 2.2, 1.0);
    walls.build(R, false);
    things.build(R, true);
    glow.build(R, false);
  }

  protected stage(_id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };
    const L = q(light);

    const spray = f >= DUFT - LEAD;
    const nope = f >= GESUND - LEAD;
    out.places.push(
      personAt("CIT11", CITIZEN, 0.34, -1.48, {
        mode: "stand",
        expr: nope ? "shock" : spray ? "grin" : "pained",
        facing: -1,
        look: -0.65,
        blink: !nope && blinkAt(f, 3),
        arms: spray ? ["reach", "hip"] : ["hip", "hip"],
        headTilt: Math.round(Math.sin(f * 0.25) * 3),
        light: L,
        seed: 5,
      }),
    );
    contact(out, 0.34, 0, -1.48, 0.54);

    // Bowl firmly seated ON tabletop (`y = 0.78`, half-height `0.15` -> center `0.90`)!
    const germPh = Math.round(f * 0.3);
    card(out, `kt_soup_${nope ? 1 : 0}_${germPh % 5}`, 260, 220, drawSoupBowl(nope, f * 0.35), -0.28, 0.91, -1.16, 0.42);

    // Rising green stink above bowl
    const stPh = (f % 16) / 16;
    card(out, `kt_st_${Math.floor(stPh * 4)}`, 260, 340, drawStink(stPh), -0.28, 1.24 + 0.05 * Math.sin(f * 0.25), -1.18, 0.28);

    // Citizen's perfume atomizer held toward bowl (`x = 0.16, y = 1.04`, spraying pink mist clouds across table!)
    card(out, spray ? "kt_pf_on" : "kt_pf_off", 240, 260, drawPerfume(spray), 0.14, 1.06, -1.14, 0.3, false, spray ? 0.14 : 0);
    if (spray) {
      for (let k = 0; k < 3; k++) {
        const u = ((f - (DUFT - LEAD) + k * 5) % 15) / 15;
        const pos = arc3([0.02, 1.1, -1.12], [-0.26, 1.08, -1.14], 0.08, u);
        card(out, `kt_pk_${k % 2}`, 200, 140, drawPuff(k + (f >> 2), "#ffd8f0"), pos[0], pos[1], pos[2], 0.24, true);
      }
    }

    if (nope) {
      const s = Math.max(0.15, ease.back((f - (GESUND - LEAD)) / 7, 2.2));
      if (BADGES) card(out, "kt_no", 320, 220, drawBadge("GIFTIG!", "#d93a2f", "#ffffff"), -0.26, 1.56, -1.12, 0.44 * s);
      const sp = (f >> 1) % 3;
      card(out, `kt_sp_${sp}`, 160, 160, drawSpark(sp), -0.28, 1.28, -1.06, 0.24, false, f * 0.3);
    }
    return out;
  }
}
