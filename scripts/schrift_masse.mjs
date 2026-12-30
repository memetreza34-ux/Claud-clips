// Zeichenbreiten der Untertitelschrift aus der Datei selbst, damit die Aufteilung der Untertitel ohne Browser rechenbar ist.
// usage: node scripts/schrift_masse.mjs   (schreibt src/lib/schriftmasse.json, nur nach einem Wechsel der Schrift nötig)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const DATEI = new URL("../public/schrift/Poppins-ExtraBold.otf", import.meta.url);
export const ZEICHEN = " ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜabcdefghijklmnopqrstuvwxyzäöüßéèáàçñ0123456789.,:;?!-–—'’&%€/()+…";
const tabellen = (b) => Object.fromEntries(Array.from({ length: b.readUInt16BE(4) }, (_, i) => 12 + i * 16).map((o) => [b.toString("latin1", o, o + 4), b.readUInt32BE(o + 8)]));
/** Breite je Zeichen in Teilen der Schriftgröße */
export const masse = (b = readFileSync(DATEI)) => {
  const T = tabellen(b), em = b.readUInt16BE(T.head + 18), nH = b.readUInt16BE(T.hhea + 34), n = b.readUInt16BE(T.cmap + 2);
  const sub = Array.from({ length: n }, (_, i) => T.cmap + b.readUInt32BE(T.cmap + 4 + i * 8 + 4)).find((o) => b.readUInt16BE(o) === 4), seg = b.readUInt16BE(sub + 6);
  const glyph = (c) => {
    for (let i = 0; i < seg; i += 2) {
      if (c > b.readUInt16BE(sub + 14 + i)) continue;
      const s = b.readUInt16BE(sub + 16 + seg + i), d = b.readUInt16BE(sub + 16 + 2 * seg + i), r = sub + 16 + 3 * seg + i, ro = b.readUInt16BE(r);
      if (c < s) return 0;
      const g = ro ? b.readUInt16BE(r + ro + 2 * (c - s)) : c; return g ? (g + d) & 65535 : 0;
    }
    return 0;
  };
  return Object.fromEntries([...ZEICHEN].flatMap((z) => { const g = glyph(z.codePointAt(0)); return g ? [[z, b.readUInt16BE(T.hmtx + 4 * Math.min(g, nH - 1)) / em]] : []; }));
};
/** Name, Urheber und Lizenz, wie sie in der Schrift stehen */
export const angaben = (b = readFileSync(DATEI)) => {
  const o = tabellen(b).name, s = o + b.readUInt16BE(o + 4), aus = {};
  for (let i = 0; i < b.readUInt16BE(o + 2); i++) { const r = o + 6 + i * 12; if (b.readUInt16BE(r) === 3) aus[b.readUInt16BE(r + 6)] = Buffer.from(b.subarray(s + b.readUInt16BE(r + 10), s + b.readUInt16BE(r + 10) + b.readUInt16BE(r + 8))).swap16().toString("utf16le"); }
  return aus;
};
if (process.argv[1] === fileURLToPath(import.meta.url)) { writeFileSync(new URL("../src/lib/schriftmasse.json", import.meta.url), JSON.stringify(masse()) + "\n"); const a = angaben(); console.log(a[0], "|", a[4], "|", a[5], "|", a[13], "|", a[14]); }
