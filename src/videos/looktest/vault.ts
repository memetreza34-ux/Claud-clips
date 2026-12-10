// Shot 4: Bank vault floor breach — CU insert on cracked marble + KICK hero reveal flanked by stacked gold bars.
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, quad } from "../pigeon/build";
import { ctex, rep, stoneHD } from "../pigeon/paint";
import { twoTone } from "../pigeon/shade";
import { Stage, ShotCam, RoomWorld, blinkAt, camOf, contact, dofOf, floorPool, personAt } from "../../lib/room";
import { PSHOTS } from "./shots";
import { HERO_VAULT, drawVaultHero, fxDustBurst } from "./draw";

const V_A = PSHOTS[3].a; // 368
const V_B = PSHOTS[3].b; // 486
const BREACH_F = 406; // exact "mitten" impact beat

const CAMS: Record<number, ShotCam> = {
  4: {
    keys: [
      // f=368..379: tight CU Insert on trembling cracked marble slab (blurry gold bars behind)
      { f: V_A, cut: true, pos: [0.46, 0.44, 1.55], look: [0.0, 0.08, -0.05], fov: 27, focus: [0.0, 0.08, -0.05] },
      // f=380..404: rapid creepy push onto widening crack before explosion
      { f: 380, dur: 24, pos: [0.36, 0.36, 1.38], look: [0.0, 0.06, -0.05], fov: 25, focus: [0.0, 0.06, -0.05] },
      // f=406..428: explosive pullout as floor bursts open & Hero leaps out flanked by gold bar racks
      { f: BREACH_F, dur: 22, pos: [0.24, 1.32, 4.48], look: [0.0, 1.15, -0.25], fov: 39, focus: [0.0, 1.15, -0.22] },
      { f: 430, dur: 56, pos: [-0.08, 1.28, 4.18], look: [0.0, 1.18, -0.25], fov: 37.5, focus: [0.0, 1.18, -0.22] },
    ],
    creep: 0.0007,
    kicks: [BREACH_F],
    cInf: [13, 13, 9.5, 9.5],
    noArrive: true,
  },
};

export const vaultCam = camOf(CAMS, PSHOTS);
export const vaultDof = dofOf(CAMS);

const marbleTex = () =>
  ctex("vaultMarble", 512, 512, (g, r) => {
    g.fillStyle = "#ece7dd";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 16; i++) {
      const y = (i / 16) * 512;
      g.strokeStyle = i % 2 ? "rgba(130,142,136,0.22)" : "rgba(176,162,142,0.18)";
      g.lineWidth = 1.5 + r() * 2.5;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(170, y + (r() - 0.5) * 45, 340, y + (r() - 0.5) * 45, 512, y + (r() - 0.5) * 28);
      g.stroke();
    }
    g.strokeStyle = "rgba(88,82,74,0.45)";
    g.lineWidth = 3;
    for (let k = 0; k <= 512; k += 128) {
      g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.stroke();
      g.beginPath(); g.moveTo(0, k); g.lineTo(512, k); g.stroke();
    }
  });

export class VaultWorld extends RoomWorld {
  private shards: { mesh: THREE.Mesh; ax: number; az: number; rDir: [number, number] }[] = [];

