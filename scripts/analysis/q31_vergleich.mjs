// Q-31: Wortzuordnung vor und nach der Korrektur an allen vorhandenen Clips. Kein Render.
// usage: node scripts/analysis/q31_vergleich.mjs [--schreiben]      (--schreiben: docs/data/phase18a_q31.json)
// Vorher = src/lib/timing.ts aus Commit 684fb88, nachher = Datei auf der Platte. Clip-Code aus HEAD, ohne lokale Änderungen.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT, ausGit, json, laden } from "../ts_bundle.mjs";

const ALT = ausGit("684fb88", "src/lib/timing.ts"), NEU = readFileSync(path.join(ROOT, "src/lib/timing.ts"), "utf8");
const [alt, neu] = await Promise.all([ALT, NEU].map((t) => laden('export { makeTiming } from "./src/lib/timing.ts";', { ersatz: { "src/lib/timing.ts": t } })));
const room = ausGit("HEAD", "src/lib/room.ts").replace("export const camOf =", "const camOf0 =")
  + "\nexport const camOf: typeof camOf0 = (C, P) => { ((globalThis as any).KAMERAS ??= []).push(C); return camOf0(C, P); };";
const versuch = (f) => { try { return f(); } catch { return "kein Treffer"; } };
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** alle Kameratabellen, die der Clip beim Laden an camOf gibt */
const kameras = async (name, timing) => {
  globalThis.KAMERAS = [];
  await laden(`export * from "./src/videos/${name}/sets.ts";`, { ref: "HEAD", ersatz: { "src/lib/timing.ts": timing, "src/lib/room.ts": room } });
  return Object.assign({}, ...globalThis.KAMERAS);
};
/** Tonmarken: alte Suche von mix_audio.py nachgestellt, neue aus scripts/shot_timing.py */
const tonmarken = (n) => JSON.parse(execFileSync("python3", ["-c", `
import json, sys
sys.path.insert(0, "scripts"); import shot_timing as T
p = "projects/${n}/"; L, W = json.load(open(p + "voice/lines.json")), json.load(open(p + "voice/words.json"))
G = [s["lines"] for s in json.load(open(p + "shots.json"))["shots"]]; F = T.windows(L, G); out = []
for c in json.load(open(p + "cues.json"))["cues"]:
    if "word" not in c: continue
    g = G[c["shot"] - 1]; a, b = L[g[0]]["start"] - .05, L[g[-1]]["end"] + .05
    v = next((x["s"] for x in W if a <= x["s"] <= b and x["w"].strip("„“\\",.:;?!()").lower().startswith(c["word"].lower())), None)
    n = T.hits(W, F[c["shot"] - 1], c["word"])[0]; out.append([c["shot"], c["word"], v, n[0]["s"] if n else None])
print(json.dumps(out))`], { cwd: ROOT, encoding: "utf8" }));

const erg = {}, summe = { clips: 0, einstellungen: 0, woerter: 0, mehrfach_vorher: 0, fremdwoerter_vorher: 0, mehrfach_nachher: 0, fremdwoerter_nachher: 0,
  nicht_zugeordnet_vorher: 0, nicht_zugeordnet_nachher: 0, beats: 0, beats_geaendert: 0, phrasen_geaendert: 0, kamera_einstellungen: 0, kamera_geaendert: 0, tonmarken: 0, tonmarken_geaendert: 0, einsaetze_verloren: 0 };
