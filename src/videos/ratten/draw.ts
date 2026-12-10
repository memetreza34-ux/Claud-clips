// Custom Pen drawings, articulated props and cast outfits for "Mehr Geld für weniger Ratten" (v2).
import { Pen, Outfit, INK } from "../pigeon/toon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const hash = (i: number, s: number) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// ---------------- cast outfits (white cartoon heads, bold coats) ----------------
export const GOVERNOR: Outfit = {
  jacket: "#2c5498",
  pants: "#f2ead6",
  boots: "#3a2824",
  hat: "tophat",
  buttons: "#f5c842",
  sash: "#d93a2f",
  moustache: "#5a3c28",
  build: "stout",
  skin: "#fbf8f2",
};

export const CLERK: Outfit = {
  jacket: "#6a7b52",
  pants: "#444854",
  boots: "#342a26",
  hat: "hair",
  hair: "#5c3c28",
  buttons: "#d8c89a",
  skin: "#fbf8f2",
};

export const GUEST: Outfit = {
  jacket: "#c9623c",
  pants: "#3c4a64",
  boots: "#3a2a22",
  hat: "hair",
  hair: "#362822",
  buttons: "#efe4c8",
  skin: "#fbf8f2",
};

export const CATCHER: Outfit = {
  jacket: "#8d5836",
  pants: "#3e4652",
  boots: "#2e2420",
  hat: "cap",
  cap: "#e5b646",
  buttons: "#d9b478",
  skin: "#fbf8f2",
};

// ---------------- cartoon rats ----------------
export type RatOpts = {
  tail?: "curly" | "none";
  pose?: "stand" | "scurry" | "faint" | "smug" | "rear";
  expr?: "dot" | "shock" | "smug" | "x";
  coin?: boolean;
  crown?: boolean;
  scaleTail?: number;
  stride?: number;
};

