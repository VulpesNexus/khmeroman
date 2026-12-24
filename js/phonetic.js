/*
 * Port of Wiktionary's Module:km-pron to JavaScript.
 * Source: https://en.wiktionary.org/wiki/Module:km-pron (CC BY-SA 4.0).
 * Takes a Khmer respelling and returns Wiktionary's romanization or IPA.
 * Keep the behavior identical to the module: docs/SYSTEMS.md tells how the two were compared, on revision 91327174.
 */
(function (root) {
  "use strict";
  const J = "\u17D2";
  const C = "កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលវឝឞសហឡអ";
  const MOD = "៉៊";
  const V = "ាិីឹឺុូួើឿៀេែៃោៅំះៈ័៏";
  const BANTOC = "់";
  const SERIES = { A: 0, O: 1 };

  // letter: [series, IPA initial, IPA final, romanized initial, romanized final]
  const A = SERIES.A, O = SERIES.O;
  const CONS = {
    "ក": [A, "k", "k", "k", "k"], "ខ": [A, "kʰ", "k", "kh", "k"], "គ": [O, "k", "k", "k", "k"], "ឃ": [O, "kʰ", "k", "kh", "k"],
    "ង": [O, "ŋ", "ŋ", "ng", "ng"], "ង៉": [A, "ŋ", "ŋ", "ng", "ng"],
    "ច": [A, "c", "c", "c", "c"], "ឆ": [A, "cʰ", "c", "ch", "c"], "ជ": [O, "c", "c", "c", "c"], "ឈ": [O, "cʰ", "c", "ch", "c"],
    "ញ": [O, "ɲ", "ɲ", "ñ", "ñ"], "ញ៉": [A, "ɲ", "ɲ", "ñ", "ñ"],
    "ដ": [A, "ɗ", "t", "d", "t"], "ឋ": [A, "tʰ", "t", "th", "t"], "ឌ": [O, "ɗ", "t", "d", "t"], "ឍ": [O, "tʰ", "t", "th", "t"], "ណ": [A, "n", "n", "n", "n"],
    "ត": [A, "t", "t", "t", "t"], "ថ": [A, "tʰ", "t", "th", "t"], "ទ": [O, "t", "t", "t", "t"], "ធ": [O, "tʰ", "t", "th", "t"],
    "ន": [O, "n", "n", "n", "n"], "ន៉": [A, "n", "n", "n", "n"],
    "ប": [A, "ɓ", "p", "b", "p"], "ប៉": [A, "p", "p", "p", "p"], "ប៊": [O, "ɓ", "p", "b", "p"], "ផ": [A, "pʰ", "p", "ph", "p"],
    "ព": [O, "p", "p", "p", "p"], "ភ": [O, "pʰ", "p", "ph", "p"], "ម": [O, "m", "m", "m", "m"], "ម៉": [A, "m", "m", "m", "m"],
    "យ": [O, "j", "j", "y", "y"], "យ៉": [A, "j", "j", "y", "y"], "រ": [O, "r", "", "r", ""], "រ៉": [A, "r", "", "r", ""],
    "ល": [O, "l", "l", "l", "l"], "ល៉": [A, "l", "l", "l", "l"], "វ": [O, "ʋ", "w", "v", "w"], "វ៉": [A, "ʋ", "w", "v", "w"],
    "ឝ": [A, "s", "h", "s", "h"], "ឞ": [A, "s", "h", "s", "h"], "ស": [A, "s", "h", "s", "h"], "ស៊": [O, "s", "h", "s", "h"],
    "ហ": [A, "h", "h", "h", "h"], "ហ៊": [O, "h", "h", "h", "h"], "ឡ": [A, "l", "l", "l", "l"],
    "អ": [A, "ʔ", "", "ʼ", "ʼ"], "អ៊": [O, "ʔ", "", "ʼ", "ʼ"],
    "ហក": [A, "ɡ", "k", "g", "k"], "ហគ": [O, "ɡ", "k", "g", "k"], "ហគ៊": [O, "ɡ", "k", "g", "k"],
    "ហន": [A, "n", "", "n", "n"], "ហម": [A, "m", "", "m", "m"], "ហល": [A, "l", "", "l", "l"],
    "ហវ": [A, "f", "f", "f", "f"], "ហវ៊": [O, "f", "f", "f", "f"], "ហស": [A, "z", "z", "z", "z"], "ហស៊": [O, "z", "z", "z", "z"],
    "": [A, "", "", "", ""]
  };

  // sign(s): [IPA first series, IPA second series, romanized first, romanized second]
  const VOW = {
    "": ["ɑː", "ɔː", "ɑɑ", "ɔɔ"], "៏": ["ɑ", "ɔ", "ɑ", "ɔ"], "់": ["ɑ", "ŭə", "ɑ", "ŭə"], "់2": ["ɑ", "u", "ɑ", "u"],
    "័": ["a", "ŏə", "a", "ŏə"], "័2": ["a", "ĕə", "a", "ĕə"], "័យ": ["aj", "ɨj", "ay", "ɨy"], "័រ": ["aə", "ŏə", "", "ɔə"],
    "ា": ["aː", "iə", "aa", "iə"], "ា់": ["a", "ŏə", "a", "ŏə"], "ា់2": ["a", "ĕə", "a", "ĕə"],
    "ិ": ["eʔ", "iʔ", "eʼ", "iʼ"], "ិ2": ["ə", "ɨ", "ə", "ɨ"], "ិយ": ["əj", "iː", "əy", "ii"], "ិះ": ["eh", "ih", "eh", "ih"],
    "ី": ["əj", "iː", "əy", "ii"], "ឹ": ["ə", "ɨ", "ə", "ɨ"], "ឹះ": ["əh", "ɨh", "əh", "ɨh"], "ឺ": ["əɨ", "ɨː", "əɨ", "ɨɨ"],
    "ុ": ["oʔ", "uʔ", "oʼ", "uʼ"], "ុ2": ["o", "u", "o", "u"], "ុះ": ["oh", "uh", "oh", "uh"],
    "ូ": ["ou", "uː", "ou", "uu"], "ូវ": ["əw", "ɨw", "əw", "ɨw"], "ួ": ["uə", "uə", "uə", "uə"],
    "ើ": ["aə", "əː", "aə", "əə"], "ើះ": ["aəh", "əh", "əh", ""], "ឿ": ["ɨə", "ɨə", "ɨə", "ɨə"], "ៀ": ["iə", "iə", "iə", "iə"],
    "េ": ["eː", "ei", "ee", "ei"], "េ2": ["ə", "ɨ", "ə", "ɨ"], "េះ": ["eh", "ih", "eh", "ih"],
    "ែ": ["ae", "ɛː", "ae", "ɛɛ"], "ែះ": ["aeh", "ɛh", "eh", ""], "ៃ": ["aj", "ɨj", "ay", "ɨy"],
    "ោ": ["ao", "oː", "ao", "oo"], "ោះ": ["ɑh", "ŭəh", "ɑh", "ŭəh"], "ៅ": ["aw", "ɨw", "aw", "ɨw"],
    "ុំ": ["om", "um", "om", "um"], "ំ": ["ɑm", "um", "ɑm", "um"], "ាំ": ["am", "ŏəm", "am", "ŏəm"], "ាំង": ["aŋ", "ĕəŋ", "ang", "ĕəng"],
    "ះ": ["ah", "ĕəh", "ah", "ĕəh"], "ៈ": ["aʔ", "ĕəʔ", "aʼ", "ĕəʼ"], "'": ["ə", "ə", "ə", "ə"]
  };
  const GLOTTAL = new Set(["a", "aː", "ɑ", "ɑː", "ɔ", "ɔː", "ĕə", "ŭə", "iə", "ɨə", "uə"]);

  const RE_SPLIT = new RegExp(`([${C}${MOD}${V}])([${C}][${MOD}]?)([${V}${J}])`, "gu");
  const TAIL = `([${V}]*)([${C}]?[${MOD}]?)(${BANTOC}?)('?)$`;
  const RE_SYL = [3, 2, 1, 0].map(n => new RegExp(`^([${C}][${MOD}]?${`${J}[${C}][${MOD}]?`.repeat(n)})${TAIL}`, "u"));

  function syllabify(text) {
    text = text.replace(/(['់])([^,\- ])/gu, "$1-$2");
    for (;;) {
      const next = text.replace(RE_SPLIT, "$1-$2$3");
      if (next === text) return text;
      text = next;
    }
  }

  // [onset, vowel signs, final, bantoc, reduction mark] or null
  function analyze(syllable) {
    for (const re of RE_SYL) {
      const m = re.exec(syllable);
      if (m) return m.slice(1);
    }
    return null;
  }

  function redistribute(text, explicit) {
    let ok = true;
    const out = text.replace(/[\u1780-\u17F9'\-]+/gu, word => {
      const syl = word.split("-").map(s => s === "" ? [] : analyze(s));
      if (syl.includes(null)) { ok = false; return word; }
      for (let i = 1; i < syl.length; i++) {
        if (!syl[i].length) continue;
        const prev = syl[i - 1];
        if (prev[2] === "" && syl[i][0].includes(J) && !explicit) {
          const at = syl[i][0].indexOf(J);
          prev[2] = syl[i][0].slice(0, at);
          syl[i][0] = syl[i][0].slice(at + 1);
        }
        if (syl.length === 2 && prev.length && prev[1] + prev[3] === "") prev[3] = BANTOC;
      }
      return syl.map(s => s.join("")).join("%-");
    });
    return ok ? out : null;
  }

  function splitOnset(onset) {
    const out = [];
    for (let i = 0; i < onset.length;) {
      let n = 3;
      while (n > 0 && !(i + n <= onset.length && CONS[onset.slice(i, i + n)])) n--;
      if (!n) return null;
      out.push(onset.slice(i, i + n));
      i += n;
    }
    return out;
  }

  function initial(onset, ipa) {
    onset = onset.replaceAll(J, "");
    const col = ipa ? 1 : 3;
    let series = null, s;
    if (CONS[onset]) {
      series = CONS[onset][0];
      s = CONS[onset][col];
    } else {
      const parts = splitOnset(onset);
      if (!parts) return null;
      s = "";
      parts.forEach((p, i) => {
        const d = CONS[p];
        if (!/[ŋɲñnmjyrlʋv]/u.test(d[col]) || (series === null && i === parts.length - 1)) series = d[0];
        s += d[col];
      });
    }
    s = s.replace(/[ɓb](.)/gu, "p$1");
    if (ipa) {
      s = s.replace(/p([knŋcɲdtjls])/gu, "pʰ$1").replace(/pʰ([^knŋcɲdtjls])/gu, "p$1")
        .replace(/t([kŋnmjlʋ])/gu, "tʰ$1").replace(/tʰ([^kŋnmjlʋ])/gu, "t$1")
        .replace(/k([ctnbmlʋs])/gu, "kʰ$1").replace(/kʰ([^ctnbmlʋs])/gu, "k$1")
        .replace(/c([kŋnmlʋʔ])/gu, "cʰ$1").replace(/cʰ([^kŋnmlʋʔ])/gu, "c$1");
    }
    return [s, series];
  }

  function rime(v, final, series, reduced, ipa) {
    const col = (ipa ? 0 : 2) + series;
    if (reduced) v = "'";
    if (VOW[v + final]) return VOW[v + final][col];
    if (!CONS[final]) return null;
    let f = CONS[final][ipa ? 2 : 4];
    if (((v === "័" || v === "ា់") && (/[kŋ]/u.test(f) || f === "ng")) ||
        (v === "េ" && /[cɲñ]/u.test(f)) ||
        (v === "់" && /[mp]/u.test(f)) ||
        ((v === "ិ" || v === "ុ") && f !== "")) v += "2";
    const nucleus = VOW[v] ? VOW[v][col] : v;
    if (ipa && f === "k" && GLOTTAL.has(nucleus)) f = "ʡ";
    return nucleus + f;
  }

  // mode: "ipa" or "tc" (Wiktionary's transcription). Returns null when the respelling cannot be read.
  function convert(text, mode) {
    const ipa = mode === "ipa";
    text = redistribute(syllabify(text), text.includes("-"));
    if (text === null) return null;
    let ok = true;
    text = text.replace(/[\u1780-\u17F9']+/gu, syllable => {
      const a = analyze(syllable);
      const ini = a && initial(a[0], ipa);
      const r = ini && rime(a[1] + a[3], a[2], ini[1], a[4], ipa);
      if (r === null || r === undefined || !ini) { ok = false; return ""; }
      return ini[0] + r;
    });
    if (!ok) return null;
    text = text.replace(/([kctp])%-h/gu, "$1\u200Bh").replace(/n%-g/gu, "n\u200Bg")
      .replaceAll("%", "").replaceAll("-", ".").replaceAll("\u200B", "-")
      .replace(/ʔ([ptkhlɲŋmnjw])/gu, "$1").replace(/ŭə\./gu, "ɔ.")
      .replace(/([eiou])[ʔʼ]\./gu, "$1.").replace(/ʡ\.s/gu, "k.s").replaceAll("ʡ", "ʔ");
    if (!ipa) return text.replaceAll("...", "…").replaceAll(".", "");
    return text.replaceAll("-", ".").split(", ")
      .map(r => r.replace(/^([^.]+)\.([^.]+)$/u, "$1.ˈ$2")).join(", ")
      .replace(/^([^. ]+) ([^. ]+)$/u, "$1 ˈ$2");
  }

  root.KhmerPhonetic = { convert, syllabify, analyze, redistribute, CONS, VOW, J, C, MOD, V };
})(typeof globalThis !== "undefined" ? globalThis : this);
