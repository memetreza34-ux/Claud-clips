// Practical lamps (Ricks Clips comparison 2026-11-28): the reference lights its rooms from lamps, candles and fires you
// can see in the frame; ours had one sun. A lamp here is a real point light (the two-tone shader in pigeon/shade.ts adds
// it as a warm pool on walls and props), an HDR bulb the bloom pass makes shine, and a soft additive halo.
import * as THREE from "three";
import { NOINK } from "../videos/pigeon/ink";
import { ctex } from "../videos/pigeon/paint";
import type { V3 } from "./room";

const haloTex = () =>
  ctex("lampHalo", 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,0.9)");
    gr.addColorStop(0.25, "rgba(255,255,255,0.35)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });

export type LampOpts = {
  /** light colour */ color?: string;
  /** point-light strength (about 1 = a candle a metre away, 3 = a wall lamp) */ power?: number;
  /** reach in metres, the light is zero beyond it */ reach?: number;
  /** bulb or flame radius in metres, 0 = no visible bulb */ bulb?: number;
  /** halo diameter in metres, 0 = none */ halo?: number;
  /** a flame instead of a round bulb */ flame?: boolean;
  /** Tageslicht durch ein Fenster: folgt mit Look der Stimmung (nachts aus) */ fenster?: boolean;
  /** only the bulb and halo, no light (extra flames of one candelabra share one light) */ noLight?: boolean;
};

/** Birne, Lichthof oder Schirm geht mit Look zusammen mit den Lampen an und aus ("licht": {"lampen": 0}) */
export const leuchtet = (o: THREE.Mesh | THREE.Sprite, aus = "#000000") => { const m = o.material as THREE.MeshBasicMaterial & { emissive?: THREE.Color }; o.userData.leuchtet = (m.emissive ?? m.color).clone(); o.userData.aus = new THREE.Color(aus); return o; };

/** add one lamp at `pos`; returns the light so a set can flicker it in tick() */
export const addLamp = (root: THREE.Object3D, pos: V3, o: LampOpts = {}) => {
  const col = new THREE.Color(o.color ?? "#ffc070");
  const light = new THREE.PointLight(col, o.power ?? 2, o.reach ?? 3.5, 2);
  light.position.set(...pos);
  if (o.fenster) light.userData.fenster = light.intensity;
  if (!o.noLight) root.add(light);
  const r = o.bulb ?? 0.045;
  if (r > 0) {
    const geo = o.flame ? new THREE.SphereGeometry(r, 8, 6).scale(0.6, 1.5, 0.6) : new THREE.SphereGeometry(r, 10, 8);
    const bulb = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(2.6), fog: false }));
    leuchtet(bulb, "#cfc6b4");
    bulb.position.set(...pos);
    bulb.layers.set(NOINK);
    root.add(bulb);
  }
  const h = o.halo ?? 0.5;
  if (h > 0) {
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: col.clone().multiplyScalar(0.55), transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    leuchtet(halo);
    halo.position.set(...pos);
    halo.scale.setScalar(h);
    halo.layers.set(NOINK);
    root.add(halo);
  }
  return light;
};

/** gentle flame flicker for a candle or fire lamp, stable per frame (renders are deterministic) */
export const flicker = (light: THREE.PointLight, base: number, f: number, seed = 0) => {
  light.intensity = base * (1 + 0.06 * Math.sin(f * 0.9 + seed) + 0.04 * Math.sin(f * 2.3 + seed * 1.7));
};
