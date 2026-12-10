// Shots 1 & 2: Golden-hour Milan street (Café next to neoclassical Bank, sky dome + horizon fog,
// blurred foreground framing, personSide walk + actorShadow, cut: true CU insert + whip: true WhipBlur).
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, quad, tri } from "../pigeon/build";
import { brick, cobbleHD, ctex, facadeHD, rep, roofHD, stoneHD } from "../pigeon/paint";
import {
  LiveCanvas,
  RoomWorld,
  ShotCam,
  Stage,
  blinkAt,
  camOf,
  contact,
  dofOf,
  floorPool,
  personAt,
  personSide,
} from "../../lib/room";
import { PSHOTS } from "./shots";
import { HERO_COAT, PED_A, PED_B, drawLockHero, drawWalkerCase } from "./draw";

const S1_A = PSHOTS[0].a; // 0
const S1_B = PSHOTS[0].b; // 137
const S2_A = PSHOTS[1].a; // 138
const S2_B = PSHOTS[1].b; // 245

const CAMS: Record<number, ShotCam> = {
  // Shot 1: sweeping golden-hour diagonal down the Milanese avenue showing SkyDome, Café, BANCA & Hero clean inside left-third
  1: {
    keys: [
      { f: S1_A, pos: [-0.92, 1.32, 10.2], look: [-3.15, 2.55, -8.5], fov: 44, focus: [-3.05, 1.25, 2.2] },
      { f: 96, dur: 41, pos: [-0.95, 1.38, 6.2], look: [-3.32, 2.45, -5.8], fov: 39, focus: [-3.05, 1.35, 0.2] },
      { f: S1_B, pos: [-0.88, 1.46, 5.4], look: [-3.55, 2.65, -6.2], fov: 37, focus: [-3.1, 1.5, -1.2] },
    ],
    creep: 0.0008,
    cInf: [9, 10, 10],
  },
  // Shot 2 (same "street" set -> instant razor cut): CU Insert on Café sign/lock -> WhipBlur onto Hero
  2: {
    keys: [
      { f: S2_A, cut: true, pos: [-2.38, 1.42, 3.24], look: [-4.08, 1.42, 2.02], fov: 31, focus: [-4.08, 1.42, 2.02] },
      { f: 191, dur: 10, whip: true, pos: [-1.72, 1.38, 3.02], look: [-3.42, 1.35, 0.65], fov: 28, focus: [-3.42, 1.35, 0.65] },
      { f: 204, dur: 41, pos: [-1.62, 1.4, 2.92], look: [-3.42, 1.37, 0.65], fov: 27.5, focus: [-3.42, 1.37, 0.65] },
      { f: S2_B, pos: [-1.58, 1.4, 2.9], look: [-3.42, 1.37, 0.65], fov: 27.5, focus: [-3.42, 1.37, 0.65] },
    ],
    creep: 0.0006,
    cInf: [14, 11, 11, 11],
    noArrive: true,
  },
};

export const streetCam = camOf(CAMS, PSHOTS);
export const streetDof = dofOf(CAMS);

const awningTex = () =>
  ctex("cafeAwning", 256, 128, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "#f2e5cb" : "#b84934";
      g.fillRect(i * 32, 0, 32, 128);
    }
    g.fillStyle = "rgba(40,22,18,0.22)";
    g.fillRect(0, 110, 256, 18);
  });

const cafeWindowTex = () =>
  ctex("cafeWin", 256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#ffd488");
    gr.addColorStop(1, "#c67838");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(75,45,28,0.25)";
    g.fillRect(0, 175, 256, 81);
    g.strokeStyle = "#3f261a";
    g.lineWidth = 14;
    g.strokeRect(7, 7, 242, 242);
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(128, 0); g.lineTo(128, 256);
    g.moveTo(0, 118); g.lineTo(256, 118);
    g.stroke();
  });

const bancaPlaqueTex = () =>
  ctex("bancaPlaque", 512, 128, (g) => {
    g.fillStyle = "#efe3c9";
    g.fillRect(0, 0, 512, 128);
    g.strokeStyle = "#8a7554";
    g.lineWidth = 6;
    g.strokeRect(8, 8, 496, 112);
    g.fillStyle = "#2b2530";
    g.font = "bold 62px Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("BANCA", 256, 66);
  });

