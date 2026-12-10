// Victorian London cast outfits and Pen-drawn joke props for "Der Große Gestank von London" (1858).
import { Pen, Outfit, INK } from "../pigeon/toon";

type P2 = [number, number];
const hash = (i: number, s: number) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// ---------------- Victorian London cast (white heads #fbf8f2, distinct silhouettes) ----------------
export const MP: Outfit = {
  jacket: "#233c6e",
  pants: "#323642",
  boots: "#221e24",
  hat: "tophat",
  buttons: "#f5c842",
  sash: "#c83834",
  moustache: "#4d382c",
  build: "stout",
  skin: "#fbf8f2",
};

export const MP_ALT: Outfit = {
  jacket: "#4c385a",
  pants: "#2d303c",
  boots: "#221e24",
  hat: "tophat",
  buttons: "#e5c878",
  moustache: "#9e9896",
  build: "adult",
  skin: "#fbf8f2",
};

export const DOCTOR: Outfit = {
  jacket: "#2c303a",
  pants: "#3a3e48",
  boots: "#241d20",
  hat: "hair",
  hair: "#4d3428",
  buttons: "#d8d0b8",
  moustache: "#4d3428",
  skin: "#fbf8f2",
};

export const ENGINEER: Outfit = {
  jacket: "#584232",
  pants: "#363844",
  boots: "#28201e",
  hat: "tophat",
  buttons: "#e5b850",
  moustache: "#3a2820",
  build: "adult",
  skin: "#fbf8f2",
};

export const SERVANT: Outfit = {
  jacket: "#a83630",
  pants: "#363c4c",
  boots: "#262022",
  hat: "hair",
  hair: "#7c5238",
  buttons: "#ffd24a",
  skin: "#fbf8f2",
};

export const CITIZEN: Outfit = {
  jacket: "#5e7450",
  pants: "#444854",
  boots: "#2f2622",
  hat: "cap",
  cap: "#7a5e42",
  buttons: "#d8c89a",
  skin: "#fbf8f2",
};

export const WORKER: Outfit = {
  jacket: "#7d5434",
  pants: "#3c424c",
  boots: "#28201e",
  hat: "cap",
  cap: "#c9963e",
  belt: "#4d3222",
  buttons: "#e5c278",
  skin: "#fbf8f2",
};

