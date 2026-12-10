// Shared 3D props, skies, textures, lighting pools, and parabola helper for "Der Große Gestank von London" (1858).
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../pigeon/build";
import { ctex } from "../pigeon/paint";
import { NOINK } from "../pigeon/ink";
import { Pen } from "../pigeon/toon";
import { V3 } from "../../lib/room";
import { addLamp } from "../../lib/lamps";

export type Mood = "day" | "warm" | "golden" | "night";

/** Parabolic arc from `a` to `b` peaking `arcH` metres higher at midpoint */
export const arc3 = (a: V3, b: V3, arcH: number, u: number): V3 => {
  const t = Math.max(0, Math.min(1, u));
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * arcH,
    a[2] + (b[2] - a[2]) * t,
  ];
};

/** Painted Victorian sky backdrop ("day" | "golden" | "night") */
export const skyTex = (kind: Mood) =>
  ctex(`gsSky_${kind}`, 512, 512, (g, r) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    if (kind === "night") {
      gr.addColorStop(0, "#121a3d");
      gr.addColorStop(0.58, "#293e7a");
      gr.addColorStop(1, "#4e629c");
    } else if (kind === "golden") {
      gr.addColorStop(0, "#5c5d99");
      gr.addColorStop(0.45, "#df7e52");
      gr.addColorStop(1, "#ffd274");
    } else {
      gr.addColorStop(0, "#4c89d2");
      gr.addColorStop(0.65, "#9dd0f6");
      gr.addColorStop(1, "#e8f2df");
    }
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 512);
    if (kind === "night") {
      g.fillStyle = "#fff5c8";
      g.beginPath();
      g.arc(410, 96, 36, 0, 7);
      g.fill();
      for (let i = 0; i < 42; i++) {
        g.fillStyle = `rgba(255,248,215,${0.4 + 0.55 * r()})`;
        g.beginPath();
        g.arc(r() * 512, r() * 340, 1.5 + r() * 2.5, 0, 7);
        g.fill();
      }
    } else {
      g.fillStyle = kind === "golden" ? "rgba(255,232,168,0.58)" : "rgba(255,252,244,0.82)";
      for (let i = 0; i < 7; i++) {
        const cx = r() * 440 + 36, cy = 75 + r() * 170;
        g.beginPath();
        g.ellipse(cx, cy, 46 + r() * 32, 18 + r() * 10, 0, 0, 7);
        g.ellipse(cx + 26, cy - 10, 32, 16, 0, 0, 7);
        g.fill();
      }
    }
  });

/** Sky backdrop plane behind outdoor sets */
export const addSky = (root: THREE.Group, kind: Mood, z = -22, w = 48, h = 28) => {
  const mat = new THREE.MeshBasicMaterial({ map: skyTex(kind) });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(0, h * 0.42, z);
  m.layers.set(NOINK);
  root.add(m);
  return mat;
};

/** Brass-rimmed Victorian wall clock (9:15 hands) */
export const addClock = (things: Batch, walls: Batch, x: number, y: number, z: number) => {
  const face = ctex("gsClock", 160, 160, (g) => {
    g.fillStyle = "#fbf6e8";
    g.beginPath();
    g.arc(80, 80, 74, 0, 7);
    g.fill();
    g.strokeStyle = "#3f2c22";
    g.lineWidth = 8;
    g.stroke();
    g.strokeStyle = "#2b2028";
    g.lineWidth = 6;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(80, 80);
    g.lineTo(80, 36);
    g.moveTo(80, 80);
    g.lineTo(116, 86);
    g.stroke();
  });
  const rim = new THREE.CylinderGeometry(0.24, 0.24, 0.04, 18);
  rim.rotateX(Math.PI / 2);
  rim.translate(x, y, z);
  things.add(rim, lam("gsBrassCk", () => ({ color: "#d4a644" })));
  const dGeo = new THREE.CircleGeometry(0.2, 18);
  dGeo.translate(x, y, z + 0.025);
  walls.add(dGeo, lam("gsClockFace", () => ({ map: face })));
};

