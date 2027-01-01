// Was spielende Figuren und ihre Dinge auf Bild f tun, ohne Zeichnen. Feste Reihenfolge, damit kein Kreis entstehen kann:
//   1. Zeit: wer geht wohin, wer besitzt was   2. Körper: Plan, Gang, Last   3. Dinge: folgen dem Körper des Trägers
//   4. Hände und Zeigen: folgen den Dingen     5. Blick
// 1 bis 3 kennen die laufende Kamera nicht. Erst 4 und 5 rechnen Raumpunkte durch sie auf die Figurkarte. Alles hängt nur von f ab.
import * as THREE from "three";
import { SU } from "../videos/pigeon/cast";
import { ARMLAENGE, BEINLAENGE, HUEFTE, gelenke, knoechel, type Fuss, type Hand, type Haltung, type Statur } from "../lib/figur";
import { auslauf } from "../lib/schauspiel";
import { gangStand, nachgeben, planeGang, type Gang } from "../lib/gang";
import { aufKarte, feldMischen, spielHaltung, vorKarte, type Karte, type Zusatz, type Ziel } from "../lib/spiel";
import type { V3 } from "../lib/room";
import { REQUISITEN, STATION_DAUER, besitzer, dingLage, requisitPunkt, type DingLage, type RequisitPlan } from "./requisiten";
import { CAST, einsatz, spielstand, type CastPlan, type PlaceDef, type Richtung, type ShotPlan, type Timing } from "./place";

export type Buehne = { def: Pick<PlaceDef, "marks"> & Partial<PlaceDef>; T: Timing; plans?: ShotPlan[]; people?: Record<string, object> };
const k01 = (x: number) => Math.max(0, Math.min(1, x)), misch = (a: number, b: number, u: number) => a + (b - a) * u, grenze = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export type Achse = { r: V3; n: V3 };
/** Bühnenrichtungen einer Einstellung, aus dem geplanten ersten Kamerabild: r = rechts im Bild, n = zur Kamera, beide waagrecht.
 *  Sie bleiben stehen, wenn die Kamera fährt. Deshalb rutscht kein Fuß und kein getragenes Ding mit der Kamera mit */
export const achse = (w: Buehne, id: number): Achse => {
  const p = w.plans?.[id - 1], v = p?.kamera?.[0]?.von as { pos?: unknown; look?: unknown } | string | undefined, b = typeof v === "string" ? w.def.angles?.[v] : v, m = w.def.marks[p?.cast?.[0]?.at ?? ""];
  const pos = b?.pos as V3 | undefined, look = (Array.isArray(b?.look) ? b.look : m && [m.x, 0, m.z]) as V3 | undefined;
  if (!Array.isArray(pos) || !look) return { r: [1, 0, 0], n: [0, 0, 1] };
  const x = look[0] - pos[0], z = look[2] - pos[2], l = Math.hypot(x, z); return l < 1e-6 ? { r: [1, 0, 0], n: [0, 0, 1] } : { r: [-z / l, 0, x / l], n: [-x / l, 0, -z / l] };
};
const RAD = Math.PI / 180, rund180 = (x: number) => (((x % 360) + 540) % 360) - 180, glatt = (x: number) => { const u = k01(x); return u * u * (3 - 2 * u); };
/** Winkel im Raum, zu dem `z` von `von` aus liegt. 0 = +z, 90 = +x */
const winkelZu = (w: Buehne, id: number, von: { x: number; z: number }, z: Richtung): number => {
  if (typeof z === "number") return z;
  let p: readonly number[] | undefined = Array.isArray(z) ? z : undefined;
  if (typeof z === "string" && z.startsWith("ort.")) p = w.def.punkte?.[z.slice(4)]; else if (typeof z === "string") { const m = w.def.marks[z] ?? w.def.marks[w.plans?.[id - 1]?.cast?.find((c) => c.who === z.split(".")[0])?.at ?? ""]; p = m ? [m.x, 0, m.z] : requisitPunkt(w.plans?.[id - 1]?.requisiten, z); }
  return Math.atan2(p![0] - von.x, p![2] - von.z) / RAD;
};
export type Ausrichtung = { /** Körper, und je Fuß eigener Winkel und Höhe beim Umtreten */ koerper: number; fuesse: { grad: number; hoch: number }[] };
/** Wohin eine Figur mit `richtung` auf Bild f zeigt. Beim Umdrehen treten die Füße abwechselnd um, höchstens 60 Grad je Schritt */
export const ausrichtung = (w: Buehne, id: number, f: number, c: CastPlan): Ausrichtung | null => {
  if (c.richtung === undefined) return null;
  const on = (c.on ?? []).filter((x) => x.richtung !== undefined || x.walk).map((x) => ({ x, at: einsatz(w.T, id, x.word, x.nth) + (x.plus ?? 0) })).sort((a, b) => a.at - b.at);
  let ort = w.def.marks[c.at], g = winkelZu(w, id, ort, c.richtung), aus: Ausrichtung = { koerper: g, fuesse: [0, 1].map(() => ({ grad: g, hoch: 0 })) };
  for (const { x, at } of on) {
    if (x.walk) ort = w.def.marks[x.walk]; if (x.richtung === undefined) continue;
    const d = rund180(winkelZu(w, id, ort, x.richtung) - g), n = Math.max(1, Math.ceil(Math.abs(d) / 60)), D = x.dauer ?? Math.max(10, n * 11); if (f < at || Math.abs(d) < 0.5) { if (f < at) break; continue; }
    const u = (f - at) / D, erst = d > 0 ? 1 : 0, stufe = (i: number) => { const q = k01(u) * 2 * n - (i === erst ? 0 : 1), j = Math.floor(q / 2), t = k01(q - j * 2); return u >= 1 ? { grad: g + d, hoch: 0 } : { grad: g + (d / n) * (j + glatt(t)) * (q < 0 ? 0 : 1), hoch: q < 0 ? 0 : Math.sin(Math.PI * t) ** 2 * Math.min(22, 8 + Math.abs(d / n) * 0.3) }; };
    aus = { koerper: g + d * glatt(u), fuesse: [stufe(0), stufe(1)] }; g += d;
  }
  return aus;
};
const achseAus = (grad: number): Achse => ({ r: [Math.cos(grad * RAD), 0, -Math.sin(grad * RAD)], n: [Math.sin(grad * RAD), 0, Math.cos(grad * RAD)] });
/** Achsen des Körpers: mit `richtung` seine eigenen, sonst die der Einstellung */
export const koerperAchse = (w: Buehne, id: number, f: number, c: CastPlan): Achse => { const a = ausrichtung(w, id, f, c); return a ? achseAus(a.koerper) : achse(w, id); };
const zeitVon = (w: Buehne, id: number) => (wort: string) => einsatz(w.T, id, wort);
export const groesseVon = (w: Buehne, c: CastPlan) => (c.scale ?? 1) * (w.def.marks[c.at].scale ?? 1);

