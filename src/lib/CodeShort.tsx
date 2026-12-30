// A clip built entirely in code: every shot plays a three.js set (a RoomWorld subclass) through the pigeon engine's
// pipeline (ink lines, lens blur, bloom, tone map, grade, vignette) with flat 2D Pen characters as lit cards; captions
// and the finished mix on top. Works for vertical shorts (1080x1920) and 16:9 long videos (1920x1080): the size comes
// from the Composition. New clips pass `blenden` (from their plan): every change is a hard cut unless the plan names a
// crossfade and its length, and shots cut inside one place share one canvas. Old clips pass `xf` (8-frame crossfades, one
// canvas per shot). A fading shot mounts 10 frames early, invisible, so its canvas has drawn real frames before it shows. White flashes and an orange afterglow on the frames you pass.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, HueSaturationEffect } from "postprocessing";
import { EckenPass } from "./ecken";
import { rest } from "./kontakt";
import { InkPass, noInkFallback, type InkOptions } from "../videos/pigeon/ink";
import { HazeRays, Grain, type AtmosLook } from "./atmos";
import { LensBlur } from "../videos/pigeon/lensblur";
import { GradeEffect, GradeParams, GRADES, GRADE_STRENGTH, gradeFor } from "../videos/pigeon/grade";
import { WhipBlur } from "./whip";
import { LightPool, POOLS, PoolLook } from "./pool";
import { Kit } from "../videos/pigeon/build";
import { loadProps, loadModels } from "../videos/pigeon/props";
import { Captions } from "./Captions";
import { Untertitel } from "./Schrift";
import { KAMERA_NAH, ShotRow } from "./room";
import { eigenesLicht } from "../videos/pigeon/cardshade";
import type { LichtSatz } from "../videos/pigeon/shade";
import { nachbearbeiten, type LichtPlan } from "./look";
import { FADE, aktuell, deckkraft, fenster, laeufe, type Fenster } from "./schnitt";

type World = { root: THREE.Object3D; whipVel?: [number, number]; inside?: boolean; grade?: GradeParams; poolLook?: PoolLook; atmos?: AtmosLook | ((id: number, f: number) => AtmosLook | undefined);
  /** per-world look overrides: thinner ink in rooms, a softer bloom */ ink?: InkOptions; bloom?: number;
  /** eigener Lichtsatz und Lichtplan (RoomWorld), nur in neuen Clips */ beleuchten?: (satz: LichtSatz, plan?: LichtPlan) => void; update: (id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => THREE.Vector3 };
type Dof = (id: number, f: number) => { cInf: number; focus?: (f: number) => [number, number, number] };
/** one place: a key (shots with the same key share nothing but the code), how to build it, its depth of field */
export type OwnSet = { key: string; make: (kit: Kit) => World; dof: Dof };
type Word = { w: string; s: number; e: number };
export type CodeShortProps = {
  shots: ShotRow[]; sets: Record<number, OwnSet>; /** alte Clips: diese Einstellungen blenden 8 Bilder ein */ xf?: Set<number>;
  /** Clips mit Regieplan: Länge der Blende je Einstellung, alles andere ist harter Schnitt */ blenden?: Record<number, number>; /** nur neue Clips: anders schreiben als sprechen, z. B. {"neunzehnhundertachtzig": "1980"} */ schreibweise?: Record<string, string>; audio: string; words: Word[];
  /** Look und Licht aus dem Plan (LOOK aus sets.ts, src/lib/look.ts). Ersetzt `wal` und alle Look-Werte der Orte. */ look?: LichtPlan;
  captions?: "short" | "long" | "none"; flashes?: number[]; glowAt?: number; background?: string;
  /** whale look (2026-12-21): ignore the worlds' own muted grade, thin ink, soft bloom, haze and grain; bright, saturated, thick lines */ wal?: boolean;
  /** shots rendered in Blender (scripts/blender/render.py): shot id -> folder under public/ holding <clip frame>.jpg,
   *  or { dir, step } when only every step-th frame of the shot was rendered (render.py --step) */
  plates?: Record<number, string | { dir: string; step: number }>;
  /** extra glTF models for this short only: kit name -> path under public/ (e.g. CC0 props from Poly Haven) */
  models?: Record<string, string>;
};
/** Untertitel in Clips mit Regieplan: höchstens so lange nach dem Wortende (s) */
const WORT_HALTEN = 0.4;

const makeBloom = (h: number) => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, hh: number) => setSize(Math.round((h * w) / Math.max(hh, 1)), h);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3(), scr = new THREE.Vector3();
type Warm = { h: number; done: boolean };
const release = (w: Warm) => { if (!w.done) { w.done = true; continueRender(w.h); } };