// ---------------- speech badges & signs ----------------
/** 320 x 220 comic speech badge */
export const drawBadge = (txt: string, bg = "#ffe24a", fg = INK) => (p: Pen) => {
  const g = p.g;
  p.poly([[16, 16], [304, 16], [304, 184], [16, 184]], bg, 9);
  p.poly([[130, 182], [160, 214], [190, 182]], bg, 0);
  p.stroke([[130, 182], [160, 214], [190, 182]], 9);
  g.fillStyle = fg;
  const fs = txt.length > 10 ? 32 : txt.length > 7 ? 38 : txt.length > 4 ? 54 : 84;
  g.font = `bold ${fs}px Arial Black, Arial, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(txt, 160, 102);
};

/** 320 x 220 official parchment act / bill */
export const drawBill = (title: string, stamp: string, stamped = false) => (p: Pen) => {
  const g = p.g;
  p.poly([[20, 16], [300, 16], [300, 204], [20, 204]], "#fbf3db", 8);
  g.fillStyle = INK;
  g.font = "bold 26px Arial Black, Arial, sans-serif";
  g.textAlign = "center";
  g.fillText(title, 160, 54);
  for (const y of [80, 102]) p.stroke([[46, y], [274, y]], 5, "#8a8294");
  if (stamped) {
    p.poly([[42, 122], [278, 122], [278, 186], [42, 186]], "#d93a2f", 7);
    g.fillStyle = "#ffffff";
    g.font = `bold ${stamp.length > 7 ? 32 : 40}px Arial Black, Arial, sans-serif`;
    g.fillText(stamp, 160, 164);
  } else {
    p.poly([[42, 122], [278, 122], [278, 186], [42, 186]], "#f5c22a", 6);
    g.fillStyle = INK;
    g.font = `bold ${stamp.length > 7 ? 32 : 40}px Arial Black, Arial, sans-serif`;
    g.fillText(stamp, 160, 164);
  }
};

// ---------------- heatwave, stink, water & germ props ----------------
/** 260 x 340 toxic green stink waves */
export const drawStink = (ph: number) => (p: Pen) => {
  for (let k = 0; k < 3; k++) {
    const pts: P2[] = [];
    for (let i = 0; i <= 14; i++) {
      const y = 320 - i * 22;
      pts.push([54 + k * 74 + 18 * Math.sin(i * 0.75 + ph * Math.PI * 2 + k), y]);
    }
    p.stroke(pts, 12, ["#97cf48", "#7db638", "#bce668"][k]);
  }
};

/** 220 x 200 boiling murky brown / toxic green bubble splash */
export const drawBubble = (k: number, toxic = true) => (p: Pen) => {
  const c = toxic ? "#96ba42" : "#6ec8f2";
  const hi = toxic ? "#e0f698" : "#e8f8ff";
  const r = 46 + 12 * Math.sin(k * 1.4);
  p.ell(110, 100, r * 1.1, r * 0.9, c, 8);
  p.arc(92, 82, r * 0.55, r * 0.45, 195, 255, 8, hi);
};

/** 180 x 360 giant mercury thermometer (`fill` 0..1.15, bursts when > 1.0) */
export const drawThermo = (fill: number) => (p: Pen) => {
  const burst = fill > 0.98;
  p.poly([[64, 24], [116, 24], [116, 278], [64, 278]], "#f6f2e8", 9);
  p.ell(90, 298, 56, 52, "#f6f2e8", 9);
  const topY = Math.max(32, 266 - Math.min(1.05, fill) * 234);
  p.poly([[76, topY], [104, topY], [104, 286], [76, 286]], "#e53d32", 0);
  p.ell(90, 298, 40, 38, "#e53d32", 4);
  for (let i = 0; i < 6; i++) {
    p.stroke([[104, 62 + i * 38], [120, 62 + i * 38]], 5, INK);
  }
  if (burst) {
    p.stroke([[54, 18], [26, 4]], 8, "#ffe24a");
    p.stroke([[90, 16], [90, 2]], 8, "#ffe24a");
    p.stroke([[126, 18], [154, 4]], 8, "#ffe24a");
  }
};

/** 240 x 260 drinking glass with brown murky or sparkling crystal water + cholera bugs */
export const drawWaterGlass = (clean: boolean, germPhase = 0) => (p: Pen) => {
  p.poly([[52, 42], [188, 42], [172, 236], [68, 236]], "#d9effa", 9);
  p.poly(
    [[60, 88], [180, 88], [169, 228], [71, 228]],
    clean ? "#54c2f0" : "#6c5838",
    6,
  );
  if (clean) {
    p.stroke([[76, 62], [72, 212]], 8, "rgba(255,255,255,0.72)");
    p.ell(104, 134, 9, 9, "#ffffff", 3);
    p.ell(142, 168, 7, 7, "#ffffff", 3);
  } else {
    for (let i = 0; i < 3; i++) {
      const gx = 92 + i * 28 + Math.sin(germPhase + i * 2) * 5;
      const gy = 132 + i * 26 + Math.cos(germPhase + i) * 6;
      p.ell(gx, gy, 15, 13, "#3c8ce0", 5);
      p.dot(gx - 4, gy - 2, 3, "#ffffff");
      p.dot(gx + 4, gy - 2, 3, "#ffffff");
    }
  }
};

/** 240 x 240 magnifying glass showing cholera germ closeup */
export const drawMagGerm = (ph: number) => (p: Pen) => {
  const g = p.g;
  p.stroke([[156, 156], [220, 222]], 22, "#6e4228");
  p.ell(98, 98, 78, 78, "#dff5ff", 12);
  const w = Math.sin(ph) * 6;
  p.ell(96 + w * 0.4, 100, 44, 38, "#3e8ce8", 7);
  p.stroke([[54, 88], [32, 74]], 6, "#3e8ce8");
  p.stroke([[54, 112], [30, 122]], 6, "#3e8ce8");
  p.ell(84 + w * 0.4, 92, 9, 10, "#ffffff", 3);
  p.ell(110 + w * 0.4, 92, 9, 10, "#ffffff", 3);
  p.dot(85 + w * 0.4, 92, 3.5, INK);
  p.dot(111 + w * 0.4, 92, 3.5, INK);
  p.arc(96 + w * 0.4, 114, 14, 8, 200, 340, 5, INK);
  g.strokeStyle = "rgba(255,255,255,0.68)";
  g.lineWidth = 7;
  g.beginPath();
  g.arc(98, 98, 56, 3.4, 4.4);
  g.stroke();
};

/** 260 x 260 wooden bucket pouring muck or labeled "CHLORKALK" */
export const drawBucket = (label: string, fillCol: string) => (p: Pen) => {
  const g = p.g;
  p.arc(130, 74, 82, 58, 180, 360, 10, "#4e5462");
  p.poly([[52, 74], [208, 74], [190, 224], [70, 224]], "#9c663a", 9);
  p.ell(130, 76, 76, 18, fillCol, 7);
  if (label) {
    p.poly([[64, 124], [196, 124], [196, 178], [64, 178]], "#fbf4df", 5);
    g.fillStyle = INK;
    g.font = `bold ${label.length > 7 ? 16 : label.length > 5 ? 21 : 28}px Arial Black, Arial, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, 130, 152);
  }
};