const STREET_STYLES = [
  { wall: "#e8d2ad", shutter: "#345f8c", roof: "#c66f54" },
  { wall: "#d7a568", shutter: "#2f6443", roof: "#b35e46" },
  { wall: "#c77a5d", shutter: "#2f5762", roof: "#8d93a3" },
  { wall: "#ebd9b7", shutter: "#574030", roof: "#c97656", timber: true },
];

export class StreetWorld extends RoomWorld {
  private signCanvas: LiveCanvas;
  private signHolder: THREE.Group;

  constructor(_kit: Kit) {
    super(streetCam, PSHOTS);
    this.dust = false;
    this.addSkyDome({ showSun: true, clouds: true, fogNear: 14, fogFar: 82 });

    const b = new Batch();
    const cob = lam("strCob", () => ({ map: rep(cobbleHD(), 4.5, 42) }));
    const curb = lam("strCurb", () => ({ map: rep(stoneHD("strCurbSt"), 3, 28) }));
    const plinth = lam("strPlinth", () => ({ map: rep(stoneHD("strPlinth", ["#d9cebb", "#cfc2ae", "#e2d8c6", "#c6b9a4"], "#8f8373"), 3, 1.5) }));
    const trim = lam("strTrim", () => ({ color: "#efe3ca" }));
    const darkWood = lam("strCafeWood", () => ({ color: "#5e3c29" }));
    const cafeWall = lam("strCafeWall", () => ({ map: rep(facadeHD("cafeF2", 6, 7.6, { wall: "#cf7c56", shutter: "#2e5f58", door: false }), 1, 1) }));
    const cafeRoof = lam("strCafeRoof", () => ({ map: rep(roofHD("#b55c46", false), 2, 1.5) }));
    const awningM = lam("strAwning", () => ({ map: awningTex(), side: THREE.DoubleSide }));
    const cafeWinM = lam("strCafeWin", () => ({ map: cafeWindowTex(), emissive: "#e89a38", emissiveIntensity: 0.35 }));
    const limestone = lam("strBankLime", () => ({ map: rep(stoneHD("bankLime", ["#ede2cc", "#e3d6be", "#f3ead6", "#dbd0b8"], "#a49680"), 3, 2) }));
    const bankDoor = lam("strBankDoor", () => ({ color: "#4e392a" }));
    const plaqueM = lam("strPlaque", () => ({ map: bancaPlaqueTex() }));
    const lampPost = lam("strLamp", () => ({ color: "#282e3b" }));
    const lampBulb = new THREE.MeshBasicMaterial({ color: "#ffe194" });
    const potLeaf = lam("strLeaf", () => ({ color: "#4e8f42" }));
    const terracotta = lam("strPot", () => ({ color: "#b66041" }));
    const treeBark = lam("strBark", () => ({ color: "#684730" }));
    const chim = lam("strChim", () => ({ map: rep(brick(), 1, 1) }));

    // ---- ground road & sidewalks ----
    b.add(quad(V(-4.4, 0, 18), V(4.4, 0, 18), V(4.4, 0, -76), V(-4.4, 0, -76), 4.4, 47), cob);
    b.add(boxGeo(V(-14, -0.05, -76), V(-4.4, 0.14, 18), 3), curb);
    b.add(boxGeo(V(4.4, -0.05, -76), V(14, 0.14, 18), 3), curb);

    // ---- Piccolo Caffè Milano (x: -9.8..-4.6, z: -2.2..4.2) ----
    b.add(boxGeo(V(-9.8, 0.14, -2.2), V(-4.62, 7.6, 4.2)), darkWood);
    b.add(quad(V(-4.6, 2.75, 4.2), V(-4.6, 2.75, -2.2), V(-4.6, 7.6, -2.2), V(-4.6, 7.6, 4.2)), cafeWall);
    b.add(boxGeo(V(-4.7, 7.2, -2.25), V(-4.4, 7.65, 4.25), 2), trim);
    // crisp wood storefront & framed mullioned window + door
    b.add(boxGeo(V(-4.66, 0.14, -2.2), V(-4.52, 2.8, 4.2)), darkWood);
    b.add(boxGeo(V(-4.68, 0.14, -2.22), V(-4.48, 0.45, 4.22), 2), plinth);
    b.add(quad(V(-4.55, 2.74, 3.85), V(-4.55, 2.74, -1.9), V(-3.6, 2.2, -1.9), V(-3.6, 2.2, 3.85)), awningM);
    b.add(quad(V(-4.5, 0.65, 0.2), V(-4.5, 0.65, -1.55), V(-4.5, 2.05, -1.55), V(-4.5, 2.05, 0.2)), cafeWinM);
    b.add(boxGeo(V(-4.54, 0.22, 0.48), V(-4.46, 2.28, 1.48)), lam("cafeDoor", () => ({ color: "#3d271d" })));
    b.add(quad(V(-4.3, 7.35, 4.4), V(-4.3, 7.35, -2.3), V(-7.2, 9.2, -2.3), V(-7.2, 9.2, 4.4), 2, 1.5), cafeRoof);
    b.add(boxGeo(V(-6.8, 8.2, 0.2), V(-5.9, 10.1, 1.0), 1), chim);
    // Iron wall bracket cleanly ABOVE sign frame (y: 1.62..1.68 -> leaves "GESCHLOSSEN" 100% readable!)
    b.add(boxGeo(V(-4.48, 1.62, 1.99), V(-3.98, 1.68, 2.05)), lampPost);

    // ---- Neoclassical BANCA DI MILANO right next door (z: -14..-2.35) ----
    b.add(boxGeo(V(-11.0, 0.14, -14.0), V(-4.5, 9.8, -2.35), 2), limestone);
    b.add(boxGeo(V(-4.6, 0.14, -14.1), V(-4.25, 1.05, -2.3), 2), plinth);
    b.add(boxGeo(V(-4.6, 5.2, -14.1), V(-4.15, 5.9, -2.3), 2), trim);
    for (const cz of [-12.6, -9.8, -6.6, -3.7]) {
      b.add(boxGeo(V(-4.48, 1.05, cz - 0.36), V(-3.88, 1.38, cz + 0.36)), plinth);
      b.add(new THREE.CylinderGeometry(0.24, 0.28, 3.85, 14).translate(0, 1.925, 0), trim, new THREE.Matrix4().makeTranslation(-4.16, 1.38, cz));
      b.add(boxGeo(V(-4.46, 5.05, cz - 0.34), V(-3.86, 5.28, cz + 0.34)), trim);
    }
    b.add(boxGeo(V(-4.52, 0.14, -9.15), V(-4.38, 3.55, -7.25)), bankDoor);
    b.add(boxGeo(V(-4.26, 6.05, -10.5), V(-4.08, 7.1, -5.8)), trim);
    b.add(quad(V(-4.06, 6.12, -5.9), V(-4.06, 6.12, -10.4), V(-4.06, 7.02, -10.4), V(-4.06, 7.02, -5.9)), plaqueM);
    b.add(tri(V(-4.22, 9.8, -14.0), V(-4.22, 9.8, -2.35), V(-4.22, 11.4, -8.15)), limestone);
    b.add(boxGeo(V(-4.55, 9.65, -14.2), V(-4.05, 9.95, -2.2)), trim);

    // ---- deep street vista townhouses + far Milan church belltower ----
    const townHouse = (x0: number, x1: number, z0: number, z1: number, h: number, si: number, faceX: number) => {
      const st = STREET_STYLES[si % STREET_STYLES.length];
      const hm = lam(`tFac_${si}_${Math.round(h)}`, () => ({
        map: facadeHD(`tFac_${si}_${Math.round(h)}`, Math.abs(z1 - z0), h, { ...st, door: true }),
      }));
      const side = lam(`tSide_${st.wall}`, () => ({ color: st.wall }));
      const rm = lam(`tRoof_${st.roof}`, () => ({ map: rep(roofHD(st.roof, false), 2, 1.5), side: THREE.DoubleSide }));
      b.add(boxGeo(V(x0, 0.14, z0), V(x1, 0.14 + h, z1)), side);
      const fx = faceX > 0 ? x1 + 0.01 : x0 - 0.01;
      if (faceX > 0) b.add(quad(V(fx, 0.14, z1), V(fx, 0.14, z0), V(fx, 0.14 + h, z0), V(fx, 0.14 + h, z1)), hm);
      else b.add(quad(V(fx, 0.14, z0), V(fx, 0.14, z1), V(fx, 0.14 + h, z1), V(fx, 0.14 + h, z0)), hm);
      const cx0 = faceX > 0 ? x1 - 0.1 : x0 - 0.18, cx1 = faceX > 0 ? x1 + 0.18 : x0 + 0.1;
      b.add(boxGeo(V(cx0, h - 0.15, z0 - 0.1), V(cx1, h + 0.14, z1 + 0.1)), trim);
      const midX = (x0 + x1) / 2, rh = 2.1;
      b.add(quad(V(x1 + 0.25, h + 0.05, z1 + 0.15), V(x1 + 0.25, h + 0.05, z0 - 0.15), V(midX, h + rh, z0 - 0.15), V(midX, h + rh, z1 + 0.15)), rm);
      b.add(quad(V(x0 - 0.25, h + 0.05, z0 - 0.15), V(x0 - 0.25, h + 0.05, z1 + 0.15), V(midX, h + rh, z1 + 0.15), V(midX, h + rh, z0 - 0.15)), rm);
    };
    const leftZ = [-22, -31, -40, -51, -62];
    for (let i = 0; i < leftZ.length; i++) townHouse(-10.5, -4.65, leftZ[i] - 8.2, leftZ[i], 6.4 + (i % 3) * 1.1, i, 1);
    const rightZ = [2, -7.5, -17, -27, -37, -48, -60];
    for (let i = 0; i < rightZ.length; i++) townHouse(4.65, 10.5, rightZ[i] - 8.8, rightZ[i], 6.6 + ((i + 1) % 3) * 1.2, i + 1, -1);

    // far belltower silhouette cleanly closing the street vista in golden fog
    b.add(boxGeo(V(-2.4, 0, -72), V(2.4, 13.5, -67)), plinth);
    b.add(new THREE.ConeGeometry(2.3, 5.5, 4).rotateY(Math.PI / 4), lam("spire", () => ({ color: "#b66148" })), new THREE.Matrix4().makeTranslation(0, 16.25, -69.5));

    for (const [lx, lz] of [[-4.2, -16], [4.2, -10], [4.2, -26], [-4.2, -36]]) {
      b.add(new THREE.CylinderGeometry(0.04, 0.07, 3.2, 8).translate(0, 1.6, 0), lampPost, new THREE.Matrix4().makeTranslation(lx, 0.14, lz));
      b.add(new THREE.BoxGeometry(0.24, 0.3, 0.24), lampPost, new THREE.Matrix4().makeTranslation(lx, 3.35, lz));
    }
    for (const [tx, tz, s] of [[-4.25, -24, 1.0], [4.25, -19, 1.1], [4.25, -35, 1.2], [-4.25, -46, 1.15]]) {
      b.add(new THREE.CylinderGeometry(0.11, 0.16, 1.6 * s, 8).translate(0, 0.8 * s, 0), treeBark, new THREE.Matrix4().makeTranslation(tx, 0.14, tz));
      b.add(new THREE.SphereGeometry(0.95 * s, 12, 10), potLeaf, new THREE.Matrix4().makeTranslation(tx, 2.2 * s, tz));
    }

    for (const pz of [-1.75, 2.45]) {
      b.add(new THREE.CylinderGeometry(0.22, 0.16, 0.42, 10).translate(0, 0.21, 0), terracotta, new THREE.Matrix4().makeTranslation(-4.18, 0.14, pz));
      b.add(new THREE.SphereGeometry(0.3, 10, 8), potLeaf, new THREE.Matrix4().makeTranslation(-4.18, 0.66, pz));
    }

    // clean foreground depth edge framing ONLY on far lower-right sidewalk edge (never across hero!)
    b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.92, 10).translate(0, 0.46, 0), lampPost, new THREE.Matrix4().makeTranslation(0.28, 0.0, 7.35));
    b.add(new THREE.SphereGeometry(0.11, 10, 8), lampPost, new THREE.Matrix4().makeTranslation(0.28, 0.96, 7.35));

    b.build(this.root, false);

    // hanging 3D Café "GESCHLOSSEN" sign cleanly flanking doorway corner (z=2.02)
    this.signHolder = new THREE.Group();
    this.signHolder.position.set(-4.08, 1.42, 2.02);
    this.signHolder.rotation.y = 0.72;
    this.root.add(this.signHolder);

    const frameMesh = new THREE.Mesh(boxGeo(V(-0.32, -0.18, -0.04), V(0.32, 0.18, -0.01)), lampPost);
    this.signHolder.add(frameMesh);
    this.signCanvas = new LiveCanvas(this.signHolder, 256, 160, 0.6, 0.36, [0, 0, 0.005]);

    for (const [lx, lz] of [[-4.2, -16], [4.2, -10], [4.2, -26]]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), lampBulb);
      m.position.set(lx, 3.49, lz);
      this.root.add(m);
    }
  }

  protected stage(id: number, f: number, light: number): Stage {
    const out: Stage = { places: [], fx: [] };

    const snapF = 178;
    const isClosed = id >= 2 && f >= snapF - 6;
    const swing = id === 2 ? Math.sin((f - 170) * 0.28) * Math.exp(-Math.max(0, f - 170) / 14) * (f >= 165 ? 0.24 : 0.02) : 0.02 * Math.sin(f / 18);
    this.signHolder.rotation.z = swing;
    this.signCanvas.redraw(isClosed ? "closed" : "open", (g) => {
      g.fillStyle = isClosed ? "#6b3d28" : "#9c6238";
      g.fillRect(0, 0, 256, 160);
      g.strokeStyle = "#241726";
      g.lineWidth = 8;
      g.strokeRect(4, 4, 248, 152);
      g.strokeStyle = "#d9ad48";
      g.lineWidth = 4;
      g.strokeRect(14, 14, 228, 132);
      g.fillStyle = isClosed ? "#f7e8cb" : "#fff7dc";
      g.font = "bold 28px Georgia, serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(isClosed ? "GESCHLOSSEN" : "CAFFÈ MILANO", 128, 64);
      g.font = "bold 18px sans-serif";
      g.fillStyle = isClosed ? "#e67c5c" : "#cfe6a8";
      g.fillText(isClosed ? "CHIUSO" : "APERTO", 128, 108);
    });

    const pedAZ = -8 + ((f * 0.032) % 24);
    out.places.push(
      personSide("pedA", PED_A, [3.65, 0.14, pedAZ], { mode: "march", phase: (f * 0.03) % 1, expr: "neutral", blink: blinkAt(f, 5), light, seed: 23 }, true, 0.94),
    );
    contact(out, 3.65, 0.14, pedAZ, 0.82);

    if (id === 1) {
      if (f <= 96) {
        const u = Math.min(1, f / 96);
        const hz = 3.85 - 3.35 * u;
        const hx = -3.05;
        const ph = (f / 22) % 1;
        out.places.push(
          personSide(
            "heroWalk",
            HERO_COAT,
            [hx, 0.14, hz],
            { mode: "march", phase: ph, expr: "smile", blink: blinkAt(f, 11, [48]), light, seed: 11 },
            false,
            0.96,
            (p, so) => drawWalkerCase(p, HERO_COAT, so),
          ),
        );
        contact(out, hx, 0.14, hz, 0.88);
      } else {
        out.places.push(
          personAt(
            "heroStop",
            HERO_COAT,
            -3.05,
            0.5,
            { mode: "stand", arms: ["hang", "hip"], expr: "smile_closed", look: 0.45, headTilt: -0.05, facing: 1, blink: blinkAt(f, 11, [118]), light, seed: 11 },
            undefined,
            0.14,
            false,
            0.96,
          ),
        );
        contact(out, -3.05, 0.14, 0.5, 0.9);
      }
      const pedBZ = -24 + ((f * 0.025) % 16);
      out.places.push(
        personSide("pedB1", PED_B, [-3.68, 0.14, pedBZ], { mode: "march", phase: (f * 0.028) % 1, expr: "neutral", blink: blinkAt(f, 17), light, seed: 37 }, true, 0.92),
      );
      contact(out, -3.68, 0.14, pedBZ, 0.8);
    } else {
      // Hero stands beside doorway (z=0.65), NEVER blocking the hanging sign (z=2.02)!
      const reaching = f < 194;
      out.places.push(
        personAt(
          "heroLock",
          HERO_COAT,
          -3.42,
          0.65,
          {
            mode: "stand",
            arms: reaching ? ["hang", "reach"] : ["hip", "cheek"],
            expr: reaching ? "smile_closed" : "grin",
            look: reaching ? -0.35 : 0.35,
            headTilt: reaching ? -0.04 : 0.06,
            blink: blinkAt(f, 11, [215]),
            light,
            seed: 11,
          },
          (p, fo) => drawLockHero(p, HERO_COAT, fo, reaching),
          0.14,
          false,
          0.96,
        ),
      );
      contact(out, -3.42, 0.14, 0.65, 0.9);

      const obZ = 2.4 - ((f - S2_A) * 0.042);
      out.places.push(
        personSide("pedB2", PED_B, [-1.95, 0.0, obZ], { mode: "march", phase: (f * 0.032) % 1, expr: "smile", blink: blinkAt(f, 37), light, seed: 37 }, false, 0.94),
      );
      contact(out, -1.95, 0.0, obZ, 0.82);
    }

    floorPool(out, -3.85, 0.14, 1.1, 2.2, "255,212,138", id === 1 ? 0.3 : 0.22);
    return out;
  }
}