/** Last auf einer Figur: 0 frei, 1 trägt alles. Mit Nachgeben beim Übernehmen und Hochfedern beim Loslassen. Beim Abstellen trägt sie, bis das Ding steht */
export const lastAuf = (liste: RequisitPlan[] | undefined, wer: string, f: number, zeit: (w: string) => number): number => (liste ?? []).reduce((sum, r) => {
  if (!r.schwer) return sum;
  let l = r.traegt === wer ? 1 : 0, vor: string | undefined = r.traegt;
  for (const { s, at } of (r.weg ?? []).map((s) => ({ s, at: zeit(s.ab) })).sort((a, b) => a.at - b.at)) {
    const ab = s.traegt === undefined ? at + (s.dauer ?? STATION_DAUER) - 2 : at;
    if (s.traegt === wer && vor !== wer) l += nachgeben(f - ab); else if (vor === wer && s.traegt !== wer) l -= nachgeben(f - ab);
    vor = s.traegt;
  }
  return sum + r.schwer * l;
}, 0);
const schwerBei = (liste: RequisitPlan[] | undefined, wer: string, f: number, zeit: (w: string) => number) => k01((liste ?? []).reduce((s, r) => s + (besitzer(r, f, zeit) === wer ? r.schwer ?? 0 : 0), 0));

/** Sitzplatz: Die Füße stehen fest vor dem Stuhl. Beim Aufstehen wandert der Körper über sie, beim Setzen zurück.
 *  `fest` = Punkt über den Füßen (dort steht die Figur), `sitz` = Stelle auf dem Stuhl, `hoch` = Sitzhöhe in Metern */
export const sitzplatz = (w: Buehne, id: number, c: CastPlan) => {
  const m = w.def.marks[c.at]; if (m.sitz === undefined) return null;
  const A = koerperAchse(w, id, -1e9, c), k = groesseVon(w, c), g = ((c.haltung?.dreh ?? 0) * Math.PI) / 180, l = VORFUSS * BEINLAENGE * SU * k, d: V3 = [(A.r[0] * Math.sin(g) + A.n[0] * Math.cos(g)) * l, 0, (A.r[2] * Math.sin(g) + A.n[2] * Math.cos(g)) * l], sitz: V3 = [m.x, m.y ?? 0, m.z];
  return { sitz, fest: [sitz[0] + d[0], sitz[1], sitz[2] + d[2]] as V3, hoch: m.sitz };
};
/** Füße stehen 0,44 Beinlängen vor der Hüfte; so liegt das Knie leicht unter ihr */
const VORFUSS = 0.44;