/** Hanging ceiling lamp with glowing warm bulb */
export const addPendant = (things: Batch, root: THREE.Group, x: number, y: number, z: number, col = "#2f7a5a", ceilY = 3.2) => {
  things.add(boxGeo(V(x - 0.014, y + 0.14, z - 0.014), V(x + 0.014, ceilY, z + 0.014)), lam("gsCord", () => ({ color: "#2d262b" })));
  const shade = new THREE.ConeGeometry(0.24, 0.16, 16, 1, true);
  shade.translate(x, y + 0.06, z);
  things.add(shade, lam(`gsSh_${col}`, () => ({ color: col, side: THREE.DoubleSide })));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.48, 0.96) }));
  bulb.position.set(x, y, z);
  bulb.layers.set(NOINK);
  root.add(bulb);
  // a real light under the shade: a warm pool on the table and the floor below (src/lib/lamps.ts)
  addLamp(root, [x, y - 0.06, z], { power: 2.6, reach: 3.6, bulb: 0, halo: 0.55, color: "#ffc274" });
};

/** Soft warm ambient glow card */
export const fxPool = (a = 0.22) => (p: Pen) => {
  const g = p.g;
  const gr = g.createRadialGradient(128, 70, 0, 128, 110, 128);
  gr.addColorStop(0, `rgba(255,214,150,${a})`);
  gr.addColorStop(0.55, `rgba(255,190,120,${a * 0.4})`);
  gr.addColorStop(1, "rgba(255,190,120,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
};

/** Painted murky bubbling Thames sewage water texture (512x512, seamless repeat) */
export const thamesWaterTex = () =>
  ctex("gsThamesWater", 512, 512, (g, r) => {
    g.fillStyle = "#5c4a2e";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * 512 + r() * 8;
      g.strokeStyle = i % 3 === 0 ? "rgba(136,158,64,0.45)" : "rgba(182,158,92,0.34)";
      g.lineWidth = 5 + r() * 7;
      g.beginPath();
      for (let x = 0; x <= 512; x += 32) {
        const yy = y + Math.sin((x / 512) * Math.PI * 4 + i) * 7;
        if (x === 0) g.moveTo(x, yy);
        else g.lineTo(x, yy);
      }
      g.stroke();
    }
    for (let i = 0; i < 36; i++) {
      g.fillStyle = "rgba(155,186,62,0.38)";
      g.beginPath();
      g.arc(r() * 512, r() * 512, 4 + r() * 8, 0, 7);
      g.fill();
    }
  });

/** Painted brick sewer vault texture */
export const sewerBrickTex = () =>
  ctex("gsBrick", 512, 512, (g, r) => {
    g.fillStyle = "#7b4e42";
    g.fillRect(0, 0, 512, 512);
    const cols = ["#8e594a", "#78483c", "#9a6654", "#6e4237"];
    for (let row = 0; row < 16; row++) {
      const y = row * 32;
      const off = (row % 2) * 32;
      for (let col = -1; col < 9; col++) {
        const x = col * 64 + off;
        g.fillStyle = cols[Math.floor(r() * cols.length)];
        g.fillRect(x + 2, y + 2, 60, 28);
      }
    }
    g.strokeStyle = "rgba(52,32,28,0.65)";
    g.lineWidth = 3;
    for (let row = 0; row <= 16; row++) {
      g.beginPath();
      g.moveTo(0, row * 32);
      g.lineTo(512, row * 32);
      g.stroke();
    }
  });

/** Flowing clean-diverted blue interceptor water texture */
export const cleanWaterTex = () =>
  ctex("gsCleanWater", 512, 512, (g, r) => {
    g.fillStyle = "#2b7ca6";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * 512 + r() * 6;
      g.strokeStyle = i % 3 === 0 ? "rgba(190,238,255,0.58)" : "rgba(96,178,220,0.42)";
      g.lineWidth = 4 + r() * 6;
      g.beginPath();
      for (let x = 0; x <= 512; x += 32) {
        const yy = y + Math.sin((x / 512) * Math.PI * 4 + i) * 6;
        if (x === 0) g.moveTo(x, yy);
        else g.lineTo(x, yy);
      }
      g.stroke();
    }
  });
