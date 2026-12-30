// Kontakt-, Lampen- und Eckenschatten (docs/LICHT.md 8). Der Shader läuft in echtem Chrome an einer Probeszene aus Kisten; heraus kommen nur Zahlen, kein Bild.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { build } from "esbuild";
import { laden } from "../scripts/ts_bundle.mjs";
import { buehneVon } from "../scripts/bewegungsbogen.mjs";
import { attrappe } from "./gl_attrappe.mjs";
const M = await laden(`export * from "./src/lib/kontakt.ts"; export { PROFILE, loese } from "./src/lib/look.ts";`), W = M.PROFILE.wal.stimmungen, N = await laden(`export { fassung } from "./mikrotest/figur/paar.ts"; export { eigenesLicht } from "./src/videos/pigeon/cardshade.ts"; export * as THREE from "three";`), hell = (h) => [1, 3, 5].reduce((s, i) => s + parseInt(h.slice(i, i + 2), 16), 0);
const fuesse = (dy = 0) => [[-0.12, 0, 0], [0.12, 0, 0]].map((bei) => ({ bei, hoch: dy })), male = (o = {}) => { const out = { places: [], fx: [] }; M.figurSchatten(out, o.fuesse ?? fuesse(), 1, o.L ?? W.day.licht, o.k ?? 1, o.lampen ?? []); return out.fx; }, art = (l, a) => l.filter((x) => x.key.startsWith(`blob|${a}|`));

