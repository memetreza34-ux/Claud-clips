// Shared painted textures, sky planes, glow pools and lamp helpers for the Hanoi 1902 short.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../pigeon/build";
import { ctex } from "../pigeon/paint";
import { NOINK } from "../pigeon/ink";
import { Pen } from "../pigeon/toon";

/** sky backdrop texture (no ink pass): sunny day, warm golden afternoon, or starry moonlit night */
export const skyTex = (mode: "day" | "golden" | "night") =>
  ctex(`rtSky_${mode}`, 512, 512, (g, r) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    if (mode === "day") {
      gr.addColorStop(0, "#4a8ce0");
      gr.addColorStop(0.65, "#9fd0f4");
      gr.addColorStop(1, "#f2e4c8");
    } else if (mode === "golden") {
      gr.addColorStop(0, "#5e4c9c");
      gr.addColorStop(0.35, "#d86b7a");
      gr.addColorStop(0.68, "#ff9d56");
      gr.addColorStop(1, "#ffe09a");
    } else {
      gr.addColorStop(0, "#0c163a");
      gr.addColorStop(0.6, "#1f326e");
      gr.addColorStop(1, "#374f92");
    }
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 512);

    if (mode === "night") {
      for (let i = 0; i < 65; i++) {
        g.fillStyle = `rgba(255,248,224,${0.45 + 0.5 * r()})`;
        const s = r() < 0.16 ? 4 : 2;
        g.fillRect(r() * 512, r() * 340, s, s);
      }
      const mg = g.createRadialGradient(380, 120, 18, 380, 120, 88);
      mg.addColorStop(0, "rgba(255,242,196,0.5)");
      mg.addColorStop(1, "rgba(255,242,196,0)");
      g.fillStyle = mg;
      g.fillRect(280, 20, 200, 200);
      g.fillStyle = "#fff5d0";
      g.beginPath();
      g.arc(380, 120, 34, 0, 7);
      g.fill();
    } else {
      g.fillStyle = mode === "golden" ? "rgba(255,212,175,0.65)" : "rgba(255,249,238,0.85)";
      for (const [cx, cy, s] of [[110, 110, 1.0], [340, 85, 0.85], [220, 175, 0.7]]) {
        for (let k = 0; k < 5; k++) {
          g.beginPath();
          g.arc(cx + (k - 2) * 28 * s, cy - Math.sin((k / 4) * Math.PI) * 20 * s, 26 * s, 0, 7);
          g.fill();
        }
      }
    }
  });

/** add a distant sky plane facing +z, outside the ink layer */
export const addSky = (root: THREE.Object3D, mode: "day" | "golden" | "night", z = -22, w = 40, h = 24) => {
  const m = new THREE.MeshBasicMaterial({ map: skyTex(mode) });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  plane.position.set(0, h * 0.42, z);
  plane.layers.set(NOINK);
  root.add(plane);
  return m;
};

/** soft warm additive glow card */
export const fxPool = (strength: number) => (p: Pen) => {
  const g = p.g;
  const gr = g.createRadialGradient(128, 128, 6, 128, 128, 124);
  gr.addColorStop(0, `rgba(255,220,145,${strength})`);
  gr.addColorStop(0.55, `rgba(255,196,110,${strength * 0.45})`);
  gr.addColorStop(1, "rgba(255,190,105,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
};

/** overhead hanging lamp (shade + cord + optional glowing bulb mesh) */
export const addPendant = (things: Batch, root: THREE.Object3D, x: number, y: number, z: number, shadeCol = "#2f7a5a", ceilY = 3.2) => {
  const cord = lam("rtCord", () => ({ color: "#362b30" }));
  const shade = lam(`rtShade_${shadeCol}`, () => ({ color: shadeCol }));
  things.add(boxGeo(V(x - 0.008, y + 0.16, z - 0.008), V(x + 0.008, ceilY, z + 0.008)), cord);
  const cone = new THREE.CylinderGeometry(0.06, 0.28, 0.18, 22, 1, true);
  cone.translate(x, y + 0.09, z);
  things.add(cone, shade);
  const cap = new THREE.CylinderGeometry(0.045, 0.06, 0.05, 14);
  cap.translate(x, y + 0.2, z);
  things.add(cap, shade);
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.85, 1.48, 0.92) });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 10), bulbMat);
  bulb.position.set(x, y + 0.02, z);
  bulb.layers.set(NOINK);
  root.add(bulb);
  return bulbMat;
};

/** framed wall clock with white face */
export const addClock = (things: Batch, walls: Batch, x: number, y: number, z: number, radius = 0.2) => {
  const rim = lam("rtClockRim", () => ({ color: "#4d3324" }));
  const face = lam("rtClockFace", () => ({
    map: ctex("rtClockFace", 256, 256, (g) => {
      g.fillStyle = "#fbf4e2";
      g.beginPath();
      g.arc(128, 128, 124, 0, 7);
      g.fill();
      g.fillStyle = "#2b2030";
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        g.save();
        g.translate(128 + 96 * Math.sin(a), 128 - 96 * Math.cos(a));
        g.rotate(a);
        g.fillRect(-4, -10, 8, k % 3 ? 12 : 20);
        g.restore();
      }
      g.strokeStyle = "#2b2030";
      g.lineWidth = 10;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(128, 128);
      g.lineTo(128, 62);
      g.moveTo(128, 128);
      g.lineTo(176, 128);
      g.stroke();
    }),
  }));
  const ring = new THREE.CylinderGeometry(radius + 0.02, radius + 0.02, 0.04, 24);
  ring.rotateX(Math.PI / 2);
  ring.translate(x, y, z);
  things.add(ring, rim);
  const disc = new THREE.CylinderGeometry(radius, radius, 0.045, 24);
  disc.rotateX(Math.PI / 2);
  disc.translate(x, y, z + 0.002);
  walls.add(disc, face);
};

/** 3D parabolic hop / arc from a to b with peak height `h`, u in [0, 1] */
export const arc3 = (a: [number, number, number], b: [number, number, number], h: number, u: number): [number, number, number] => {
  const t = Math.max(0, Math.min(1, u));
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t + h * 4 * t * (1 - t),
    a[2] + (b[2] - a[2]) * t,
  ];
};

/** warm brick masonry texture for underground tunnel / cellar */
export const sewerBrickTex = () =>
  ctex("rtSewerBrick", 512, 512, (g, r) => {
    g.fillStyle = "#48353c";
    g.fillRect(0, 0, 512, 512);
    const cols = ["#a65942", "#954d38", "#b4654b", "#8a4635"];
    for (let row = 0; row < 8; row++) {
      let x = row % 2 ? -48 : 0;
      while (x < 512) {
        const w = 96 + r() * 32;
        g.fillStyle = cols[Math.floor(r() * cols.length)];
        g.fillRect(x + 4, row * 64 + 4, w - 8, 56);
        g.fillStyle = "rgba(255,220,190,0.14)";
        g.fillRect(x + 4, row * 64 + 4, w - 8, 8);
        x += w;
      }
    }
  });

/** animated rippling tunnel water texture */
export const sewerWaterTex = () =>
  ctex("rtSewerWater", 256, 256, (g, r) => {
    g.fillStyle = "#2d789e";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(180,238,255,0.55)";
    g.lineWidth = 4;
    for (let i = 0; i < 18; i++) {
      const y = (i / 18) * 256 + r() * 8;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(80, y - 10, 170, y + 10, 256, y);
      g.stroke();
    }
  });