/** 320 x 240 cartoon rat (soles near y = 218), smooth curves and bold plum ink */
export const drawRat = (o: RatOpts = {}) => (p: Pen) => {
  const tail = o.tail ?? "curly";
  const pose = o.pose ?? "stand";
  const expr = o.expr ?? "dot";
  const FUR = "#8b93a0";
  const FUR_D = "#666e7c";
  const BELLY = "#c8ced6";
  const PINK = "#ef98a8";
  const g = p.g;
  p.ol = 8;

  if (pose === "faint") {
    if (tail === "curly") {
      p.stroke([[72, 162], [32, 148], [26, 114], [52, 102]], 11, PINK);
    }
    p.poly([[88, 178], [218, 178], [234, 212], [74, 212]], FUR_D, 8);
    p.ell(155, 166, 72, 42, FUR, 8);
    p.ell(156, 144, 46, 20, BELLY, 0);
    for (const x of [122, 186]) {
      p.stroke([[x, 126], [x - 8, 92]], 9, PINK);
      p.ell(x - 10, 88, 12, 6, PINK, 5);
    }
    p.ell(234, 174, 40, 32, FUR, 8);
    p.ell(212, 142, 20, 22, FUR, 7);
    p.ell(214, 144, 10, 11, PINK, 0);
    p.ell(274, 176, 9, 8, PINK, 5);
    p.stroke([[230, 162], [244, 176]], 5);
    p.stroke([[244, 162], [230, 176]], 5);
    return;
  }

  if (pose === "rear") {
    // proud rear view showing big round rump and gleaming white band-aid where the tail should be
    p.ell(124, 214, 20, 9, PINK, 6);
    p.ell(196, 214, 20, 9, PINK, 6);
    p.ell(112, 96, 24, 28, FUR, 7);
    p.ell(114, 98, 13, 15, PINK, 0);
    p.ell(208, 96, 24, 28, FUR, 7);
    p.ell(206, 98, 13, 15, PINK, 0);
    p.ell(160, 152, 74, 62, FUR, 9);
    // big white plaster cross right in center!
    p.poly([[122, 132], [198, 144], [192, 180], [116, 168]], "#fffaf0", 6);
    p.stroke([[146, 142], [170, 168]], 6, "#d93a2f");
    p.stroke([[170, 145], [144, 166]], 6, "#d93a2f");
    return;
  }

  if (tail === "curly") {
    const s = o.scaleTail ?? 1;
    p.stroke([[78, 174], [40, 162], [20, 128], [34, 92], [68, 96]], 12 * s, INK);
    p.stroke([[78, 174], [40, 162], [20, 128], [34, 92], [68, 96]], 7 * s, PINK);
  }

  const stride = o.stride ?? (pose === "scurry" ? 18 : 0);
  for (const fx of [106 - stride, 182 + stride]) {
    p.ell(fx, 214, 18, 8, PINK, 6);
  }

  const body: P2[] = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const rx = 74 * (1 - 0.14 * Math.sin(a));
    const ry = 54;
    body.push([150 + rx * Math.cos(a), 156 + ry * Math.sin(a)]);
  }
  p.gradFill(body, FUR, FUR_D, rad(-115), 0.35);
  p.clip(body, () => {
    p.ell(168, 182, 54, 42, BELLY, 0);
  });
  p.poly(body, null, 8);

  if (tail === "none") {
    p.poly([[62, 152], [98, 134], [112, 160], [76, 178]], "#fffaf0", 6);
    p.stroke([[78, 150], [96, 162]], 4, "#d93a2f");
    p.stroke([[92, 144], [82, 168]], 4, "#d93a2f");
  }

  p.ell(182, 82, 24, 26, FUR_D, 7);
  const snoutY = pose === "scurry" ? 136 : 126;
  const headPts: P2[] = [];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const c = Math.cos(a);
    const rx = c > 0 ? 58 : 42;
    const ry = 32 * (1 - 0.32 * Math.max(0, c));
    headPts.push([218 + rx * c, snoutY + ry * Math.sin(a)]);
  }
  p.poly(headPts, FUR, 8);

  p.ell(196, snoutY - 34, 25, 28, FUR, 7);
  p.ell(198, snoutY - 32, 14, 16, PINK, 0);
  p.ell(278, snoutY + 2, 11, 10, PINK, 5);
  for (const dy of [-10, 4, 16]) {
    p.stroke([[254, snoutY + 8], [298, snoutY + dy]], 3.5, INK);
  }

  const ex = 228;
  const ey = snoutY - 6;
  if (expr === "shock") {
    p.ell(ex, ey, 14, 15, "#ffffff", 5);
    p.dot(ex + 3, ey, 5, INK);
  } else if (expr === "smug") {
    p.arc(ex, ey + 2, 11, 8, 200, 340, 5, INK);
    p.arc(240, snoutY + 14, 14, 7, 10, 165, 5, INK);
  } else {
    p.ell(ex, ey, 8, 10, "#ffffff", 4);
    p.dot(ex + 2, ey, 5, INK);
    p.arc(240, snoutY + 14, 11, 5, 10, 150, 4, INK);
  }

  if (o.crown) {
    p.poly(
      [[174, snoutY - 56], [170, snoutY - 94], [190, snoutY - 72], [204, snoutY - 102], [220, snoutY - 72], [238, snoutY - 94], [234, snoutY - 56]],
      "#f5c22a",
      6,
    );
  }

  if (o.coin) {
    p.ell(222, 178, 34, 34, "#f5c22a", 7);
    p.ell(222, 178, 24, 24, "#ffd95e", 4);
    g.fillStyle = INK;
    g.font = "bold 28px Arial Black, Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("1¢", 222, 180);
  }
};

// ---------------- gold 1-cent coin (spin width factor for 3D flip illusion!) ----------------
/** 200 x 200 shining 1-cent coin, optional horizontal squeeze (-1..1) for smooth spinning */
export const drawCoin = (label = "1¢", spin = 1) => (p: Pen) => {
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
    g.font = "bold 56px Arial Black, Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, 0, 0);
    g.restore();
  }
};

// ---------------- curly pink rat tail + tail jar ----------------
/** 160 x 140 standalone pink curly rat tail (confetti & flying arcs) */
export const drawTail = (p: Pen) => {
  p.ol = 9;
  p.stroke([[24, 108], [62, 114], [110, 92], [130, 52], [96, 28], [76, 54]], 18, INK);
  p.stroke([[24, 108], [62, 114], [110, 92], [130, 52], [96, 28], [76, 54]], 10, "#ef98a8");
};