const useKit = (models?: Record<string, string>) => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("furniture props", { timeoutInMilliseconds: 120000 }));
  useEffect(() => { Promise.all([loadProps(), loadModels(models ?? {})]).then(([a, b]) => setKit({ ...a, ...b })); }, [models]);
  useEffect(() => { if (kit) continueRender(handle); }, [kit, handle]);
  return kit;
};

const GRADE_NIGHT: GradeParams = {
  ky: [0.02, 0.11, 0.27, 0.56, 0.84, 0.96, 1],
  sat: [0.95, 1.12, 1.24],
  tintS: [0.026, -0.008],
  tintM: [0.014, -0.004],
  tintH: [0, 0.004],
  vig: [0.22, 0.38],
};

/** rooms (look probe 2026-12-09): the reference's interiors are dark, rich and warm, with deep coloured corners.
 *  Firmer S-curve with lifted (not crushed) blacks, more saturation in the mids, warm highlights, violet shadows,
 *  a strong vignette. */
const GRADE_INSIDE: GradeParams = {
  ky: [0.035, 0.1, 0.25, 0.53, 0.81, 0.945, 1],
  sat: [1.2, 1.4, 1.2],
  tintS: [0.02, 0.0],
  tintM: [-0.02, 0.018],
  tintH: [-0.03, 0.02],
  vig: [0.55, 0.22],
};
const POOL_INSIDE = { strength: 0.85, radius: 0.6, shade: [0.36, 0.34, 0.62] as [number, number, number], warm: [1.08, 1.0, 0.9] as [number, number, number] };

const applyGrade = (fx: GradeEffect, light: ShotRow["light"], inside = false) => {
  const tag = fx as unknown as { _light?: string };
  const key = inside ? "in-" + light : light;
  if (tag._light === key) return;
  if (inside) {
    fx.set(GRADE_INSIDE);
    fx.amount = 1;
    tag._light = key;
  } else if (light === "golden" || light === "day") {
    gradeFor(fx, light);
  } else if (light === "warm") {
    fx.set(GRADES.day, GRADES.golden, 0.28);
    fx.amount = 1;
    tag._light = light;
  } else {
    fx.set(GRADE_NIGHT);
    fx.amount = 1;
    tag._light = light;
  }
};

const Inner: React.FC<{ id: number; f: number; kit: Kit; warm: Warm; set: OwnSet; h: number; light: ShotRow["light"]; wal?: boolean; look?: LichtPlan; eigen: boolean }> = ({ id, f, kit, warm, set, h, light, wal, look, eigen }) => {
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => {
    const w = set.make(kit);
    // jede Zeichenfläche hat ihr eigenes Licht, sonst färbt die nächste Einstellung schon im Vorlauf die alte um (Q-06)
    if (w.beleuchten && (look || eigen)) w.beleuchten(eigenesLicht(gl), look);
    else if (look) throw new Error(`Look „${look.look}“: Ort „${set.key}“ ist kein RoomWorld aus src/lib/room.ts und kennt keinen Lichtplan`);
    return w;
  }, [kit, set, gl, look, eigen]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    ecken: null as EckenPass | null,
    haze: new HazeRays(),
    grain: new Grain(),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    whip: new WhipBlur(),
    bloom: makeBloom(h),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
    pool: new LightPool(),
    sat: new HueSaturationEffect({ saturation: wal ? 0.32 : 0.08 }),
    vig: new VignetteEffect(wal ? { offset: 0.32, darkness: 0.42 } : { offset: 0.34, darkness: 0.36 }),
  }), [camera, scene, h, wal]);
  if (look) { fx.ink.tiefeHalten(); fx.ecken ??= new EckenPass(fx.ink, camera as THREE.PerspectiveCamera); }
  useEffect(() => () => { fx.ink.dispose(); fx.ecken?.dispose(); }, [fx]);
  useEffect(() => {
    let n = 0;
    const step = () => { if (++n < 3) requestAnimationFrame(step); else release(warm); };
    requestAnimationFrame(step);
    const t = setTimeout(() => release(warm), 2000);
    return () => clearTimeout(t);
  }, [world, fx, warm]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <>{fx.ecken && <primitive object={fx.ecken} dispose={null} />}</>
      <primitive object={fx.haze} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.whip} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
      <primitive object={fx.pool} dispose={null} />
      <primitive object={fx.sat} dispose={null} />
      <primitive object={fx.vig} dispose={null} />
      <primitive object={fx.grain} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const cam = camera as THREE.PerspectiveCamera;
  const target = world.update(id, f, cam, scene), Z = look?.stand(id, f).z;
  noInkFallback(world.root);
  { const at = Z ? Z.dunst : wal ? undefined : typeof world.atmos === "function" ? world.atmos(id, f) : world.atmos; fx.haze.set(at, f, cam); fx.grain.set(at?.grain ?? 0, f); }
  const d = set.dof(id, f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
  // light pool around the subject: its screen position, nudged up toward the faces
  scr.copy(fpt).project(cam);
  fx.pool.set((scr.x + 1) / 2, (scr.y + 1) / 2 + 0.05, cam.aspect, Z ? Z.pool : (wal ? undefined : world.poolLook) ?? (world.inside && !wal ? POOL_INSIDE : POOLS[light]));
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  const wv = world.whipVel;
  fx.whip.setVel(wv ? wv[0] : 0, wv ? wv[1] : 0);
  { const tag = fx as unknown as { _own?: unknown }; if (tag._own !== world) { tag._own = world; if (world.ink && !wal) fx.ink.set(world.ink); if (world.bloom !== undefined && !wal) fx.bloom.intensity = world.bloom; } }
  if (Z) { nachbearbeiten(fx, gl, Z); fx.ecken?.setze(0.7 * Z.kontakt, rest(Z.licht)); }
  else if (wal) applyGrade(fx.grade, light === "night" ? "night" : "day", false);
  else if (world.grade) { const g = fx.grade as unknown as { _light?: string }; if (g._light !== "own") { fx.grade.set(world.grade); fx.grade.amount = 1; g._light = "own"; } }
  else applyGrade(fx.grade, light, !!world.inside);
  return (
    <>
      <primitive key={world.root.uuid} object={world.root} dispose={null} />
      {post}
    </>
  );
};