  constructor(_kit: Kit) {
    super(vaultCam, PSHOTS);
    this.setFog(10, 42, "#242c3c");

    const b = new Batch();
    const marb = lam("vMarble", () => ({ map: rep(marbleTex(), 2.4, 2.4) }));
    const wall = lam("vWall", () => ({ map: rep(stoneHD("vWallSt", ["#3d4659", "#343d4f", "#454f63", "#384152"], "#252b38"), 3, 2) }));
    const steel = twoTone(new THREE.MeshPhongMaterial({ color: "#687488", specular: "#b8c6dc", shininess: 48 }), 0.15);
    const brass = twoTone(new THREE.MeshPhongMaterial({ color: "#cfa23d", specular: "#ffe28a", shininess: 65 }), 0.15);
    const gold = twoTone(new THREE.MeshPhongMaterial({ color: "#eab736", specular: "#fff2aa", shininess: 80 }), 0.15);
    const darkHole = lam("vHole", () => ({ color: "#1c202c" }));
    const rackM = lam("vRack", () => ({ color: "#2d3544" }));

    // ---- marble vault floor around central breach opening (-0.65..0.65, -0.65..0.65) ----
    b.add(quad(V(-4.4, 0, 4.4), V(4.4, 0, 4.4), V(4.4, 0, 0.65), V(-4.4, 0, 0.65), 4.4, 1.8), marb);
    b.add(quad(V(-4.4, 0, -0.65), V(4.4, 0, -0.65), V(4.4, 0, -3.6), V(-4.4, 0, -3.6), 4.4, 1.5), marb);
    b.add(quad(V(-4.4, 0, 0.65), V(-0.65, 0, 0.65), V(-0.65, 0, -0.65), V(-4.4, 0, -0.65), 1.9, 0.65), marb);
    b.add(quad(V(0.65, 0, 0.65), V(4.4, 0, 0.65), V(4.4, 0, -0.65), V(0.65, 0, -0.65), 1.9, 0.65), marb);

    // open dark shaft beneath floor hole (4 inner walls going deep + dark bottom slab, NO top lid blocking opening!)
    b.add(boxGeo(V(-0.72, -2.4, -0.72), V(0.72, -2.2, 0.72)), darkHole);
    b.add(quad(V(-0.65, -2.2, -0.65), V(0.65, -2.2, -0.65), V(0.65, 0, -0.65), V(-0.65, 0, -0.65)), darkHole);
    b.add(quad(V(0.65, -2.2, 0.65), V(-0.65, -2.2, 0.65), V(-0.65, 0, 0.65), V(0.65, 0, 0.65)), darkHole);
    b.add(quad(V(-0.65, -2.2, 0.65), V(-0.65, -2.2, -0.65), V(-0.65, 0, -0.65), V(-0.65, 0, 0.65)), darkHole);
    b.add(quad(V(0.65, -2.2, -0.65), V(0.65, -2.2, 0.65), V(0.65, 0, 0.65), V(0.65, 0, -0.65)), darkHole);

    // walls & ceiling
    b.add(quad(V(-4.4, 0, -3.6), V(4.4, 0, -3.6), V(4.4, 3.8, -3.6), V(-4.4, 3.8, -3.6), 4, 2), wall);
    b.add(quad(V(-4.4, 0, 4.4), V(-4.4, 0, -3.6), V(-4.4, 3.8, -3.6), V(-4.4, 3.8, 4.4), 4, 2), wall);
    b.add(quad(V(4.4, 0, -3.6), V(4.4, 0, 4.4), V(4.4, 3.8, 4.4), V(4.4, 3.8, -3.6), 4, 2), wall);
    b.add(quad(V(-4.4, 3.8, -3.6), V(4.4, 3.8, -3.6), V(4.4, 3.8, 4.4), V(-4.4, 3.8, 4.4), 3, 3), rackM);

    // ---- colossal circular steel vault door on back wall ----
    const disc = new THREE.CylinderGeometry(1.36, 1.36, 0.24, 32);
    disc.rotateX(Math.PI / 2);
    b.add(disc, steel, new THREE.Matrix4().makeTranslation(0, 1.72, -3.38));
    const rim = new THREE.TorusGeometry(1.36, 0.08, 10, 32);
    b.add(rim, rackM, new THREE.Matrix4().makeTranslation(0, 1.72, -3.25));
    const inner = new THREE.CylinderGeometry(0.42, 0.42, 0.3, 20);
    inner.rotateX(Math.PI / 2);
    b.add(inner, brass, new THREE.Matrix4().makeTranslation(0, 1.72, -3.32));
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const spoke = new THREE.CylinderGeometry(0.035, 0.035, 0.92, 8);
      const m = new THREE.Matrix4().makeTranslation(0, 1.72, -3.2).multiply(new THREE.Matrix4().makeRotationZ(a));
      b.add(spoke, brass, m);
    }

    // ---- steel vault racks moved inward (sx = +-1.38) so stacked GOLD BARS frame Hero richly in portrait 9:16! ----
    for (const sx of [-1.38, 1.38]) {
      b.add(boxGeo(V(sx - 0.38, 0, -2.3), V(sx + 0.38, 2.25, -2.22)), rackM);
      b.add(boxGeo(V(sx - 0.38, 0, -0.7), V(sx + 0.38, 2.25, -0.62)), rackM);
      for (const sy of [0.35, 1.0, 1.65]) {
        b.add(boxGeo(V(sx - 0.42, sy - 0.04, -2.32), V(sx + 0.42, sy + 0.02, -0.6)), rackM);
        for (let row = 0; row < 2; row++) {
          for (let iz = -2.05; iz <= -0.85; iz += 0.4) {
            const cols = row === 0 ? 3 : 2;
            for (let ic = 0; ic < cols; ic++) {
              const bx = sx + (ic - (cols - 1) / 2) * 0.21;
              const by = sy + 0.02 + row * 0.095;
              b.add(boxGeo(V(bx - 0.09, by, iz - 0.14), V(bx + 0.09, by + 0.085, iz + 0.14)), gold);
            }
          }
        }
      }
    }