type Weg = { gang: Gang; von: V3; nach: V3; ab: number };
/** Alle Gänge einer Figur, in zeitlicher Folge. Schrittlänge und Takt aus Beinlänge, Strecke, Last und gewünschter Dauer */
export const gaenge = (w: Buehne, id: number, c: CastPlan): Weg[] => {
  const zeit = zeitVon(w, id), ort = (m: string): V3 => { const p = w.def.marks[m], S = m === c.at ? sitzplatz(w, id, c) : null; return S ? S.fest : [p.x, p.y ?? 0, p.z]; }; let von = c.at;
  return (c.on ?? []).filter((x) => x.walk).map((x) => ({ x, at: einsatz(w.T, id, x.word, x.nth) + (x.plus ?? 0) })).sort((a, b) => a.at - b.at).flatMap(({ x, at }, i) => {
    const A = koerperAchse(w, id, at, c), a = ort(von), b = ort(x.walk!), strecke = Math.hypot(b[0] - a[0], b[2] - a[2]); von = x.walk!; if (strecke < 0.02) return [];
    const rechts = (b[0] - a[0]) * A.r[0] + (b[2] - a[2]) * A.r[2] > 0;
    return [{ von: a, nach: b, ab: at, gang: planeGang({ strecke, bein: BEINLAENGE * SU * groesseVon(w, c), schwer: schwerBei(w.plans?.[id - 1]?.requisiten, c.who, at, zeit), ab: at, dauer: x.dur, erst: rechts ? 1 : 0, seed: 3 + i * 7 + c.who.length }) }];
  });
};
const linie = (a: V3, b: V3, u: number): V3 => [misch(a[0], b[0], u), misch(a[1], b[1], u), misch(a[2], b[2], u)];
/** Standort des Körpers */
export const standort = (w: Buehne, id: number, f: number, c: CastPlan): { pos: V3; geht: boolean } => {
  const m = w.def.marks[c.at], S = sitzplatz(w, id, c); let pos: V3 = S ? linie(S.fest, S.sitz, k01(spielHaltung(spielstand(w, id, f, c)).sitz)) : [m.x, m.y ?? 0, m.z], geht = false;
  for (const g of gaenge(w, id, c)) if (f >= g.ab) { const s = gangStand(g.gang, f).s; pos = linie(g.von, g.nach, s / g.gang.strecke); geht = f < g.gang.ende; }
  return { pos, geht };
};

export type Koerper = { /** Achsen, in denen die Haltung gilt */ A: Achse; wer: string; c: CastPlan; pos: V3; k: number; /** ohne Ziele im Raum: Hände und Blick noch nicht gesetzt */ roh: Haltung; /** `fuesse` = Füße auf der Karte dieser Kamera, sonst ohne Kamera gerechnet */ zusatz: (fuesse?: Fuss[], /** nur mit `raumfest`: um so viel Grad steht diese Kamera anders als die erste */ gier?: number) => Zusatz; /** Aufstandspunkte am Boden (Knöchel) und Höhe darüber */ fuesse: { bei: V3; hoch: number; ferse: number; zeh: number; steht: boolean; /** nur mit `richtung`: wohin die Spitze im Raum zeigt, Grad */ grad?: number }[]; last: number; geht: number };
const imKoerper = (A: Achse, pos: V3, k: number, [x, y]: readonly number[], vor = 0): V3 => { const q = (x - 300) * SU * k; return [pos[0] + A.r[0] * q + A.n[0] * vor, pos[1] + (975 - y) * SU * k, pos[2] + A.r[2] * q + A.n[2] * vor]; };