/** 240 x 240 bold green cloud badge with checkmark or red X water drop */
export const drawCompareCard = (kind: "air_ok" | "drop_x") => (p: Pen) => {
  const g = p.g;
  if (kind === "air_ok") {
    p.poly([[20, 24], [220, 24], [220, 216], [20, 216]], "#fbf4de", 8);
    p.ell(105, 102, 48, 34, "#8ecc4e", 6);
    p.ell(140, 108, 42, 30, "#8ecc4e", 6);
    p.stroke([[72, 110], [106, 144], [166, 72]], 15, "#28944a");
    g.fillStyle = INK;
    g.font = "bold 32px Arial Black, Arial, sans-serif";
    g.textAlign = "center";
    g.fillText("LUFT ✓", 120, 192);
  } else {
    p.poly([[20, 24], [220, 24], [220, 216], [20, 216]], "#fbf4de", 8);
    p.poly([[120, 48], [164, 128], [120, 154], [76, 128]], "#4bb6f0", 7);
    p.stroke([[66, 66], [174, 152]], 16, "#d93a2f");
    p.stroke([[174, 66], [66, 152]], 16, "#d93a2f");
    g.fillStyle = INK;
    g.font = "bold 28px Arial Black, Arial, sans-serif";
    g.textAlign = "center";
    g.fillText("WASSER ❌", 120, 192);
  }
};

