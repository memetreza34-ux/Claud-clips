// Übersetzt alle Materialien der Probefigur einmal, ohne etwas zu zeichnen. Nur für shader.mjs
import * as THREE from "three"; import { figurMaterial, kontur, konturMaterial, TOENE, zusatz } from "./material";
const aus = (t: string) => { document.body.textContent = "ERGEBNIS " + t; };
try {
  const r = new THREE.WebGLRenderer({ canvas: document.createElement("canvas") }), gl = r.getContext(), s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(), g = new THREE.SphereGeometry(1, 8, 8); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; g.setAttribute("aAo", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1));
  const d = new THREE.DirectionalLight(); d.castShadow = true; s.add(d, new THREE.HemisphereLight()); const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true;
  for (const m of [figurMaterial("#ffffff", TOENE.haut, zusatz(), t), figurMaterial("#ff0000", TOENE.stoff, zusatz()), konturMaterial(kontur()), konturMaterial(kontur(), 1, true)]) { const n = new THREE.Mesh(g, m); n.castShadow = n.receiveShadow = true; s.add(n); }
  r.compile(s, cam); const P = r.info.programs!, l = P.map((p) => { const x = (p as unknown as { program: WebGLProgram }).program; return gl.getProgramParameter(x, gl.LINK_STATUS) ? "ok" : "FEHLER " + gl.getProgramInfoLog(x) + (gl.getAttachedShaders(x) ?? []).map((q) => gl.getShaderInfoLog(q)).join("|"); });
  aus(JSON.stringify(l));
} catch (e) { aus("FEHLER " + String(e)); }
