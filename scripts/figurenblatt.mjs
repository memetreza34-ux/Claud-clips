// Figurenblatt: zeichnet Figuren mit der echten Zeichenroutine als SVG. Zum Prüfen von Kleidung, Gesicht, Sitzen, ohne Bild-Render und ohne Browser.
//   node scripts/figurenblatt.mjs <blatt.mjs> <ziel.svg>     blatt.mjs exportiert default [{ name, anzug, haltung, sitz? (Meter), scale? }]
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { laden } from "./ts_bundle.mjs";

/** kleine Zeichenfläche, die SVG schreibt: nur was Pen benutzt */
let nr = 0;
export class SvgFlaeche {
  constructor() { this.aus = []; this.d = ""; this.st = []; this.globalAlpha = 1; this.lineCap = "butt"; this.lineJoin = "miter"; this.fillStyle = this.strokeStyle = "#000"; this.lineWidth = 1; this.def = []; this.auf = 0; this.globalCompositeOperation = "source-over"; }
  beginPath() { this.d = ""; } moveTo(x, y) { this.d += `M${x.toFixed(1)} ${y.toFixed(1)}`; } lineTo(x, y) { this.d += `L${x.toFixed(1)} ${y.toFixed(1)}`; } closePath() { this.d += "Z"; }
  arc(x, y, r) { this.d += `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }
  farbe(c) { if (typeof c === "string") return this.ton ? this.ton(c) : c; const id = `v${nr++}`; this.def.push(c.svg(id)); return `url(#${id})`; }
  fill(regel) { if (this.globalCompositeOperation !== "source-over") return; this.aus.push(`<path d="${this.d}" fill="${this.farbe(this.fillStyle)}" fill-opacity="${this.globalAlpha}"${regel ? ` fill-rule="${regel}"` : ""}/>`); }
  stroke() { this.aus.push(`<path d="${this.d}" fill="none" stroke="${this.farbe(this.strokeStyle)}" stroke-opacity="${this.globalAlpha}" stroke-width="${this.lineWidth}" stroke-linecap="${this.lineCap}" stroke-linejoin="${this.lineJoin}"/>`); }
  fillRect(x, y, w, h) { this.aus.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${this.farbe(this.fillStyle)}" fill-opacity="${this.globalAlpha}"/>`); }
  save() { this.st.push([this.globalAlpha, this.auf, this.globalCompositeOperation]); this.auf = 0; }
  restore() { this.aus.push("</g>".repeat(this.auf)); [this.globalAlpha, this.auf, this.globalCompositeOperation] = this.st.pop(); }
  clip() { const id = `c${nr++}`; this.def.push(`<clipPath id="${id}"><path d="${this.d}"/></clipPath>`); this.aus.push(`<g clip-path="url(#${id})">`); this.auf++; }
  verlauf(kopf) { const st = []; return { addColorStop: (o, c) => st.push(`<stop offset="${o}" stop-color="${this.ton ? this.ton(c) : c}"/>`), svg: (id) => kopf(id, st.join("")) }; }
  createLinearGradient(a, b, c, d) { return this.verlauf((id, s) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${a}" y1="${b}" x2="${c}" y2="${d}">${s}</linearGradient>`); }
  createRadialGradient(a, b, _r, c, d, r) { return this.verlauf((id, s) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${c}" cy="${d}" r="${r}">${s}</radialGradient>`); }
  translate(x, y) { this.aus.push(`<g transform="translate(${x} ${y})">`); this.auf++; }
  svg() { return `<defs>${this.def.join("")}</defs>${this.aus.join("")}${"</g>".repeat(this.auf)}`; }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const M = await laden(`export * from "./src/lib/figur.ts"; export { haltungAus } from "./src/lib/spiel.ts"; export { Pen } from "./src/videos/pigeon/toon.ts"; export { SU } from "./src/videos/pigeon/cast.ts";`);
  const blatt = (await import(pathToFileURL(path.resolve(process.argv[2])))).default, S = Math.min(4, blatt.length), W = 640, H = 1150;
  const teile = blatt.map(({ name, anzug, haltung, sitz }, i) => {
    const h = M.haltungAus(haltung); if (anzug.statur) h.statur = anzug.statur;
    if (h.sitz) { const g = h.dreh * Math.PI / 180, l = 0.44 * M.BEINLAENGE, tief = 26; h.becken = [h.becken[0], h.becken[1] + 975 - M.HUEFTE - sitz / M.SU - 13]; h.fuesse = h.fuesse.map((f) => ({ ...f, x: f.x + Math.sin(g) * l, vor: Math.cos(g) * l, tief: tief * Math.cos(g), hoch: -tief * Math.cos(g) })); }
    const c = new SvgFlaeche(); M.zeichneFigur(new M.Pen(c), anzug, h, "alles", { seed: 11 + i * 7 });
    return `<svg x="${(i % S) * W}" y="${Math.floor(i / S) * H}" width="${W}" height="${H}" viewBox="-20 -120 640 1150"><rect x="-20" y="-120" width="640" height="1150" fill="#9db4b8"/><rect x="-20" y="960" width="640" height="90" fill="#7d9296"/>${c.svg()}<text x="0" y="-80" font-size="36" font-family="sans-serif">${name}</text></svg>`;
  });
  writeFileSync(process.argv[3], `<svg xmlns="http://www.w3.org/2000/svg" width="${S * W / 2}" height="${Math.ceil(blatt.length / S) * H / 2}" viewBox="0 0 ${S * W} ${Math.ceil(blatt.length / S) * H}">${teile.join("")}</svg>`);
  console.log(process.argv[3]);
}
