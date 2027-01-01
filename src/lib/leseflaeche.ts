// Lesefläche: Papier und Schilder, die man lesen soll, bleiben im Licht, werden aber nie so hell, dass das Leuchten (Bloom ab 1,0) die Schrift überstrahlt,
// und nie so dunkel, dass sie versinkt. Farbe und Richtung des Lichts bleiben, nur seine Stärke wird begrenzt. Eingeschaltet über `lesen` im Plan (docs/LICHT.md).
import * as THREE from "three";

/** Lichtstärke auf der Fläche, linear: Papier landet damit bei 0,5 bis 0,82, unter der Schwelle des Leuchtens */
export const LESELICHT = { unten: 0.55, oben: 0.86 };
const KAPPE = `{ vec3 w = vec3( 0.2126, 0.7152, 0.0722 ); float licht = dot( outgoingLight, w ) / max( dot( diffuseColor.rgb, w ), 1e-3 ); outgoingLight *= clamp( licht, ${LESELICHT.unten.toFixed(3)}, ${LESELICHT.oben.toFixed(3)} ) / max( licht, 1e-3 ); }\n#include <opaque_fragment>`;
const neu = new WeakMap<THREE.Material, THREE.Material>();
const lesbar = (m: THREE.Material): THREE.Material => {
  if (!(m as THREE.MeshLambertMaterial).isMeshLambertMaterial || !(m as THREE.MeshLambertMaterial).map) return m;
  let n = neu.get(m); if (n) return n; n = m.clone(); const alt = m.onBeforeCompile, key = m.customProgramCacheKey();
  n.onBeforeCompile = (s, r) => { alt.call(m, s, r); s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", KAPPE); }; n.customProgramCacheKey = () => `${key}_lesbar`;
  neu.set(m, n); return n;
};
/** alle bemalten Flächen eines Dings oder Schilds. Andere Clips mit demselben Ding bleiben unberührt: Das Material wird kopiert */
export const alsLeseflaeche = (o: THREE.Object3D) => o.traverse((x) => { const q = x as THREE.Mesh; if (q.isMesh) q.material = Array.isArray(q.material) ? q.material.map(lesbar) : lesbar(q.material); });