const ShotView: React.FC<{ lauf: Fenster[]; kit: Kit; p: CodeShortProps }> = ({ lauf, kit, p }) => {
  const t = useCurrentFrame(), { width, height } = useVideoConfig();
  const f = lauf[0].von + t, w = aktuell(lauf, f), { id, a } = w, sh = p.shots[id - 1], set = p.sets[lauf[0].id];
  const alpha = deckkraft(w, f);
  // plates from the clip, or from the render's input props (make_clip.py final --blender passes {plates: {...}})
  const plate = (p.plates ?? (getInputProps() as { plates?: CodeShortProps["plates"] }).plates)?.[id];
  const warm = useMemo<Warm>(() => (plate ? { h: 0, done: true } : { h: delayRender("warm up " + set.key + lauf[0].id), done: false }), [set, lauf[0].id, !!plate]);
  useEffect(() => () => release(warm), [warm]);
  if (plate) {
    const dir = typeof plate === "string" ? plate : plate.dir, step = typeof plate === "string" ? 1 : plate.step;
    const pf = Math.min(sh.b - 1, Math.max(a, f)), shown = a + Math.floor((pf - a) / step) * step;
    return (
      <AbsoluteFill style={{ opacity: alpha }}>
        <Img src={staticFile(`${dir}/${shown}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ opacity: alpha }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: p.wal ? 1.3 : 1.0 }}
        camera={{ fov: 40, near: p.look ? KAMERA_NAH : 0.2, far: 1500 }}>
        <Inner id={id} f={Math.max(a, f)} kit={kit} warm={warm} set={set} h={height} light={sh.light} wal={p.wal} look={p.look} eigen={!!p.blenden} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const CodeShort: React.FC<CodeShortProps> = (p) => {
  const f = useCurrentFrame();
  const kit = useKit(p.models);
  if (p.look && p.wal) throw new Error("CodeShort: look oder wal, nicht beides. wal ist der alte Schalter und ändert nur die Nachbearbeitung");
  const teile = useMemo(() => {
    const B = p.blenden, w = fenster(p.shots, (id) => (B ? B[id] ?? 0 : p.xf?.has(id) ? FADE : 0));
    return B ? laeufe(w, (id) => p.sets[id]) : w.map((x) => [x]);
  }, [p.shots, p.sets, p.blenden, p.xf]);
  if (!kit) return null;
  const fl = (p.flashes ?? []).find((x) => f >= x && f < x + 5);
  const flash = fl === undefined ? 0 : [1, 0.8, 0.55, 0.3, 0.12][f - fl];
  const g0 = p.glowAt ?? -1e9, glow = f >= g0 + 3 && f < g0 + 12 ? 0.35 * (1 - (f - g0 - 3) / 9) : 0;
  return (
    <AbsoluteFill style={{ background: p.background ?? "#f2c79a" }}>
      {teile.map((l) => (
        <Sequence key={l[0].id} from={l[0].von} durationInFrames={l[l.length - 1].b - l[0].von}>
          <ShotView lauf={l} kit={kit} p={p} />
        </Sequence>
      ))}
      {glow > 0 && <AbsoluteFill style={{ background: "#ff9a3c", opacity: glow, mixBlendMode: "screen" }} />}
      {flash > 0 && <AbsoluteFill style={{ background: "#fff8e8", opacity: flash }} />}
      {p.captions !== "none" && (p.blenden ? <Untertitel words={p.words} mode={p.captions} halten={WORT_HALTEN} schreibweise={p.schreibweise} /> : <Captions words={p.words} mode={p.captions} />)}
      <Audio src={p.audio} />
    </AbsoluteFill>
  );
};