/** 240 x 320 apothecary jar packed with stylized pink ringelschwänze */
export const drawTailJar = (label = "SCHWÄNZE") => (p: Pen) => {
  const g = p.g;
  p.poly([[36, 74], [204, 74], [216, 296], [24, 296]], "#cce8f4", 9);
  const spots: [number, number, number][] = [
    [76, 150, 0.2], [134, 146, -0.4], [168, 170, 0.7], [84, 210, -0.2],
    [138, 212, 0.5], [166, 248, -0.5], [76, 260, 0.3], [122, 266, -0.1],
  ];
  for (const [cx, cy, a] of spots) {
    p.stroke([[cx - 24, cy + 16], [cx, cy - 16 + a * 10], [cx + 26, cy + 8], [cx + 12, cy + 28]], 13, INK);
    p.stroke([[cx - 24, cy + 16], [cx, cy - 16 + a * 10], [cx + 26, cy + 8], [cx + 12, cy + 28]], 8, "#ef98a8");
  }
  p.stroke([[52, 98], [46, 272]], 10, "rgba(255,255,255,0.65)");
  p.poly([[44, 34], [196, 34], [196, 74], [44, 74]], "#9a6034", 8);
  p.poly([[42, 168], [198, 168], [198, 224], [42, 224]], "#fbf4e0", 6);
  g.fillStyle = INK;
  g.font = "bold 25px Arial Black, Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(label, 120, 198);
};

// ---------------- animated scissors (Shot 12 snip!) ----------------
/** 260 x 260 chrome & red-handle shears, `open` 0 (snipped shut) .. 1 (wide open) */
export const drawScissors = (open: number) => (p: Pen) => {
  const a = 0.04 + 0.42 * open;
  for (const s of [-1, 1]) {
    p.rot = [s * a, 125, 130];
    p.poly([[118, 120], [244, 118], [220, 144], [118, 138]], "#dbe3ec", 7);
    p.stroke([[122, 130], [52, 124]], 13, INK);
    p.ell(44, 124 + s * 6, 24, 22, "#e0463c", 7);
    p.ell(44, 124 + s * 6, 11, 10, "#ffffff", 4);
  }
  p.rot = null;
  p.ell(126, 130, 10, 10, "#f5c22a", 5);
};

// ---------------- animated apple & axe (Shot 11!) ----------------
/** 160 x 160 glossy red apple with green leaf */
export const drawApple = (p: Pen) => {
  p.stroke([[80, 38], [86, 16]], 7, "#6e4228");
  p.ell(102, 24, 18, 9, "#5cb449", 5, 0, 360, -25);
  p.ell(80, 92, 54, 52, "#e83c34", 8);
  p.arc(64, 72, 26, 26, 195, 250, 9, "#ffada8");
};

/** 220 x 220 woodcutter axe (animated slide + bounce against red X) */
export const drawAxe = (p: Pen) => {
  p.stroke([[44, 192], [176, 48]], 18, "#9c6234");
  p.poly([[132, 42], [198, 28], [204, 96], [144, 80]], "#b9c2d0", 8);
  p.stroke([[192, 34], [198, 90]], 6, "#ffffff");
};

/** 240 x 240 big crisp red X */
export const drawRedX = (p: Pen) => {
  p.stroke([[30, 30], [210, 210]], 30, "#ffffff");
  p.stroke([[30, 30], [210, 210]], 18, "#d93a2f");
  p.stroke([[210, 30], [30, 210]], 30, "#ffffff");
  p.stroke([[210, 30], [30, 210]], 18, "#d93a2f");
};

// ---------------- office rubber stamp, coffee mug, stink, impacts, signs ----------------
export const drawDecree = (title: string, badge: string, red = false) => (p: Pen) => {
  const g = p.g;
  p.poly([[18, 14], [302, 14], [302, 206], [18, 206]], "#fbf4de", 8);
  g.fillStyle = INK;
  g.font = "bold 28px Arial Black, Arial, sans-serif";
  g.textAlign = "center";
  g.fillText(title, 160, 56);
  for (const y of [82, 102]) p.stroke([[44, y], [276, y]], 5, "#8f8a98");
  p.poly([[48, 124], [272, 124], [272, 186], [48, 186]], red ? "#d93a2f" : "#f5c22a", 7);
  g.fillStyle = red ? "#ffffff" : INK;
  g.font = "bold 40px Arial Black, Arial, sans-serif";
  g.fillText(badge, 160, 168);
};