const eigen = [];
for (const name of readdirSync(path.join(ROOT, "projects")).sort()) {
  const v = `projects/${name}/voice`; if (!existsSync(path.join(ROOT, v, "words.json"))) continue;
  const lines = json(`${v}/lines.json`), words = json(`${v}/words.json`), sj = `projects/${name}/shots.json`;
  const plan = existsSync(path.join(ROOT, sj)) ? json(sj).shots : [], g = plan[0]?.lines ? plan.map((s) => s.lines) : undefined;
  const [V, N] = [alt, neu].map((m) => m.makeTiming(lines, words, g)), ids = N.SHOTS.map((s) => s.id);
  const nutzt = existsSync(path.join(ROOT, `src/videos/${name}/shots.ts`)) && ausGit("HEAD", `src/videos/${name}/shots.ts`).includes("makeTiming");
  // unabhängiger Maßstab: words.json entsteht Zeile für Zeile aus dem Skripttext, die Wortzahl je Zeile sagt also, wem ein Wort gehört
  const zeile = lines.flatMap((l, i) => l.text.split(/\s+/).filter(Boolean).map(() => i)), gruppe = (i) => (g ?? lines.map((_, k) => [k])).findIndex((x) => x.includes(i)) + 1;
  const zaehl = (T) => {
    const r = { mehrfach: 0, fremd: 0, ohne: 0 };
    words.forEach((w, i) => { const da = ids.filter((id) => T.wordStarts2(id).includes(i)); if (da.length > 1) r.mehrfach++; if (!da.length) r.ohne++; r.fremd += da.filter((id) => id !== gruppe(zeile[i])).length; });
    return r;
  };
  // wordStarts liefert Bilder; für die Zählung je Wort wird jedes Wort einzeln gefragt
  for (const [T, m] of [[V, alt], [N, neu]]) { const je = words.map((w) => { const t = m.makeTiming(lines, [w], g); return ids.filter((id) => t.wordStarts(id).length); }); T.wordStarts2 = (id) => je.flatMap((d, i) => (d.includes(id) ? [i] : [])); }
  const v0 = zaehl(V), n0 = zaehl(N), r = { einstellungen: ids.length, woerter: words.length, nutzt_timing_ts: nutzt, wortzahl_passt_zum_text: zeile.length === words.length, vorher: v0, nachher: n0 };
  if (!gleich(V.SHOTS, N.SHOTS) || V.TOTAL !== N.TOTAL) throw new Error(`${name}: Einstellungsgrenzen haben sich geändert`);
  r.phrasen_geaendert = ids.filter((id) => !gleich(V.phrases(id), N.phrases(id))).map((id) => ({ einstellung: id, vorher: V.phrases(id), nachher: N.phrases(id) }));
  const beats = [];
  if (nutzt) for (const f of execFileSync("git", ["ls-tree", "--name-only", "HEAD", `src/videos/${name}/`], { cwd: ROOT, encoding: "utf8" }).trim().split("\n").filter((x) => /\.tsx?$/.test(x)))
    for (const m of ausGit("HEAD", f).matchAll(/\bbeat\(\s*(\d+)\s*,\s*"([^"]+)"(?:\s*,\s*(\d+))?\s*\)/g)) beats.push([+m[1], m[2], +(m[3] ?? 0)]);
  if (nutzt) plan.forEach((s, i) => { for (const w of [...(s.cam ?? []).map((c) => c.split("|")[0].split("@")[1]), ...(s.punch ?? []), ...(s.kick ?? []), ...Object.values(s.fx ?? {}), ...(s.cast ?? []).flatMap((c) => (c.on ?? []).map((o) => o.word))].filter(Boolean)) beats.push([i + 1, w, 0]); });
  const b = beats.map(([id, w, n]) => ({ id, w, n, v: versuch(() => V.beat(id, w, n)), x: versuch(() => N.beat(id, w, n)) }));
  r.beats = b.length; r.beats_geaendert = b.filter((x) => x.v !== x.x);
  if (nutzt) { const [kv, kn] = [await kameras(name, ALT), await kameras(name, NEU)]; r.kamera_einstellungen = Object.keys(kn).length; r.kamera_geaendert = Object.keys(kn).filter((id) => !gleich(kv[id], kn[id])).map((id) => ({ einstellung: +id, vorher: kv[id].keys.map((k) => k.f), nachher: kn[id].keys.map((k) => k.f) })); }
  if (g && existsSync(path.join(ROOT, `projects/${name}/cues.json`))) { const t = tonmarken(name); r.tonmarken = t.length; r.tonmarken_geaendert = t.filter((x) => x[2] !== x[3]).map(([einstellung, wort, vorher, nachher]) => ({ einstellung, wort, vorher, nachher })); }
  erg[name] = r; if (!nutzt) eigen.push(name);
  summe.clips++; summe.einstellungen += ids.length; summe.woerter += words.length;
  for (const [k, z] of [["vorher", v0], ["nachher", n0]]) { summe[`mehrfach_${k}`] += z.mehrfach; summe[`fremdwoerter_${k}`] += z.fremd; summe[`nicht_zugeordnet_${k}`] += z.ohne; }
  summe.beats += b.length; summe.beats_geaendert += r.beats_geaendert.length; summe.phrasen_geaendert += r.phrasen_geaendert.length; summe.kamera_einstellungen += r.kamera_einstellungen ?? 0;
  summe.kamera_geaendert += r.kamera_geaendert?.length ?? 0; summe.tonmarken += r.tonmarken ?? 0; summe.tonmarken_geaendert += r.tonmarken_geaendert?.length ?? 0;
  summe.einsaetze_verloren += b.filter((x) => x.v !== "kein Treffer" && x.x === "kein Treffer").length + (r.tonmarken_geaendert ?? []).filter((x) => x.nachher === null).length;
}
const aus = { _hinweis: "Erzeugt von scripts/analysis/q31_vergleich.mjs. Bilder bei 30 B/s, Tonmarken in Sekunden.", summe, clips_mit_eigener_zeitrechnung: eigen, clips: erg };
console.log(JSON.stringify(summe, null, 1));
for (const [n, r] of Object.entries(erg)) console.log(n, JSON.stringify({ v: r.vorher, n: r.nachher, ph: r.phrasen_geaendert, be: r.beats_geaendert, k: r.kamera_geaendert, kn: r.kamera_einstellungen, t: r.tonmarken_geaendert, text: r.wortzahl_passt_zum_text }));
if (process.argv.includes("--schreiben")) writeFileSync(path.join(ROOT, "docs/data/phase18a_q31.json"), JSON.stringify(aus, null, 1) + "\n");