/** Schritte 1 und 2: Körper aus Plan, Gang und Last */
export const koerperVon = (w: Buehne, id: number, f: number, c: CastPlan, boden: (x: number, z: number) => number = () => 0): Koerper => {
  const W = ausrichtung(w, id, f, c), A = W ? achseAus(W.koerper) : achse(w, id), k = groesseVon(w, c), zeit = zeitVon(w, id), liste = w.plans?.[id - 1]?.requisiten, last = lastAuf(liste, c.who, f, zeit);
  const plan = (b: number) => spielHaltung(spielstand(w, id, b, c)), ruhe = (b: number, pos: V3) => plan(b).fuesse.map((x, i) => ({ bei: imKoerper(W ? achseAus(W.fuesse[i].grad) : A, pos, k, [x.x, 975], (x.schritt ?? 0) * SU * k), ...(W && { grad: W.fuesse[i].grad + 32 * x.zeh }), hoch: ((x.hoch ?? 0) + (W?.fuesse[i].hoch ?? 0)) * SU * k, ferse: x.ferse ?? 0, zeh: x.zeh, steht: !(x.hoch ?? 0) }));
  const alle = gaenge(w, id, c), lauf = alle.filter((g) => f >= g.ab).pop(), m = w.def.marks[c.at];
  const S = sitzplatz(w, id, c), sitzt = S ? k01(plan(f).sitz) : 0, { statur, stil } = ((w.people?.[c.who] ?? CAST[c.who]) as { statur?: Statur; stil?: string } | undefined) ?? {}, neu = !!stil;
  let pos: V3 = S ? linie(S.fest, S.sitz, sitzt) : [m.x, m.y ?? 0, m.z], fuesse = ruhe(f, S ? S.fest : pos), G: ReturnType<typeof gangStand> | null = null, seit = 0, zurKamera = 0;
  if (lauf) {
    const { gang, von, nach } = lauf; G = gangStand(gang, f); pos = linie(von, nach, G.s / gang.strecke);
    const d: V3 = [(nach[0] - von[0]) / gang.strecke, 0, (nach[2] - von[2]) / gang.strecke]; seit = d[0] * A.r[0] + d[2] * A.r[2]; zurKamera = d[0] * A.n[0] + d[2] * A.n[2];
    if (f >= gang.ende) fuesse = ruhe(f, nach);
    else {
      const a = ruhe(lauf.ab, von), b = ruhe(gang.ende, nach), quer: V3 = [-d[2], 0, d[0]], links = (quer[0] * A.r[0] + quer[2] * A.r[2]) || -(quer[0] * A.n[0] + quer[2] * A.n[2]) * Math.sign(seit || 1), zeh = grenze(seit * 1.25, -1, 1);
      fuesse = G.fuesse.map((x, i) => {
        // Versatz gegen die Linie: am Start und Ziel die geplante Standstellung, dazwischen eine schmale Spur
        const spur = 0.045 * k * (i ? 1 : -1) * (links >= 0 ? 1 : -1), start = a[i].bei.map((y, j) => y - von[j]) as V3, ziel = b[i].bei.map((y, j) => y - nach[j]) as V3, mitte: V3 = [quer[0] * spur, 0, quer[2] * spur];
        const o = x.rest < 0.5 ? linie(start, mitte, x.rest * 2) : linie(mitte, ziel, x.rest * 2 - 1), p = linie(von, nach, x.s / gang.strecke);
        return { bei: [p[0] + o[0], p[1] + o[1], p[2] + o[2]] as V3, hoch: x.hoch * k, ferse: x.ferse, zeh: x.zeh < 1 ? misch(a[i].zeh, zeh, x.zeh) : misch(zeh, b[i].zeh, x.zeh - 1), steht: x.steht, ...(W && { grad: (Math.atan2(d[0], d[2]) / RAD) }) };
      });
    }
  }
  const g = G && lauf && f < lauf.gang.ende ? G : null, geht = g?.geht ?? 0, lebt = c.bewegung === "natuerlich";
  // Arme pendeln den Beinen zwei Bilder nach; nach dem letzten Tritt schwingt der Körper einmal aus
  const weit = g && lauf && lebt ? gangStand(lauf.gang, f - 2).weit : g?.weit, aus = lebt && lauf ? auslauf(f - lauf.gang.tritte[lauf.gang.tritte.length - 1].auf) : 0;
  const imKoerperMass = (x: Koerper["fuesse"][number]): Fuss => ({ ...(sitzt > 0 && { vor: ((x.bei[0] - pos[0]) * A.n[0] + (x.bei[2] - pos[2]) * A.n[2]) / (SU * k), tief: 0 }), x: 300 + ((x.bei[0] - pos[0]) * A.r[0] + (x.bei[2] - pos[2]) * A.r[2]) / (SU * k), hoch: x.hoch / (SU * k), ferse: x.ferse, zeh: x.zeh });
  let vorn: ReturnType<typeof gelenke> | null = null, psi = 0;
  const zusatz = (karte?: Fuss[], gier = 0): Zusatz => ({
    // Hand, wie man sie von vorn sähe: Was der Arm an Länge übrig hat, steckt er nach vorn
    ...(W && { frei: (h: Hand, q: "links" | "rechts"): Hand => {
      const a = vorn![q].a, D = (h.weit ?? 0.75 * Math.max(0, Math.sqrt(Math.max(0, (ARMLAENGE * 0.93) ** 2 - (h.zu[0] - a[0]) ** 2 - (h.zu[1] - a[1]) ** 2)) - 130)) + (g ? 80 * weit![q === "links" ? 1 : 0] * geht : 0), L = h.zu[0] - 300, s = Math.sin(psi * RAD), co = Math.cos(psi * RAD), tiefe = D * co - L * s;
      const w0 = h.finger === undefined ? undefined : h.finger * RAD; return { ...h, zu: [300 + L * co + D * s, h.zu[1]], hinten: h.hinten && Math.abs(psi) < 30 ? true : tiefe < -35, ...(w0 !== undefined && { finger: Math.atan2(Math.sin(w0), Math.cos(w0) * co + 0.3 * s) / RAD }) };
    } }),
    koerper: (h) => {
      if (statur) h.statur = statur; if (neu) h.gerade = true;
      if (W) h.rundum = true;
      if (!W && gier) { h.dreh = grenze(h.dreh - gier, -84, 84); h.kopf = { ...h.kopf, dreh: grenze(h.kopf.dreh - gier, -88, 88) }; }
      if (S && h.sitz > 0) { // Hüfte auf die Sitzfläche. Auf halbem Weg beugt sich der Oberkörper vor, sonst käme niemand hoch
        const u = k01(h.sitz), mitte = Math.sin(Math.PI * u) ** 2, q = Math.sin((h.dreh * Math.PI) / 180), auf = S.hoch / (SU * k) + 13;
        h.becken = [h.becken[0], h.becken[1] + u * (975 - HUEFTE - auf)]; h.beuge += 30 * mitte * q; h.kopf = { ...h.kopf, nick: h.kopf.nick + 16 * mitte, hoch: h.kopf.hoch - 20 * mitte * (1 - Math.abs(q)) };
      }
      const seite = Math.max(-1, Math.min(1, h.trage.zu[0] / 60));
      if (g && lauf) {
        const l = lauf.gang.schritt / (SU * k) / 2, senk = BEINLAENGE - Math.sqrt(Math.max(1, BEINLAENGE ** 2 - l * l)), s = lauf.gang.schwer, r = Math.sign(seit) || 1, kurs = grenze((Math.atan2(seit, Math.max(0.05, zurKamera)) * 180) / Math.PI, -64, 64), arm = seit * (g.weit[0] - g.weit[1]) * 0.5;
        // tief beim Aufsetzen, hoch über dem Standfuß; mit Last bleiben die Knie gebeugt
        h.becken = [h.becken[0] * (1 - geht * 0.6), misch(h.becken[1], -19 + 24 * s + senk * 0.9 * g.tritt, geht)];
        h.dreh = misch(h.dreh, W ? Math.atan2(seit, zurKamera) / RAD : kurs + 7 * arm, geht); h.kopf = { ...h.kopf, dreh: misch(h.kopf.dreh, W ? Math.atan2(seit, zurKamera) / RAD : kurs * 0.95, geht * 0.7), nick: h.kopf.nick + geht * 2.5 * g.tritt };
        if (W) h.neige += geht * (2 + 3.5 * g.tritt) * (1 - 0.6 * s); else { h.beuge += geht * r * Math.abs(seit) * (2 + 3.5 * g.tritt) * (1 - 0.6 * s); h.rund += geht * r * 2 * (1 - s); }
      }
      if (aus) { h.beuge += 3.2 * aus * seit; h.kopf = { ...h.kopf, nick: h.kopf.nick + 2 * aus }; }
      if (last) { // gegen das Ding lehnen, in die Knie, Schultern nach unten gezogen
        h.beuge -= seite * 14 * last; h.becken = [h.becken[0] - seite * 11 * last, h.becken[1] + 17 * last]; h.schulter -= 6 * last;
        h.trage = { ...h.trage, zu: [h.trage.zu[0], h.trage.zu[1] + 16 * last] };
      }
      if (W) { // erst jetzt in diese Ansicht drehen: Was seitlich liegt, verkürzt sich, was nach vorn zeigt, wird im Profil sichtbar
        const cg = Math.cos(gier * RAD); vorn = gelenke(h); psi = h.dreh = rund180(h.dreh - gier); const kd = rund180(h.kopf.dreh - gier), ks = Math.sin(kd * RAD);
        h.beuge *= cg; h.rund *= cg; if (stil === "E") h.rund += 0.55 * h.neige * Math.sin(psi * RAD); // weicher Rücken: Wer sich neigt, krümmt sich, statt zu kippen
        h.becken = [h.becken[0] * cg, h.becken[1]]; h.kopf = { ...h.kopf, dreh: kd, neig: h.kopf.neig * cg + h.kopf.nick * 0.6 * ks, vor: h.kopf.vor * cg + 0.5 * h.neige * ks };
      }
      // Hüfte nie höher, als beide Beine reichen; der Übergang ist weich, damit nichts einrastet
      for (const [i, x] of (karte ?? fuesse.map(imKoerperMass)).entries()) {
        const [a, y] = knoechel(x), dx = a - (300 + h.becken[0] + (i ? 27 : -27) * Math.cos((h.dreh * Math.PI * (W ? 1 : 0.8)) / 180)), r = BEINLAENGE * 0.975, tief = y - Math.sqrt(Math.max(1, r * r - dx * dx)) - HUEFTE, d = h.becken[1] - tief, w = 7;
        h.becken = [h.becken[0], Math.abs(d) >= w ? Math.max(h.becken[1], tief) : tief + (d + w) ** 2 / (4 * w)];
      }
    },
    // freie Arme pendeln gegen die Beine, im Profil beide dicht am Körper vorbei, und gehen mit der Hüfte auf und ab
    hand: (h, q, frei) => { if (W) return frei > 0.5 ? h : { ...h, hinten: (h.vor ?? 0) / (SU * k) < -35 }; if (gier && frei) h = { ...h, zu: [300 + (h.zu[0] - 300) * misch(1, Math.max(0.35, Math.cos((gier * Math.PI) / 180)), frei), h.zu[1]] }; if (!g || !frei) return h; const i = q === "links" ? 1 : 0, a = weit![i] * seit * geht * frei; const mitte = 0.92 * geht * frei * Math.abs(seit); return { ...h, zu: [misch(h.zu[0], 300, mitte) + 74 * a, h.zu[1] - 26 * Math.abs(a) - 14 * mitte + geht * frei * 6 * g.tritt] }; },
  });
  pos = [pos[0], pos[1] + boden(pos[0], pos[2]), pos[2]]; fuesse = fuesse.map((x) => ({ ...x, bei: [x.bei[0], x.bei[1] + boden(x.bei[0], x.bei[2]), x.bei[2]] as V3 }));
  const roh = spielHaltung(spielstand(w, id, f, c), undefined, zusatz());
  return { A, wer: c.who, c, pos, k, roh, zusatz, fuesse, last, geht };
};