export const drawStamp = (p: Pen) => {
  p.ell(130, 62, 54, 48, "#b06a38", 9);
  p.poly([[104, 96], [156, 96], [146, 152], [114, 152]], "#8a4f26", 8);
  p.poly([[32, 152], [228, 152], [236, 194], [24, 194]], "#524a5e", 9);
  p.poly([[34, 194], [226, 194], [226, 224], [34, 224]], "#d93a2f", 8);
};

export const drawBadge = (txt: string, bg = "#ffe24a", fg = INK) => (p: Pen) => {
  const g = p.g;
  p.poly([[16, 16], [304, 16], [304, 184], [16, 184]], bg, 9);
  p.poly([[130, 182], [160, 214], [190, 182]], bg, 0);
  p.stroke([[130, 182], [160, 214], [190, 182]], 9);
  g.fillStyle = fg;
  g.font = `bold ${txt.length > 4 ? 62 : 96}px Arial Black, Arial, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(txt, 160, 102);
};

/** 320 x 220 comic impact burst rays ("slap" / "boom") */
export const drawSlap = (p: Pen) => {
  for (const [x0, y0, x1, y1] of [[75, 165, 22, 196], [82, 112, 18, 92], [125, 62, 92, 16], [195, 62, 228, 16], [238, 112, 302, 92], [245, 165, 298, 196]] as const) {
    p.stroke([[x0, y0], [x1, y1]], 10, "#ffcf38");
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

/** 260 x 340 waving green stink waves */
export const drawStink = (ph: number) => (p: Pen) => {
  for (let k = 0; k < 3; k++) {
    const pts: P2[] = [];
    for (let i = 0; i <= 14; i++) {
      const y = 320 - i * 22;
      pts.push([54 + k * 74 + 18 * Math.sin(i * 0.75 + ph * Math.PI * 2 + k), y]);
    }
    p.stroke(pts, 11, ["#9ccc4a", "#7db238", "#b9df6c"][k]);
  }
};

/** 200 x 140 cartoon dust puff (opaque, ink outlined) */
export const drawPuff = (k: number) => (p: Pen) => {
  const pts: P2[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 1 + 0.16 * hash(i, k);
    pts.push([100 + 74 * r * Math.cos(a), 74 + 48 * r * Math.sin(a)]);
  }
  p.poly(pts, "#f6ebd4", 7);
  p.ell(82, 58, 22, 12, "#fffcf5", 0);
};

/** 160 x 160 flying ceramic coffee mug */
export const drawMug = (p: Pen) => {
  p.arc(124, 86, 22, 26, -75, 75, 11, "#fbf6ea");
  p.poly([[36, 40], [116, 40], [110, 134], [42, 134]], "#fbf6ea", 8);
  p.ell(76, 42, 40, 12, "#4f3020", 6);
};

/** 360 x 200 warm "5 ★ HOTEL" brass & cream sign (sewer set) */
export const drawHotelSign = (p: Pen) => {
  const g = p.g;
  p.poly([[16, 18], [344, 18], [344, 182], [16, 182]], "#f8d354", 10);
  p.poly([[30, 32], [330, 32], [330, 168], [30, 168]], "#c63c32", 6);
  g.fillStyle = "#fff6c8";
  g.font = "bold 36px Arial Black, Arial, sans-serif";
  g.textAlign = "center";
  g.fillText("★ ★ ★ ★ ★", 180, 78);
  g.fillStyle = "#ffffff";
  g.font = "bold 56px Arial Black, Arial, sans-serif";
  g.fillText("HOTEL", 180, 140);
};

/** 240 x 240 "KEINE KATZEN" circular prohibition sign */
export const drawNoCats = (p: Pen) => {
  p.ell(120, 120, 96, 96, "#ffffff", 9);
  // little black cat silhouette
  p.poly([[88, 92], [96, 62], [110, 82], [130, 82], [144, 62], [152, 92]], "#32303c", 0);
  p.ell(120, 114, 34, 28, "#32303c", 0);
  p.ell(120, 160, 40, 34, "#32303c", 0);
  // bold red circle + slash
  p.ell(120, 120, 92, 92, null, 18);
  p.arc(120, 120, 86, 86, 0, 360, 16, "#d93a2f");
  p.stroke([[56, 184], [184, 56]], 18, "#d93a2f");
};