/** 200 x 200 spinning golden pound coin */
export const drawCoin = (label = "£", spin = 1) => (p: Pen) => {
  const g = p.g;
  const rx = Math.max(14, Math.abs(spin) * 84);
  p.ell(100, 100, rx, 84, "#d89020", 10);
  if (Math.abs(spin) > 0.35) {
    p.ell(100, 100, rx * 0.82, 70, "#ffd447", 6);
    p.arc(100, 100, rx * 0.66, 56, 205, 255, 10, "#fff4b0");
    g.save();
    g.translate(100, 104);
    g.scale(Math.max(0.25, Math.abs(spin)), 1);
    g.fillStyle = INK;
    g.font = `bold ${label.length > 2 ? 36 : 56}px Arial Black, Arial, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, 0, 0);
    g.restore();
  }
};

/** 160 x 160 crisp star spark */
export const drawSpark = (k: number) => (p: Pen) => {
  const pts: P2[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + k * 0.6;
    const r = i % 2 ? 26 : 68;
    pts.push([80 + r * Math.cos(a), 80 + r * Math.sin(a)]);
  }
  p.poly(pts, "#ffe452", 6);
  p.ell(80, 80, 18, 18, "#ffffff", 0);
};

/** 260 x 220 steaming bowl of spoiled green soup (Shot 11) */
export const drawSoupBowl = (popGerm: boolean, ph: number) => (p: Pen) => {
  const g = p.g;
  p.poly([[32, 92], [228, 92], [198, 194], [62, 194]], "#f6ecd8", 9);
  p.ell(130, 92, 96, 24, "#7fb838", 8);
  p.ell(96, 90, 12, 7, "#b6ea5c", 4);
  p.ell(158, 96, 10, 6, "#b6ea5c", 4);
  p.poly([[68, 128], [192, 128], [188, 166], [72, 166]], "#ffe24a", 5);
  g.fillStyle = INK;
  g.font = "bold 16px Arial Black, Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("VERDORBEN", 130, 148);
  if (popGerm) {
    const bob = Math.sin(ph) * 6;
    p.ell(130, 52 + bob, 28, 28, "#3e8ce8", 7);
    p.ell(120, 48 + bob, 6, 7, "#ffffff", 3);
    p.ell(140, 48 + bob, 6, 7, "#ffffff", 3);
    p.arc(130, 64 + bob, 11, 6, 15, 165, 5, INK);
  }
};

/** 240 x 260 pink glass perfume atomizer bottle spraying mist (Shot 11) */
export const drawPerfume = (spraying: boolean) => (p: Pen) => {
  const g = p.g;
  p.poly([[52, 88], [154, 88], [164, 224], [42, 224]], "#f78cb8", 9);
  p.poly([[76, 56], [130, 56], [130, 88], [76, 88]], "#f5c22a", 7);
  p.poly([[64, 134], [142, 134], [142, 184], [64, 184]], "#fff4ec", 5);
  g.fillStyle = INK;
  g.font = "bold 20px Arial Black, Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("DUFT", 103, 160);
  if (spraying) {
    for (let i = 0; i < 6; i++) {
      const ang = -0.35 + i * 0.14;
      const dist = 30 + (i % 2) * 18;
      p.ell(158 + Math.cos(ang) * dist, 64 + Math.sin(ang) * dist, 10, 10, "#ffd4f0", 3);
    }
  }
};

/** 260 x 240 folded sewer blueprint card with glowing lines (Shot 9) */
export const drawBlueprint = (p: Pen) => {
  const g = p.g;
  p.poly([[18, 22], [242, 22], [242, 214], [18, 214]], "#2a5d9c", 8);
  for (let i = 0; i < 5; i++) {
    p.stroke([[34, 48 + i * 36], [226, 48 + i * 36]], 3, "rgba(210,238,255,0.35)");
  }
  p.stroke([[44, 104], [214, 104]], 14, "#dff4ff");
  p.stroke([[44, 154], [214, 154]], 14, "#dff4ff");
  p.stroke([[96, 62], [96, 154]], 10, "#dff4ff");
  p.stroke([[164, 62], [164, 154]], 10, "#dff4ff");
  g.fillStyle = "#ffffff";
  g.font = "bold 24px Arial Black, Arial, sans-serif";
  g.textAlign = "center";
  g.fillText("KANAL-PLAN", 130, 198);
};

/** 160 x 160 wooden red clothespin + 180 x 200 golden medal (Shot 14 payoff!) */
export const drawClothespin = (p: Pen) => {
  p.poly([[52, 20], [108, 20], [98, 144], [62, 144]], "#e04c42", 8);
  p.stroke([[80, 74], [80, 142]], 6, INK);
  p.ell(80, 68, 24, 12, "#f5c22a", 6);
};

export const drawMedal = (p: Pen) => {
  const g = p.g;
  p.poly([[52, 14], [128, 14], [116, 86], [64, 86]], "#3464b4", 7);
  p.ell(90, 128, 56, 56, "#f5c22a", 8);
  p.ell(90, 128, 40, 40, "#ffe46a", 5);
  g.fillStyle = INK;
  g.font = "bold 24px Arial Black, Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("TOP", 90, 130);
};

/** 200 x 140 cartoon dust/splash puff (opaque, ink outlined) */
export const drawPuff = (k: number, col = "#f6ebd4") => (p: Pen) => {
  const pts: P2[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 1 + 0.16 * hash(i, k);
    pts.push([100 + 74 * r * Math.cos(a), 74 + 48 * r * Math.sin(a)]);
  }
  p.poly(pts, col, 7);
};

/** pure text badges ("1858!", "18 TAGE!", "?"): off since 2026-11-28 (Ricks Clips shows the thing itself; labels only on objects) */
export const BADGES = false;