    // subtle foreground stanchions strictly on outer margins (>=0.85m off ray)
    b.add(new THREE.CylinderGeometry(0.05, 0.12, 1.05, 10).translate(0, 0.52, 0), brass, new THREE.Matrix4().makeTranslation(1.35, 0, 2.05));
    b.build(this.root, false);

    const slabMat = marb;
    const dirs: [number, number][] = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
    for (const [dx, dz] of dirs) {
      const m = new THREE.Mesh(boxGeo(V(-0.32, -0.05, -0.32), V(0.32, 0.015, 0.32)), slabMat);
      m.castShadow = true;
      m.receiveShadow = true;
      m.position.set(dx * 0.68, 0, dz * 0.68);
      this.root.add(m);
      this.shards.push({ mesh: m, ax: dx * 0.68, az: dz * 0.68, rDir: [dx, dz] });
    }
  }

  protected stage(_id: number, f: number, light: number): Stage {
    const pre = f < BREACH_F;
    const since = f - BREACH_F;

    for (let i = 0; i < this.shards.length; i++) {
      const s = this.shards[i];
      if (pre) {
        const shake = f >= 380 ? Math.sin(f * 2.1 + i * 1.4) * 0.03 * Math.min(1, (f - 380) / 14) : 0;
        s.mesh.position.set(s.ax, shake + 0.015, s.az);
        s.mesh.rotation.set(shake * 2.8, 0, -shake * 2.4);
      } else {
        const u = Math.min(1, since / 14);
        const dist = 0.68 + 0.58 * u;
        const arc = Math.sin(u * Math.PI) * 0.44;
        s.mesh.position.set(s.rDir[0] * dist, arc + 0.02, s.rDir[1] * dist);
        s.mesh.rotation.set(s.rDir[1] * (0.45 * u), 0.3 * s.rDir[0], -s.rDir[0] * (0.5 * u));
      }
    }

    const rise = since < 0 ? -1.75 : since < 20 ? -1.05 + 1.05 * (1 - Math.pow(1 - since / 20, 3)) : 0;
    const heroY = Math.min(0.0, rise);

    // stand squarely on marble rim behind smoking dark shaft hole (-0.72)
    const out: Stage = {
      places: [
        personAt(
          "heroVault",
          HERO_VAULT,
          0.0,
          -0.68,
          {
            mode: "stand",
            arms: ["hip", "hip"],
            expr: since > 12 ? "grin" : "smile_closed",
            headTilt: since > 18 ? 0.06 : 0,
            blink: blinkAt(f, 31, [BREACH_F + 38]),
            look: since > 22 ? -0.15 : 0,
            light,
            seed: 11,
          },
          (p, fo) => drawVaultHero(p, HERO_VAULT, fo),
          heroY,
          false,
          0.98,
        ),
      ],
      fx: [],
    };

    if (!pre) {
      contact(out, 0.0, 0.0, -0.68, 0.95);
      floorPool(out, 0.0, 0.0, -0.78, 3.0, "255,222,150", 0.36);
    } else {
      floorPool(out, 0.0, 0.0, -0.9, 2.8, "255,222,150", 0.22);
    }

    if (since >= 0 && since < 20) {
      const k = Math.min(1, since / 18);
      for (let i = -1; i <= 1; i += 2) {
        out.fx.push({
          key: `vDust|${i}|${Math.round(k * 6)}`,
          cw: 128,
          ch: 128,
          draw: (p) => fxDustBurst(p, i + 4, true),
          x: i * (0.42 + 0.45 * k),
          y: 0.25 + 0.35 * k,
          z: 0.22,
          w: 0.65 + 0.6 * k,
          h: 0.65 + 0.6 * k,
          soft: true,
        });
      }
    }
    return out;
  }
}
