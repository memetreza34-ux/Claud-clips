// Attrappe einer Grafikkarte: Der echte WebGLRenderer von three.js läuft in Node, zeichnet aber nichts. Sie merkt sich, welche
// Werte je Zeichenaufruf im Shader stehen und welcher Quelltext übersetzt würde. Kein Bild, kein Browser.
import { ohneBrowser } from "../scripts/ts_bundle.mjs";

/** nur diese Werte gelten als „im Shader benutzt“. Eine echte Karte streicht unbenutzte; hier wäre sonst alles Deklarierte aktiv. */
const LICHT = /^u[A-Z]|toneMappingExposure|grade|saturation|strength|hMax|darkness|offset|intensity/i;
export const attrappe = () => {
  ohneBrowser();
  const zuege = [], quellen = []; let prog = null, nr = 0;
  const TYP = { float: 0x1406, vec2: 0x8b50, vec3: 0x8b51, vec4: 0x8b52, mat3: 0x8b5b, mat4: 0x8b5c, int: 0x1404, bool: 0x8b56, sampler2D: 0x8b5e };
  const K = { VERTEX_SHADER: 0x8b31, FRAGMENT_SHADER: 0x8b30, ACTIVE_UNIFORMS: 0x8b86, ACTIVE_ATTRIBUTES: 0x8b89, LINK_STATUS: 0x8b82, COMPILE_STATUS: 0x8b81, VERSION: 0x1f02, MAX_TEXTURE_IMAGE_UNITS: 0x8872, FRAMEBUFFER_COMPLETE: 0x8cd5,
    SCISSOR_BOX: 0x0c10, VIEWPORT: 0x0ba2, TRIANGLES: 4, MAX_SAMPLES: 0x8d57, HIGH_FLOAT: 0x8df2 };
  const setze = (loc, ...v) => { if (loc) loc.p.werte[loc.n] = v.length === 1 && v[0]?.length ? [...v[0]] : v.length === 1 ? v[0] : v; };
  const F = {
    getContextAttributes: () => ({ alpha: true, antialias: false }), getExtension: () => null, getSupportedExtensions: () => [], isContextLost: () => false,
    getParameter: (p) => (p === K.VERSION ? "WebGL 2.0" : p === K.SCISSOR_BOX || p === K.VIEWPORT ? [0, 0, 1, 1] : 16), getShaderPrecisionFormat: () => ({ precision: 23, rangeMin: 127, rangeMax: 127 }),
    createShader: (t) => ({ t }), shaderSource: (s, q) => { s.q = q; }, createProgram: () => ({ id: ++nr, werte: {}, u: null }), attachShader: (p, s) => { p[s.t === K.VERTEX_SHADER ? "v" : "f"] = s.q; },
    linkProgram: (p) => { const m = new Map(); for (const x of `${p.v}\n${p.f}`.matchAll(/\buniform\s+(?:highp |mediump |lowp )?(\w+)\s+([^;]+);/g)) for (const n of x[2].split(",")) { const [, name, feld] = n.match(/\s*(\w+)\s*(\[)?/); if (TYP[x[1]] && !feld && LICHT.test(name)) m.set(name, TYP[x[1]]); } p.u = [...m]; quellen.push({ v: p.v, f: p.f }); },
    getProgramParameter: (p, k) => (k === K.ACTIVE_UNIFORMS ? p.u.length : k === K.ACTIVE_ATTRIBUTES ? 0 : true), getShaderParameter: () => true, getProgramInfoLog: () => "", getShaderInfoLog: () => "",
    getActiveUniform: (p, i) => ({ name: p.u[i][0], type: p.u[i][1], size: 1 }), getUniformLocation: (p, n) => ({ p, n }), useProgram: (p) => { prog = p; }, checkFramebufferStatus: () => K.FRAMEBUFFER_COMPLETE,
    drawArrays: () => zuege.push({ prog: prog.id, f: prog.f, ...prog.werte }), drawElements: () => zuege.push({ prog: prog.id, f: prog.f, ...prog.werte }),
  };
  for (const n of ["1f", "2f", "3f", "4f", "1i", "1fv", "2fv", "3fv", "4fv", "1iv", "2iv"]) F[`uniform${n}`] = setze;
  for (const n of ["3", "4"]) F[`uniformMatrix${n}fv`] = (l, _t, v) => setze(l, v);
  let c = 0x9000; const gl = new Proxy({}, { get: (_, k) => F[k] ?? (typeof k === "string" && /^[A-Z][A-Z0-9_]+$/.test(k) ? (K[k] ??= c++) : typeof k === "string" && k.startsWith("create") ? () => ({}) : () => null), has: () => true });
  const canvas = { width: 9, height: 16, clientWidth: 9, clientHeight: 16, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl };
  return { gl, canvas, zuege, quellen };
};
