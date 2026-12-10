// Characters, held tools, and 2D particle cards for looktest ("Der Café-Tunnel").
import { FrontOpts, INK, Outfit, Pen, SideOpts, bodyFront, bodySide } from "../pigeon/toon";

export const HERO_COAT: Outfit = {
  skin: "#fbf8f2",
  jacket: "#2c3d55",
  pants: "#232632",
  boots: "#1f1d28",
  hat: "cap",
  cap: "#253042",
  buttons: "#d8ae48",
  moustache: "#2c242b",
};

export const HERO_TUNNEL: Outfit = {
  skin: "#fbf8f2",
  jacket: "#ded1b8",
  pants: "#2b3240",
  boots: "#241d22",
  hat: "cap",
  cap: "#4d3c30",
  belt: "#5a3b25",
  moustache: "#2c242b",
};

export const HERO_VAULT: Outfit = {
  skin: "#fbf8f2",
  jacket: "#222938",
  pants: "#1f2430",
  boots: "#1c1926",
  hat: "hair",
  hair: "#252028",
  moustache: "#2c242b",
};

export const PED_A: Outfit = {
  skin: "#fbf8f2",
  jacket: "#c98344",
  pants: "#3a3540",
  boots: "#282229",
  hat: "hair",
  hair: "#6c4832",
};

export const PED_B: Outfit = {
  skin: "#fbf8f2",
  jacket: "#6b8a5b",
  pants: "#2f3542",
  boots: "#231f28",
  hat: "bonnet",
  dress: "#6b8a5b",
};

/** side-view walker carrying a leather briefcase whose swing matches bodySide's arm phase */
export const drawWalkerCase = (p: Pen, o: Outfit, so: SideOpts) => {
  bodySide(p, o, so);
  const ph = so.phase ?? 0;
  // matches bodySide's near-hand trajectory while walking in march mode
  const nearFwd = so.mode === "march" ? Math.cos(Math.PI * 2 * ph) * 0.8 : 0;
  const ang = ((-30 * Math.PI) / 180) * nearFwd;
  const u = (2 * 118 * 0.94) / 100;
  const sx = 302 + 2 * u, sy = 505;
  const aLen = 0.95 * 195;
  const hx = sx + Math.sin(ang) * aLen * 0.96;
  const hy = sy + Math.cos(ang) * aLen * 0.96;
  p.rot = [ang * 0.45, hx, hy];
  p.stroke([[hx - 12, hy + 2], [hx - 10, hy - 14], [hx + 10, hy - 14], [hx + 12, hy + 2]], 7, "#3a2518");
  p.poly([[hx - 48, hy + 8], [hx + 48, hy + 8], [hx + 52, hy + 72], [hx - 52, hy + 72]], "#8a522e", 5.5);
  p.poly([[hx - 48, hy + 8], [hx + 48, hy + 8], [hx + 44, hy + 28], [hx - 44, hy + 28]], "#a36339", 4);
  p.dot(hx - 18, hy + 28, 5, "#e0b748");
  p.dot(hx + 18, hy + 28, 5, "#e0b748");
  p.rot = null;
};

/** front hero gripping a brass padlock in extended right hand (Shot 2 insert / reaction) */
export const drawLockHero = (p: Pen, o: Outfit, fo: FrontOpts, showKey: boolean) => {
  bodyFront(p, o, fo);
  if (!showKey) return;
  const hx = 342, hy = 530;
  p.stroke([[hx - 22, hy + 4], [hx + 18, hy - 12]], 5, "#d8ac42");
  p.dot(hx - 24, hy + 6, 12, "#e5bc54");
  p.dot(hx - 24, hy + 6, 5, INK);
};

