// Turns one reading of Google's Khmer lexicon (phonemes) into a Wiktionary-style respelling.
require("../js/phonetic.js"); require("../js/spelling.js");
const S = globalThis.KhmerSpelling, J = globalThis.KhmerPhonetic.J;
const ON = { // phoneme: letters for the first and the second series
  k: "ក គ", kh: "ខ ឃ", g: "ហ្គ៉ ហ្គ", ŋ: "ង៉ ង", c: "ច ជ", ch: "ឆ ឈ", ɲ: "ញ៉ ញ", ɗ: "ដ ឌ", t: "ត ទ", th: "ថ ធ", n: "ណ ន", ɓ: "ប ប៊", p: "ប៉ ព", ph: "ផ ភ",
  m: "ម៉ ម", j: "យ៉ យ", r: "រ៉ រ", l: "ល៉ ល", w: "វ៉ វ", s: "ស ស៊", h: "ហ ហ៊", ʔ: "អ អ៊", f: "ហ្វ ហ្វ៊", z: "ហ្ស ហ្ស៊"
};
for (const k in ON) ON[k] = ON[k].split(" ");
ON.g[0] = "ហ្ក";
const FIN = { k: "ក", ŋ: "ង", c: "ច", ɲ: "ញ", t: "ត", n: "ន", p: "ប", m: "ម", j: "យ", w: "វ", l: "ល", h: "ស", s: "ស", f: "វ", ʔ: "", r: "រ", th: "ត", kh: "ក", ph: "ប", ch: "ច", ɗ: "ត", ɓ: "ប", g: "ក", z: "ស" };
// vowel: [series, sign, final it replaces or null, bantoc]
const r = (s, v, fin = null, ban = false) => ({ s, v, fin, ban });
function rimes(v, f) {
  const any = {
    aa: [r(0, "ា")], ie: [r(1, "ា")], "iə": [r(0, "ៀ"), r(1, "ៀ")], ii: [r(1, "ី"), ...(f === "j" ? [r(1, "ិ")] : [])], "ɑɑ": [r(0, "")], "ɔɔ": [r(1, "")], "ɔ": [r(1, "៏")],
    oo: [r(0, "ូ"), r(1, "ោ")], uu: [r(1, "ូ")], ee: [r(0, "េ"), r(1, "េ")], ae: [r(0, "ែ")], "ɛɛ": [r(1, "ែ")], "ɛə": [r(1, "ែ")], "ɛ": [r(1, "ែ")], ao: [r(0, "ោ")],
    "aə": [r(0, "ើ")], "əə": [r(1, "ើ"), r(0, "ឺ")], "ɨɨ": [r(1, "ឺ")], "ɨə": [r(0, "ឿ"), r(1, "ឿ")], "uə": [r(0, "ួ"), r(1, "ួ"), r(1, "", null, true)]
  };
  const special = {
    "a ʔ": [r(0, "ៈ", "")], "a ": [r(0, "ៈ")], "a j": [r(0, "ៃ", ""), r(0, "័")], "a w": [r(0, "ៅ", "")], "a m": [r(0, "ាំ", "")], "a ŋ": [r(0, "ាំង", ""), r(0, "័")], "a h": [r(0, "ះ", ""), r(0, "័"), r(0, "ា", null, true)], a: [r(0, "័"), r(0, "ា", null, true)],
    "ɑ ": [r(0, "៏")], "ɑ m": [r(0, "ំ", "")], "ɑ h": [r(0, "ោះ", ""), r(0, "", null, true)], "ɑ": [r(0, "", null, true)], "ɑ ʔ": [r(0, "៏", "")],
    "u m": [r(1, "ុំ", ""), r(1, "ំ", "")], "u h": [r(1, "ុះ", "")], "u": [r(1, "ុ"), r(1, "", null, true)], "u ʔ": [r(1, "ុ", "")],
    "ea ʔ": [r(1, "ៈ", "")], "ea h": [r(1, "ះ", "")], "ea ŋ": [r(1, "ាំង", ""), r(1, "័")], "ea": [r(1, "័"), r(1, "ា", null, true)],
    "oa m": [r(1, "ាំ", "")], "oa ": [r(1, "័រ", "")], "oa": [r(1, "័"), r(1, "ា", null, true)], "ɨ w": [r(1, "ៅ", ""), r(1, "ូវ", "")], "ɨ": [r(1, "ឹ"), r(1, "ិ")], "ɨ ": [r(1, "ិ")],
    "ə j": [r(0, "ី", ""), r(0, "ិ")], "ə w": [r(0, "ូវ", "")], "ə": [r(0, "ឹ"), r(0, "ិ")], "o m": [r(0, "ុំ", "")], "o h": [r(0, "ុះ", "")], "o ʔ": [r(0, "ុ", "")], "o": [r(0, "ុ")],
    "i ʔ": [r(1, "ិ", "")], "i": [r(1, "ិ")], "i h": [r(1, "ិះ", ""), r(1, "េះ", "")], "e ʔ": [r(0, "ិ", "")], "e": [r(0, "ិ")], "e j": [r(1, "ៃ", "")], "e h": [r(0, "េះ", ""), r(0, "ិះ", "")],
    "uə h": [r(1, "ោះ", ""), r(1, "", null, true), r(0, "ួ"), r(1, "ួ")], "ɔ ʔ": [r(1, "៏", "")]
  };
  return special[v + " " + f] || special[v] || any[v] || null;
}
function build(onset, rime, coda) {
  let o = onset.map((c, i) => ON[c][rime.s]).join(J);
  if (onset.length > 1) o = o.replace(/ប៉(?=្)/u, rime.s ? "ព" : "ប").replace(/៉(?=្)/gu, "").replace(/៊(?=្)/gu, "");
  const fin = rime.fin === null ? (coda ? FIN[coda] : "") : rime.fin;
  return { onset: o, v: rime.v, final: fin, ban: rime.ban ? "់" : "", red: "" };
}
const show = s => s.onset + s.v + s.final + s.ban;
function fromGoogle(word, phones) {
  const syl = [];
  for (const part of phones.split(" . ")) {
    const t = part.trim().split(/\s+/);
    const k = t.findIndex(x => rimes(x, ""));
    if (k < 1 || !t.slice(0, k).every(x => ON[x]) || t.length > k + 2) return null;
    const f = t[k + 1] || "";
    if (f && FIN[f] === undefined) return null;
    syl.push({ onset: t.slice(0, k), coda: f, opts: rimes(t[k], f) });
  }
  const cl = S.parse(word);
  if (!cl) return null;
  const first = syl.map(s => build(s.onset, s.opts[0], s.coda));
  const { map, cost } = S.align(cl, first);
  const at = new Map(map.map((s, i) => [s, i]).filter(x => x[0]));
  return { cost, text: syl.map((s, j) => {
    const i = at.get(first[j]);
    if (i === undefined) return show(first[j]);
    const c = cl[i], next = cl[i + 1], series = S.seriesOf(c);
    const want = c.indep ? S.INDEP_AS[c.bases[0]][1] : c.v;
    let best = null, score = -1;
    for (const o of s.opts) {
      const sign = o.v.replace(/[ំះៈ័៏]/gu, "");
      const n = (o.s === series ? 1 : 0) + (sign === want ? 2 : 0) + (o.ban && next && next.ban ? 1.5 : 0) - (o.ban && !(next && next.ban) ? 0.5 : 0) + (c.sam && o.v.includes("័") ? 1.5 : 0);
      if (n > score) { score = n; best = o; }
    }
    const b = build(s.onset, best, s.coda);
    // Keep the spelled letters when they carry the same sounds: ខ្ញុំ rather than ក្ញុំ.
    if (!c.indep && c.bases.length >= s.onset.length) {
      const own = c.bases.slice(-s.onset.length), gen = S.splitLetters(b.onset).filter(x => x !== "ហ" || s.onset.includes("h"));
      const same = gen.length === own.length && own.every((x, k) => S.soundClass[x] === S.soundClass[gen[k][0]]);
      if (same && own.length > 1) {
        own[own.length - 1] = gen.at(-1)[0] === "ដ" || gen.at(-1)[0] === "ឌ" || /[តទ]/u.test(gen.at(-1)[0]) ? gen.at(-1)[0] : own.at(-1);
        for (const sh of [c.shift, "", "៉", "៊"]) {
          const t = own.join(J) + sh;
          if (S.onsetSeries(S.splitLetters(t)) === best.s) { b.onset = t; break; }
        }
      } else if (same && S.SECOND.has(own[0]) === !!best.s && !c.shift && s.onset[0] !== "p") b.onset = own[0] === "ដ" && s.onset[0] === "t" ? b.onset : own[0];
    }
    return show(b);
  }).join("-") };
}
module.exports = { fromGoogle };