test("Schattenfarbe kommt aus dem Licht: Stimmungen unterscheiden sich, violett statt grau, stärker ist dunkler", () => {
  const f = Object.values(W).map((z) => M.farbe(z.licht, 1)); assert.equal(new Set(f).size, 4);
  for (const z of [W.day, W.warm, W.night]) { const [r, , b] = M.rest(z.licht); assert.ok(b > r, "Blau bleibt am meisten übrig"); }
  assert.ok(hell(M.farbe(W.day.licht, 1)) < hell(M.farbe(W.day.licht, 0.5))); assert.equal(M.farbe(W.day.licht, 0), null);
});
test("Figur: ein Kern je Fuß am Fuß, ein Hof dazwischen, alles knapp über dem Boden", () => {
  const l = male(); assert.equal(art(l, "kern").length, 2); assert.equal(art(l, "hof").length, 1); assert.deepEqual(art(l, "kern").map((x) => x.x), [-0.12, 0.12]); assert.ok(Math.abs(art(l, "hof")[0].x) < 1e-9); for (const x of l) assert.ok(x.y > 0 && x.y < 0.01);
  assert.equal(male({ k: 0 }).length, 0);
});
test("Gehobener Fuß verliert den Kern, in der Luft wird der Hof blasser und breiter", () => {
  const f = fuesse(); f[0].hoch = 0.12; assert.equal(art(male({ fuesse: f }), "kern").length, 1);
  const a = art(male(), "hof")[0], b = art(male({ fuesse: fuesse(0.4) }), "hof")[0]; assert.ok(b.w > a.w && hell(b.key.slice(-7)) > hell(a.key.slice(-7)));
});
test("Lampenschatten zeigt von der stärksten Lampe weg, ist unter ihr weg und bei hellem Tag schwach", () => {
  const lampe = (bei, kraft = 3) => ({ bei, kraft, reichweite: 6 }), dunkel = M.PROFILE.lampen.stimmungen.night.licht, s = (o) => art(male({ L: dunkel, ...o }), "lampe")[0];
  assert.ok(s({ lampen: [lampe([-2, 2.4, 0])] }).x > 0.2); assert.ok(s({ lampen: [lampe([2, 2.4, 0])] }).x < -0.2); assert.ok(s({ lampen: [lampe([0, 2.4, -2])] }).z > 0.2); assert.ok(s({ lampen: [lampe([-2, 2.4, 0], 1), lampe([1.5, 2.4, 0], 4)] }).x < 0);
  assert.equal(s({ lampen: [lampe([0, 2.4, 0])] }), undefined); assert.equal(s({ lampen: [lampe([-20, 2.4, 0])] }), undefined); assert.equal(s({}), undefined);
  const tag = art(male({ lampen: [lampe([-2, 2.4, 0], 1)] }), "lampe")[0]; assert.ok(!tag || hell(tag.key.slice(-7)) > hell(s({ lampen: [lampe([-2, 2.4, 0], 1)] }).key.slice(-7)));
  assert.ok(M.laenge(1, 2.4, 1.7) < M.laenge(2, 2.4, 1.7) || M.laenge(2, 2.4, 1.7) === 1.7); assert.equal(M.laenge(3, 1, 1.7), 1.7);
});
test("Regler „kontakt“ im Plan: wirkt, hat Grenzen, ändert das Profil nicht", () => {
  assert.equal(M.loese({ look: "wal", light: "day", kontakt: 0.5 }).z.kontakt, 0.5); assert.equal(M.loese({ look: "wal", light: "day" }).z.kontakt, 1); assert.equal(W.day.kontakt, 1);
});
test("Echte Bühne mit Licht: Kerne liegen unter den Füßen, und jedes Bild ist unabhängig vom Bild davor gleich", async () => {
  const B = [0, 60, 119, 126, 200], { THREE } = N, bau = () => {
    const A = attrappe(), r = new THREE.WebGLRenderer({ context: A.gl, canvas: A.canvas }), { SETS, LOOK } = N.fassung(true), w = SETS[1].make({}), s = new THREE.Scene(), c = new THREE.PerspectiveCamera(40, 9 / 8); assert.ok(LOOK, "Plan ohne Look");
    w.beleuchten(N.eigenesLicht(r), LOOK); s.add(w.root); let st; const alt = w.stage.bind(w); w.stage = (...a) => (st = alt(...a)); return (f) => { w.update(1, f, c, s); return { fx: st.fx.filter((x) => x.key.startsWith("blob|")).map(({ draw, ...x }) => x), lampen: w.lampen() }; };
  };
  const X = bau(), Y = bau(), a = B.map(X), b = [...B].reverse().map(Y).reverse(), K = await buehneVon("mikrotest/figur/nachher.ts"); assert.deepEqual(a, b);
  a.forEach(({ fx }, i) => { const F = K.stand(B[i]).figuren[0].K.fuesse, k = art(fx, "kern"); assert.equal(art(fx, "hof").length, 1); assert.ok(!fx.some((x) => x.key.includes("contact")), "alter Fleck doppelt"); assert.equal(art(fx, "ding").length, [0, 200].includes(B[i]) ? 1 : 0, `Tasse Bild ${B[i]}`); assert.ok(k.length >= 1 && k.length <= 2); for (const q of k) assert.ok(F.some((p) => Math.hypot(p.bei[0] - q.x, p.bei[2] - q.z) < 0.12), `Bild ${B[i]}`); });
});

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
test("Shader in Chrome: Ecke dunkel, freie Fläche und Himmel unverändert, kein Rand um eine Figurenkarte, zweimal gleich", { skip: existsSync(CHROME) ? false : "Chrome fehlt", timeout: 60000 }, async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "ecken-")); try {
    const js = await build({ stdin: { resolveDir: process.cwd(), loader: "ts", contents: `
      import * as THREE from "three"; import { InkPass, NOINK } from "./src/videos/pigeon/ink"; import { EckenPass } from "./src/lib/ecken";
      const aus = document.createElement("pre"); aus.id = "aus"; document.body.append(aus);
      try {
        const W = 270, H = 480, r = new THREE.WebGLRenderer(), fehler: string[] = []; r.debug.onShaderError = (g, p, v, f) => { fehler.push(g.getShaderInfoLog(f) || g.getProgramInfoLog(p) || "?"); };
        const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(40, W / H, 0.2, 1500); c.position.set(0, 1.6, 5); c.lookAt(0, 0.9, 0); c.updateMatrixWorld();
        const weiss = new THREE.MeshBasicMaterial({ color: "#ffffff" }), M = (g: THREE.BufferGeometry, x: number, y: number, z: number, m: THREE.Material = weiss) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); s.add(o); return o; };
        M(new THREE.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), 0, 0, 0); M(new THREE.PlaneGeometry(20, 2.2), 0, 1.1, -1.5); M(new THREE.BoxGeometry(0.5, 0.5, 0.5), -0.5, 0.25, 0.3);
        M(new THREE.BoxGeometry(1.2, 0.04, 0.15), 0.4, 1.75, -1.42); M(new THREE.BoxGeometry(0.05, 0.7, 0.05), 0.1, 0.35, 1.2); const karte = M(new THREE.PlaneGeometry(0.5, 1.6), 0.55, 0.8, 0.6); karte.layers.set(NOINK); c.layers.enable(NOINK);
        const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }), ink = new InkPass(s, c), ecken = new EckenPass(ink, c); ink.set({ strength: 0 }); // ohne Tusche, sonst mischen sich zwei Wirkungen
        for (const p of [ink, ecken]) { p.setSize(W, H); p.setDepthTexture(rt.depthTexture!); }
        const lauf = (k: number) => { ecken.setze(k, [0.2, 0.2, 0.3]); r.setRenderTarget(rt); r.setClearColor(0xffffff, 1); r.clear(); r.render(s, c); ink.render(r, rt); if (ecken.enabled) ecken.render(r, rt); const b = new Uint16Array(W * H * 4); r.readRenderTargetPixels(rt, 0, 0, W, H, b); return b; };
        const wo = (x: number, y: number, z: number) => { const v = new THREE.Vector3(x, y, z).project(c); return [Math.round((v.x + 1) / 2 * W), Math.round((v.y + 1) / 2 * H)]; };
        const ohne = lauf(0), an = lauf(0.7), noch = lauf(0.7), F = THREE.DataUtils.fromHalfFloat, p = (b: Uint16Array, [x, y]: number[]) => [0, 1, 2].map((i) => +F(b[(y * W + x) * 4 + i]).toFixed(3));
        const orte = { wandecke: wo(0.1, 0.02, -1.48), kiste: wo(-0.5, 0.0, 0.58), boden: wo(0, 0, 1.6), bein: wo(0.1, 0.0, 1.245), wand: wo(-0.7, 1.7, -1.5), himmel: [W >> 1, H - 4], figur: wo(0.55, 1.0, 0.6), nebenFigurWand: wo(0.24, 1.3, 0.6) };
        aus.textContent = JSON.stringify({ fehler, gl: r.getContext().getError(), muster: (() => { const [x0, y0] = wo(0.1, 1.55, -1.5), [x1, y1] = wo(0.7, 1.69, -1.5); let m = 0, n = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const g = (d: number, e: number) => p(an, [x + d, y + e])[0]; m += Math.abs(2 * g(0, 0) - g(-1, 0) - g(1, 0)) + Math.abs(2 * g(0, 0) - g(0, -1) - g(0, 1)); n++; } return m / n; })(), gleich: an.every((v, i) => v === noch[i]), werte: Object.fromEntries(Object.entries(orte).map(([k, o]) => [k, [p(ohne, o), p(an, o)]])) });
      } catch (e) { aus.textContent = JSON.stringify({ abbruch: String((e as Error).stack) }); }` }, bundle: true, write: false, format: "iife", logLevel: "silent" });
    writeFileSync(path.join(dir, "p.html"), `<!doctype html><meta charset="utf-8"><body><script>${js.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script>`);
    const dom = execFileSync(CHROME, ["--headless=new", "--use-angle=metal", "--no-first-run", `--user-data-dir=${path.join(dir, "profil")}`, "--virtual-time-budget=4000", "--dump-dom", `file://${path.join(dir, "p.html")}`], { encoding: "utf8", maxBuffer: 5e7, stdio: ["ignore", "pipe", "ignore"], timeout: 40000 });
    const e = JSON.parse(dom.match(/<pre id="aus">([^]*?)<\/pre>/)[1].replaceAll("&gt;", ">").replaceAll("&lt;", "<").replaceAll("&amp;", "&")); if (process.env.ZEIGEN) console.log(JSON.stringify(e, null, 1));
    assert.equal(e.abbruch, undefined); assert.deepEqual(e.fehler, []); assert.equal(e.gl, 0); assert.ok(e.gleich, "zweimal dasselbe Bild");
    const v = (n) => e.werte[n][1][0] / e.werte[n][0][0]; assert.ok(e.muster < 0.006, `Webmuster ${e.muster}`); for (const n of ["wandecke", "kiste", "bein"]) assert.ok(v(n) < 0.87 && v(n) > 0.25, `${n} ${v(n)}`); for (const n of ["boden", "wand", "himmel", "figur", "nebenFigurWand"]) assert.ok(v(n) > 0.985, `${n} ${v(n)}`);
  } finally { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
});
