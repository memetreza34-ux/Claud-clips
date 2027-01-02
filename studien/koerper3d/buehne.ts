// Hängt den räumlichen Körper in die vorhandene Szene, ohne src/ zu ändern: Die Welt wird normal gebaut, nur die Karten fallen weg und der Körper kommt dazu.
// Kamera, Licht, Küche, Dinge, Boden- und Dingschatten laufen weiter durch die Engine.
import * as THREE from "three";
import { Pen } from "../../src/videos/pigeon/toon";
import { auftritt, fertig } from "../../src/sets/auftritt";
import type { OwnSet } from "../../src/lib/CodeShort";
import type { Anzug, P2 } from "../../src/lib/figur";
import type { FigurPlatz, HaltungPlan } from "../../src/lib/spiel";
import type { Stage, V3 } from "../../src/lib/room";
import type { PlaceWorld } from "../../src/sets/place";
import { maleGesicht, maleGesichtRuhig, maleMantel, maleStoff, STOFF, WEIT } from "./gesicht";
import { baue, blickVon, gliedTon, type Drei, type Koerper3D, type Zeichner } from "./koerper";
import { EBENE, figurMaterial, kontur, konturBreite, konturMaterial, setzeZusatz, TOENE, zusatz } from "./material";
import { alsGeometrie, type Teil } from "./netz";

/** Zeichenfläche als Textur. Die Skizze ohne Browser tauscht sie aus */
export const LEINWAND: { mach: Zeichner } = { mach: (b, h, mal) => {
  const k = 4.2, c = document.createElement("canvas"); c.width = Math.round(b * k); c.height = Math.round(h * k); const g = c.getContext("2d")!; g.scale(k, k); mal(new Pen(g));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
} };
export type Welt = PlaceWorld & { stage: (id: number, f: number, light: number) => Stage; kamera: THREE.Vector3; zustand: unknown; figur3d?: Figur3D; stand3d?: { B: Koerper3D; blick: P2 } };

export class Figur3D {
  gruppe = new THREE.Group(); private netze: THREE.Mesh[] = []; private wegwerfen: { dispose: () => void }[] = []; private licht = zusatz(); private linie = kontur();
  constructor(eltern: THREE.Object3D) { eltern.add(this.gruppe); }
  private dazu(t: Teil, m: THREE.Material, mitKontur: number, haar = false) {
    const g = alsGeometrie(t), n = new THREE.Mesh(g, m); n.castShadow = n.receiveShadow = true; n.layers.set(EBENE); n.frustumCulled = false; this.gruppe.add(n); this.netze.push(n); this.wegwerfen.push(g, m);
    if (!mitKontur) return; const k = konturMaterial(this.linie, mitKontur, haar), h = new THREE.Mesh(g, k); h.layers.set(EBENE); h.frustumCulled = false; h.castShadow = false; h.userData.kontur = true; this.gruppe.add(h); this.netze.push(h); this.wegwerfen.push(k);
  }
  leere() { for (const n of this.netze) this.gruppe.remove(n); for (const w of this.wegwerfen) w.dispose(); this.netze = []; this.wegwerfen = []; }
  zeige(B: Koerper3D, o: Anzug, F: FigurPlatz, blick: P2, kamera: THREE.Vector3, pxJeMeter: number, winkel: number) {
    this.leere(); setzeZusatz(this.licht, F.zusatzlicht); this.linie.uBreit.value = konturBreite(pxJeMeter * B.u); this.linie.uDick.value.set(Math.cos(winkel), -Math.sin(winkel));
    const H = B.kopfmass, zur = kamera.clone().sub(B.mitte), seite = zur.dot(B.kopfAchsen.r) > 0 ? -1 : 1, h = F.haltung;
    const gesicht = LEINWAND.mach(2 * H.a * WEIT, 2 * H.b * WEIT, (p) => { p.g.translate(H.a * WEIT, H.b * WEIT); (B.extra.length ? maleGesichtRuhig : maleGesicht)(p, o, H, h.miene, blick, h.zu, seite); }, "gesicht"), stoff = LEINWAND.mach(STOFF.b, STOFF.h, (p) => (B.extra.length ? maleMantel : maleStoff)(p, o), "stoff"); this.wegwerfen.push(gesicht, stoff);
    this.dazu(B.kopf, figurMaterial(o.skin!, TOENE.haut, this.licht, gesicht), 1); this.dazu(B.rumpf, figurMaterial("#fff", TOENE.stoff, this.licht, stoff), 1); if (B.glieder.idx.length) this.dazu(B.glieder, figurMaterial(gliedTon(o), TOENE.glied, this.licht), 0); for (const e of B.extra) this.dazu(e.t, figurMaterial(e.farbe, TOENE[e.ton], this.licht), e.kontur);
    if (B.haar.idx.length) this.dazu(B.haar, figurMaterial(o.hair ?? "#5a4038", TOENE.haar, this.licht), 1, true);
    if (B.ansatz.idx.length) this.dazu(B.ansatz, figurMaterial(INK, TOENE.glied, this.licht), 0);
    if (B.locken.idx.length) this.dazu(B.locken, figurMaterial(mix(o.hair ?? "#5a4038", "#ffd9a8", 0.34), TOENE.haar, this.licht), 0);
    if (B.hut) { const f = HELM(o); this.dazu(B.hut, figurMaterial(f, TOENE.stoff, this.licht), 1); this.dazu(B.hutband!, figurMaterial(mischen(f, 0.5), TOENE.stoff, this.licht), 0); this.dazu(B.stern!, figurMaterial("#e6ebf2", TOENE.haut, this.licht), 0.55); }
  }
}
import { INK, mix, mul } from "../../src/videos/pigeon/toon";
const HELM = (o: Anzug) => mix(mul(o.hutfarbe ?? "#26325a", [1.3, 1.3, 1.3]), "#7f8fd0", 0.1), mischen = (f: string, k: number) => mix(f, INK, k);

/** dieselbe Welt, aber mit räumlichem Körper statt Karten */
export const mitKoerper = (set: OwnSet, drei: Record<number, Drei>): OwnSet => ({ ...set, key: set.key + "-3d", make: (kit) => {
  const w = set.make(kit) as unknown as Welt, alt = w.stage.bind(w), figur = (w.figur3d = new Figur3D(w.root));
  w.stage = (id, f, licht) => {
    const st = alt(id, f, licht), F = st.figuren?.[0], c = w.plan(id)?.cast?.[0]; st.figuren = []; if (!F || !c) { figur.leere(); return st; }
    const q = w.quelle(id), S = auftritt(w, q, f, (x, z) => w.floorAt(x, z)), K = S.koerper.find((x) => x.c === c)!, plan = c.haltung as HaltungPlan, o = F.anzug, B = baue(K, plan, o, (z) => S.ort(z), drei[id]), b = plan.blick, blick: P2 = Array.isArray(b) ? (b as P2) : b ? blickVon(B, S.ort(b.an)) : [0, 0];
    const k = (w as unknown as { camAt: (id: number, f: number) => { fov: number } }).camAt(id, f), d = w.kamera.distanceTo(B.mitte), px = 1920 / (2 * Math.tan((k.fov * Math.PI) / 360) * d);
    figur.zeige(B, o, F, blick, w.kamera, px, Math.atan2(-Math.sin(licht) + 0.8, -Math.cos(licht))); w.stand3d = { B, blick }; return st;
  };
  return w as never;
} });
export { fertig };