/** Schritt 3: wo diese Figur ein Ding vor sich hält */
const trageOrt = (K: Koerper): DingLage => {
  const A = K.A, h = K.roh, j = gelenke(h), b = j.ruecken(0.62), y = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(A.n[0], A.n[2]));
  return { bei: imKoerper(A, K.pos, K.k, [b[0] + h.trage.zu[0], b[1] + h.trage.zu[1]], h.trage.vor * K.k), q: y.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), (-h.trage.kipp * Math.PI) / 180)) };
};
export const TEILE = ["kopf", "brust", "fuss"] as const;
/** Punkt am Körper einer Figur, z. B. für den Blick des anderen */
export const teilOrt = (K: Koerper, teil: string): V3 => { const j = gelenke(K.roh); return imKoerper(K.A, K.pos, K.k, teil === "kopf" ? j.kopf : teil === "brust" ? j.ruecken(0.6) : [300, 975]); };

export type Auftritt = { koerper: Koerper[]; lage: (r: RequisitPlan) => DingLage | undefined; ort: (z: Ziel) => V3 };
export const auftritt = (w: Buehne, id: number, f: number, boden?: (x: number, z: number) => number): Auftritt => {
  const p = w.plans?.[id - 1], zeit = zeitVon(w, id), koerper = (p?.cast ?? []).filter((c) => c.haltung).map((c) => koerperVon(w, id, f, c, boden)), wer = (n: string) => koerper.find((x) => x.wer === n);
  const lagen = new Map<RequisitPlan, DingLage>();
  for (const r of p?.requisiten ?? []) if (r.traegt !== undefined || r.weg) lagen.set(r, dingLage(r, f, zeit, (n) => trageOrt(wer(n)!)));
  const lage = (r: RequisitPlan) => lagen.get(r);
  return { koerper, lage, ort: (z) => { if (typeof z !== "string") return z; const [n, teil] = z.split("."), K = wer(n); if (n === "ort") { const o = w.def.punkte?.[teil]; if (!o) throw new Error(`„${z}“ gibt es an diesem Ort nicht`); return o; } return K ? teilOrt(K, teil) : requisitPunkt(p?.requisiten, z, f, lage); } };
};
/** Lage eines gehaltenen Dings: in der Bildebene der Figur gedreht, mit dem Finger der Hand. Dieselbe Rechnung stellt es auf die Bühne (place.ts) */
export const haltQ = (r: RequisitPlan, finger: number | undefined, gier: number) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), gier).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((r.dreh?.[0] ?? 0) * RAD, (r.dreh?.[1] ?? 0) * RAD, ((r.dreh?.[2] ?? 0) + 180 - (finger ?? 180)) * RAD)));
/** Wo die Hand sein muss, damit der Punkt `mit` am gehaltenen Ding auf X liegt */
const hebel = (w: Buehne, id: number, K: Koerper, X: V3, mit: string, finger: number | undefined, cam: THREE.Vector3): V3 => {
  const [n, teil = "mitte"] = mit.split("."), r = w.plans?.[id - 1].requisiten?.find((x) => (x.name ?? x.was) === n); if (!r) return X;
  const P = (REQUISITEN[r.was] as { punkte: Record<string, V3> }).punkte[teil], v = new THREE.Vector3(...P).multiplyScalar(r.groesse ?? 1).applyQuaternion(haltQ(r, finger, K.c.richtung === undefined ? 0 : Math.atan2(cam.x - K.pos[0], cam.z - K.pos[2])));
  return [X[0] - v.x, X[1] - v.y, X[2] - v.z];
};
/** bequem gestreckt, höchstens gestreckt, Anteil der Armlänge */
/** Armlänge in Metern bei Größe 1 */
export const ARM_M = ARMLAENGE * SU;
export const REICHT = { bequem: 0.84, hoechstens: 0.985 };
/** Was der Körper beiträgt, wenn eine Hand nach etwas greift: erst kommt die Schulter mit, dann neigt sich der Rumpf, zuletzt das Becken. Der Arm wird nie länger.
 *  Wächst stetig mit dem Abstand, darum ohne Ruck in jeder Bewegung. Reicht es nicht, meldet es scripts/kontakte_pruefen.mjs: Dann muss die Figur näher heran */