/** side-view digger gripping a wooden pickaxe pivoting around the pushed hand anchor */
export const drawPickaxeDigger = (p: Pen, o: Outfit, so: SideOpts, swingAngle: number) => {
  bodySide(p, o, so);
  const h = so.hand ?? [388, 548];
  const hx = h[0], hy = h[1];
  p.rot = [swingAngle, hx, hy];
  // hickory handle
  p.line([[hx - 55, hy + 18], [hx + 95, hy - 28]], "#8c5730", 13);
  // curved forged iron pickaxe head at front end
  const px = hx + 90, py = hy - 26;
  p.poly(
    [
      [px - 20, py - 68],
      [px + 8, py - 74],
      [px + 28, py - 24],
      [px + 22, py + 44],
      [px + 4, py + 76],
      [px - 6, py + 32],
      [px - 12, py - 22],
    ],
    "#636d7d",
    5.5,
  );
  // metallic glint along cutting point
  p.stroke([[px + 2, py + 48], [px + 4, py + 72]], 4, "#b8c3d4");
  p.stroke([[px - 10, py - 50], [px - 6, py - 66]], 4, "#b8c3d4");
  p.rot = null;
};

/** front hero emerging in the vault with heavy canvas loot sack and steel crowbar gripped in lowered hands */
export const drawVaultHero = (p: Pen, o: Outfit, fo: FrontOpts) => {
  bodyFront(p, o, fo);
  // bulging canvas sack anchored directly at left hip hand (~242, 600)
  const sx = 238, sy = 602;
  p.poly(
    [
      [sx - 44, sy - 6],
      [sx + 28, sy - 16],
      [sx + 46, sy + 82],
      [sx + 18, sy + 118],
      [sx - 56, sy + 110],
      [sx - 66, sy + 44],
    ],
    "#c9a468",
    6,
  );
  // sack neck tie & gold bars peeking out right at hand grip
  p.poly([[sx - 24, sy - 38], [sx + 16, sy - 40], [sx + 10, sy - 14], [sx - 18, sy - 14]], "#dfb646", 4);
  p.line([[sx - 20, sy - 10], [sx + 14, sy - 10]], "#6e4726", 9);
  p.dot(sx + 2, sy - 6, 7, "#fbf8f2");
  // dark steel crowbar gripped straight in right hip hand (~362, 595)
  const cx = 362, cy = 595;
  p.line([[cx - 12, cy + 72], [cx + 22, cy - 92]], "#5b6474", 12);
  p.stroke([[cx + 22, cy - 92], [cx + 40, cy - 110], [cx + 54, cy - 98]], 10, INK);
  p.stroke([[cx + 22, cy - 92], [cx + 40, cy - 110], [cx + 54, cy - 98]], 6, "#8893a6");
  p.dot(cx - 2, cy, 7, "#fbf8f2");
};

/** 2D dust puff burst card */
export const fxDustBurst = (p: Pen, seed: number, warm = false) => {
  const g = p.g;
  const col = warm ? "238,218,184" : "180,162,140";
  for (let i = 0; i < 6; i++) {
    const a = (i * 1.05 + seed) % (Math.PI * 2);
    const r = 18 + (i % 3) * 14;
    const x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r * 0.7;
    const gr = g.createRadialGradient(x, y, 2, x, y, 28);
    gr.addColorStop(0, `rgba(${col},0.72)`);
    gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, 28, 0, Math.PI * 2);
    g.fill();
  }
};

/** 2D gold spark star burst card */
export const fxSparks = (p: Pen, seed: number) => {
  const g = p.g;
  g.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const a = (i * 0.89 + seed * 1.7) % (Math.PI * 2);
    const r0 = 14 + (i % 2) * 8, r1 = 42 + (i % 3) * 12;
    g.strokeStyle = i % 2 ? "#fff4b8" : "#ffae34";
    g.lineWidth = i % 2 ? 4 : 3;
    g.beginPath();
    g.moveTo(64 + Math.cos(a) * r0, 64 + Math.sin(a) * r0);
    g.lineTo(64 + Math.cos(a) * r1, 64 + Math.sin(a) * r1);
    g.stroke();
  }
};