export const griffHilfe = (h: Haltung, frei: { links: number; rechts: number }) => {
  const j = gelenke(h), weit = (["links", "rechts"] as const).map((q) => { const a = j[q].a, d: [number, number] = [h[q].zu[0] - a[0], h[q].zu[1] - a[1]], l = Math.hypot(...d) || 1, zu = Math.max(0, l - REICHT.bequem * ARMLAENGE) * (1 - frei[q]); return { u: [d[0] / l, d[1] / l] as [number, number], zu }; });
  const s = weit.reduce((x, y) => x + y.zu * y.u[0], 0), m = weit.reduce((x, y) => x + y.zu, 0); if (m < 0.5) return null;
  const greif = weit.map(({ u, zu }) => { const v = Math.min(20, zu * 0.55); return [u[0] * v, u[1] * v * 0.8]; }) as [[number, number], [number, number]], rest = Math.sign(s) * Math.max(0, Math.abs(s) - 6), stand = 1 - h.sitz, beuge = grenze(rest * 0.16, -17, 17), becken = grenze(rest * 0.34, -32, 32) * stand;
  return { greif, beuge, becken, tief: Math.abs(becken) * 0.16 };
};
/** Eine freie Hand weicht dem eigenen Gesicht nach unten aus: Im Profil läge sie sonst davor, obwohl sie von vorn daneben ist */
export const gesichtFrei = (h: Haltung, z: Hand, frei: number): Hand => {
  const j = gelenke(h), x = (z.zu[0] - j.kopf[0]) / (j.H.a + 16); if (!frei || Math.abs(x) >= 1 || z.zu[1] < j.kopf[1] - j.H.b) return z;
  const unten = j.kopf[1] + (j.H.b + 26) * Math.sqrt(1 - x * x); return z.zu[1] >= unten ? z : { ...z, zu: [z.zu[0], misch(z.zu[1], unten, frei)] };
};
/** Ein Arm ist nie länger als ein Arm: Liegt das Ziel weiter weg, bleibt die Hand davor stehen */
const armEnde = (h: Haltung) => { const j = gelenke(h); for (const q of ["links", "rechts"] as const) { const z = j[q].zug; if (z > 1) { const a = j[q].a, t = h[q].zu; h[q] = { ...h[q], zuWeit: z, zu: [a[0] + (t[0] - a[0]) / z, a[1] + (t[1] - a[1]) / z] }; } } };
const mitHilfe = (z: Zusatz, G: NonNullable<ReturnType<typeof griffHilfe>>): Zusatz => ({ ...z, koerper: (h) => { z.koerper?.(h); h.greif = G.greif; h.beuge += G.beuge; h.becken = [h.becken[0] + G.becken, h.becken[1] + G.tief]; h.kopf = { ...h.kopf, neig: h.kopf.neig - G.beuge * 0.3 }; } });
/** Schritte 4 und 5: fertige Haltung für diese Kamera. Füße, Hände und Blick liegen im Bild genau auf ihren Raumpunkten */
export const fertig = (w: Buehne, id: number, f: number, S: Auftritt, K: Koerper, cam: THREE.Vector3): Haltung => {
  const karte: Karte = (z, mit, finger) => { let X = S.ort(z); if (mit) X = hebel(w, id, K, X, mit, finger, cam); return [...aufKarte(K.pos, K.k, cam, X), vorKarte(K.pos, K.k, cam, X)]; };
  const zx = cam.x - K.pos[0], zz = cam.z - K.pos[2], l = Math.hypot(zx, zz) || 1, A = K.A, cam_ = Math.atan2(zx, zz) / RAD, gier = K.c.raumfest || K.c.richtung !== undefined ? ((((Math.atan2(zx, zz) - Math.atan2(A.n[0], A.n[2])) * 180) / Math.PI + 540) % 360) - 180 : 0;
  const fuesse = K.fuesse.map((x): Fuss => { const [a, y] = aufKarte(K.pos, K.k, cam, x.bei); return { ...(K.roh.sitz > 0 && { vor: ((x.bei[0] - K.pos[0]) * zx + (x.bei[2] - K.pos[2]) * zz) / l / (SU * K.k), tief: y - 975 }), x: a, hoch: 975 - y + x.hoch / (SU * K.k), zeh: x.grad === undefined ? x.zeh : grenze(Math.sin((x.grad - cam_) * RAD) / 0.53, -1, 1), ferse: x.ferse }; });
  const stufen = spielstand(w, id, f, K.c), zusatz = K.zusatz(fuesse, gier), spiele = (z: Zusatz) => { const x = spielHaltung(stufen, karte, z); x.fuesse = fuesse as Haltung["fuesse"]; return x; }; let h = spiele(zusatz);
  if (((w.people?.[K.wer] ?? CAST[K.wer]) as { stil?: string } | undefined)?.stil) { const frei = (q: "links" | "rechts") => k01(feldMischen(stufen, q, (p) => (p[q]?.an === undefined ? 1 : 0))), G = griffHilfe(h, { links: frei("links"), rechts: frei("rechts") }); if (G) h = spiele(mitHilfe(zusatz, G)); for (const q of ["links", "rechts"] as const) if (!h[q].gesicht) h[q] = gesichtFrei(h, h[q], frei(q)); armEnde(h); }
  return h;
};
/** Nachhängen für Figuren „E“: Lage vor vier Bildern in derselben Kamera. Kein Speicher, jedes Bild rechnet für sich */
export const folgeVon = (jetzt: Haltung, vorher: Haltung, alle: Haltung[] = [jetzt, vorher]): NonNullable<Haltung["folge"]> => {
  const a = gelenke(vorher), b = gelenke(jetzt), p = a.ruecken(0.4), q = b.ruecken(0.4), arm = (s: "links" | "rechts"): [number, number] => [0, 1].map((i) => grenze((a[s].h[i] + a[s].a[i] - b[s].h[i] - b[s].a[i]) * 0.26, -34, 34)) as [number, number];
  const g = alle.map((h) => gelenke(h)), bogen = (s: "links" | "rechts") => [0, 1].map((i) => g.reduce((x, j) => x + j[s].e[i] - (j[s].a[i] + j[s].h[i]) / 2, 0) / g.length) as [number, number];
  return { bogen: { links: bogen("links"), rechts: bogen("rechts") }, rumpf: grenze((p[0] - q[0]) * 0.7, -20, 20), stauch: grenze(b.kopf[1] - a.kopf[1], -24, 24), links: arm("links"), rechts: arm("rechts") };
};
/** setzt `folge` an einer fertigen Haltung, nur für Figuren „E“ mit natürlicher Bewegung */
export const nachhaengen = (w: Buehne, id: number, f: number, K: Koerper, cam: THREE.Vector3, h: Haltung, boden?: (x: number, z: number) => number) => {
  if (((w.people?.[K.wer] ?? CAST[K.wer]) as { stil?: string } | undefined)?.stil !== "E" || K.c.bewegung !== "natuerlich") return;
  const v = [1, 2, 3, 4, 5, 6, 7].map((n) => { const S = auftritt(w, id, f - n, boden); return fertig(w, id, f - n, S, S.koerper.find((x) => x.wer === K.wer)!, cam); }); h.folge = folgeVon(h, v[3], [h, ...v]);
  // Hand auf dem Rückweg vom Ding: Sobald sie nicht mehr vor der Körperkarte liegt (die steht am vordersten Fuß), gehört sie wieder zum Körper. Sonst verschwände der Arm dahinter
  const d = Math.hypot(cam.x - K.pos[0], cam.z - K.pos[2]) || 1, vorn = Math.max(0, ...K.fuesse.map((x) => ((x.bei[0] - K.pos[0]) * (cam.x - K.pos[0]) + (x.bei[2] - K.pos[2]) * (cam.z - K.pos[2])) / d)), stufen = spielstand(w, id, f, K.c);
  for (const q of ["links", "rechts"] as const) if (!h[q].hinten && (h[q].vor ?? 0) < vorn + 0.05 && stufen.filter((x) => x.neu[q]).pop()?.neu[q]?.an === undefined) h[q] = { ...h[q], vor: 0 };
};
/** Fehler und Zweifel an Gängen einer Figur, beim Laden */
export const gangFehler = (w: Buehne, id: number, c: CastPlan): string[] => {
  const e: string[] = [], l = gaenge(w, id, c);
  for (const x of c.on ?? []) if (x.walk && x.dur !== undefined && !(Number.isInteger(x.dur) && x.dur >= 1)) e.push(`dur ${JSON.stringify(x.dur)} ist keine ganze Zahl ab 1`);
  if (e.length) return e;
  l.forEach((g, i) => {
    const { schritt, takt, bein, dauer } = g.gang; if (i && g.ab < l[i - 1].gang.ende) e.push(`geht los, bevor der vorige Gang beendet ist (Bild ${Math.ceil(l[i - 1].gang.ende)})`);
    if (schritt > bein * 0.85 || takt < 6.5) e.push(`${dauer} Bilder sind für ${g.gang.strecke.toFixed(2)} m zu kurz, natürlich wären etwa ${Math.round(planeGang({ ...g.gang, dauer: undefined }).ende - g.ab)}`);
  });
  return e;
};
