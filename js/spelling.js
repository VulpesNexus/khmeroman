/*
 * Spelling side of the romanizer: splits a Khmer word into written clusters, decides which
 * unwritten vowels are read, and writes the three systems that follow the spelling
 * (UNGEGN 1972, Geographic Department 1997, and ALA-LC 2013). Also guesses a respelling for words no dictionary covers.
 * Needs phonetic.js.
 */
(function (root) {
  "use strict";
  const P = root.KhmerPhonetic;
  const J = P.J, C = P.C;
  const INDEP = "ឣឤឥឦឧឨឩឪឫឬឭឮឯឰឱឲឳ";
  const DEP = "ាិីឹឺុូួើឿៀេែៃោៅ";
  const SHIFT_A = "៉", SHIFT_O = "៊";
  const SECOND = new Set("គឃងជឈញឌឍទធនពភមយរលវ");
  const SONORANT = new Set("ងញណនមយរលវ");
  const LONG = new Set("ាីឺូួើឿៀេែៃោៅ");

  const RE_CLUSTER = new RegExp(
    `([${C}${INDEP}])([៉៊]?)((?:${J}[${C}${INDEP}])*)([${DEP}]*)([ំះៈ់័៏៌៍៎៑៓៝]*)`, "gu");

  // Puts the signs of each cluster in one order, so that variant typing orders look alike.
  function normalize(text) {
    return text.normalize("NFC").replace(/[\u200C\u200D\u2060\uFEFF\u17B4\u17B5]/g, "").replace(/([\u17B6-\u17D1\u17DD])\1+/gu, "$1")
      .replace(/េី/gu, "ើ").replace(/េា/gu, "ោ").replace(/ំា/gu, "ាំ").replace(/ំុ/gu, "ុំ").replace(/ះា/gu, "ាះ")
      .replace(/្្+/gu, J).replace(new RegExp(`([${DEP}ំះ]+)((?:${J}[${C}])+)`, "gu"), "$2$1")
      .replace(new RegExp(`([៉៊])((?:${J}[${C}])+)`, "gu"), "$2$1")
      .replace(new RegExp(`([${DEP}]+)([៉៊])`, "gu"), "$2$1")
      .replace(new RegExp(`([័៌៍៎៏់])((?:${J}[${C}])*[${DEP}]+|(?:${J}[${C}])+)`, "gu"), "$2$1")
      .replace(new RegExp(`${J}រ(${J}[${C}])`, "gu"), `$1${J}រ`)
      // Once more: putting the signs in order can bring two of the same together.
      .replace(/([\u17B6-\u17D1\u17DD])\1+/gu, "$1");
  }

  // Under a vowel written above the line, both shifters are drawn like ុ, and are often typed as ុ: សុី for ស៊ី, បុិ for ប៉ិ.
  // The shifter meant is the one the consonant can take; on any other consonant the ុ changes nothing.
  // ឡ is drawn like ទ over a subscript ប and is often typed that way; no Khmer word has that cluster.
  function untangle(word) {
    return word.replace(/ទ្ប/gu, "ឡ").replace(new RegExp(`([${C}])([៉៊]?)((?:${J}[${C}])*)(?:ុ([ាិីឹឺើែៃ])|([ាិីឹឺើែៃ])ុ)`, "gu"), (m, c, shift, subs, v1, v2) =>
      c + (shift || ("សហអ".includes(c) ? "៊" : "បងញនមយរលវ".includes(c) ? "៉" : "")) + subs + (v1 || v2));
  }

  function parse(word) {
    const out = [];
    let end = 0;
    // The shifter may come after the subscripts in normalized text, so move it back for matching.
    const w = normalize(untangle(normalize(word))).replace(new RegExp(`((?:${J}[${C}])+)([៉៊])`, "gu"), "$2$1");
    for (const m of w.matchAll(RE_CLUSTER)) {
      if (m.index !== end) return null;
      end += m[0].length;
      const signs = m[5];
      const c = {
        bases: [m[1], ...m[3].split(J).slice(1)], shift: m[2], v: m[4],
        nik: signs.includes("ំ"), vis: signs.includes("ះ"), yuk: signs.includes("ៈ"), ban: signs.includes("់"),
        sam: signs.includes("័"), ahsda: signs.includes("៏"), robat: signs.includes("៌"), kill: signs.includes("៍"),
        kakabat: signs.includes("៎"), virama: signs.includes("៑"), indep: INDEP.includes(m[1])
      };
      c.bare = !c.v && !c.nik && !c.vis && !c.yuk && !c.sam && !c.ahsda && !c.indep;
      out.push(c);
    }
    return end === w.length && out.length ? out : null;
  }

  // Series of a written onset: the last subscript decides unless it is a sonorant or ស (UNGEGN, note 3).
  function seriesOf(c) {
    if (c.shift === SHIFT_A) return 0;
    if (c.shift === SHIFT_O) return 1;
    let k = c.bases.length - 1;
    while (k > 0 && (SONORANT.has(c.bases[k]) || c.bases[k] === "ស")) k--;
    return SECOND.has(c.bases[k]) ? 1 : 0;
  }

  // ---- Which bare clusters carry a vowel ----

  function guessVowels(cl) {
    const n = cl.length, f = [];
    cl.forEach((c, i) => {
      if (c.kill) return f.push(false);
      if (!c.bare) return f.push(true);
      if (i === 0) return f.push(true);
      if (c.ban || c.robat) return f.push(false);
      const prev = cl[i - 1], open = f[i - 1] && !prev.nik && !prev.vis && !prev.yuk;
      const rest = cl.slice(i + 1).filter(x => !x.kill);
      if (!rest.length) return f.push(c.bases.length > 1 && c.bases.at(-1) === "រ" && c.bases[0] === "ង" && prev.bare);
      if (prev.nik && prev.v === "ា" && c.bases.join("") === "ង") return f.push(false);
      if (!open) return f.push(true);
      if (prev.sam) return f.push(c.bases.length > 1);
      if (rest[0].bare && rest.length === 1) return f.push(true);
      if (c.bases.length > 1) return f.push(true);
      return f.push(false);
    });
    return f;
  }

  const INDEP_AS = {
    "ឣ": ["អ", ""], "ឤ": ["អ", "ា"], "ឥ": ["អ", "ិ"], "ឦ": ["អ", "ី"], "ឧ": ["អ", "ុ"], "ឨ": ["អ", "ុ"], "ឩ": ["អ៊", "ូ"], "ឪ": ["អ", "ូវ"],
    "ឫ": ["រ", "ឹ"], "ឬ": ["រ", "ឺ"], "ឭ": ["ល", "ឹ"], "ឮ": ["ល", "ឺ"], "ឯ": ["អ", "ែ"], "ឰ": ["អ", "ៃ"], "ឱ": ["អ", "ោ"], "ឲ": ["អ", "ោ"], "ឳ": ["អ", "ៅ"]
  };
  const soundClass = {};
  ["កខគឃ", "ង", "ចឆជឈ", "ញ", "ដឋឌឍតថទធ", "ណន", "បផពភ", "ម", "យ", "រ", "លឡ", "វ", "ឝឞស", "ហ", "អ"]
    .forEach((s, i) => { for (const ch of s) soundClass[ch] = i; });

  function syllablesOf(respelling) {
    const t = P.redistribute(P.syllabify(respelling), respelling.includes("-"));
    if (t === null) return null;
    const out = [];
    for (const part of t.replaceAll("%", "").split(/[\s,]+/u)) part.split("-").filter(Boolean).forEach((s, k) => {
      const a = P.analyze(s);
      out.push(a && { onset: a[0], v: a[1], final: a[2], ban: a[3], red: a[4], start: k === 0 });
    });
    if (out.includes(null)) return null;
    return out;
  }

  // Matches the syllables of a respelling to written clusters. Returns, per cluster, its syllable or null.
  function align(cl, syl) {
    const n = cl.length, m = syl.length, INF = 1e9;
    const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(INF));
    const B = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
    D[0][0] = 0;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const d = D[i][j];
      if (d >= INF) continue;
      if (i < n) {
        // A final ិ or ុ is often silent: ជាតិ is read ជាត.
        const mute = i && i === n - 1 && (cl[i].v === "ិ" || cl[i].v === "ុ");
        const skip = d + (cl[i].bare || cl[i].kill ? (i ? 0.3 : 3) : mute ? 0.6 : 1.5);
        if (skip < D[i + 1][j]) { D[i + 1][j] = skip; B[i + 1][j] = 1; }
        if (j < m) {
          const c = cl[i], s = syl[j];
          const letters = [...s.onset].filter(x => soundClass[x] !== undefined);
          const a = c.indep ? INDEP_AS[c.bases[0]][0][0] : c.bases.at(-1), b = letters.at(-1);
          let cost = a === b ? 0 : soundClass[a] === soundClass[b] ? 0.2 : 1.6;
          const v = s.v.replace(/[៏័ៈ]/gu, "");
          if (c.bare && c.ban) cost += 1.5;
          if (c.bare ? v !== "" : !c.indep && c.v !== v.replace(/[ំះ]/gu, "")) cost += 0.6;
          if (d + cost < D[i + 1][j + 1]) { D[i + 1][j + 1] = d + cost; B[i + 1][j + 1] = 2; }
        }
      }
      if (j < m && d + 1.5 < D[i][j + 1]) { D[i][j + 1] = d + 1.5; B[i][j + 1] = 3; }
    }
    const map = new Array(n).fill(null);
    for (let i = n, j = m; i || j;) {
      const b = B[i][j];
      if (b === 1) i--; else if (b === 2) { i--; j--; map[i] = syl[j]; } else j--;
    }
    return { map, cost: D[n][m] / Math.max(1, m) };
  }

  // Readings tell where the unwritten vowels are and which series each syllable is read in.
  function analyzeWord(word, respelling) {
    const cl = parse(word);
    if (!cl) return null;
    let vowels = guessVowels(cl), map = null;
    const syl = respelling && syllablesOf(respelling);
    if (syl) {
      const r = align(cl, syl);
      if (r.cost < 1) {
        map = r.map;
        vowels = cl.map((c, i) => c.bare || c.kill ? !!map[i] && !c.kill : true);
      }
    }
    const series = cl.map((c, i) => {
      if (map && map[i] && !c.indep) {
        const letters = splitLetters(map[i].onset);
        const s = onsetSeries(letters);
        if (s !== null) return s;
      }
      return seriesOf(c);
    });
    return { cl, vowels, series, map };
  }
  function splitLetters(onset) { return onset.replaceAll(J, "").match(new RegExp(`[${C}][៉៊]?`, "gu")) || []; }
  function onsetSeries(letters) {
    for (let k = letters.length - 1; k >= 0; k--)
      if (!SONORANT.has(letters[k][0]) || k === 0) {
        const L = k === 0 && letters.length > 1 && SONORANT.has(letters[0][0]) ? letters.at(-1) : letters[k];
        if (L[1] === SHIFT_A) return 0;
        if (L[1] === SHIFT_O) return 1;
        return SECOND.has(L[0]) ? 1 : 0;
      }
    return null;
  }

  // ---- UNGEGN (1972), tables I–V and notes of the 2013 status report ----

  const UN_C = {
    "ក": "k", "ខ": "kh", "គ": "k", "ឃ": "kh", "ង": "ng", "ច": "ch", "ឆ": "chh", "ជ": "ch", "ឈ": "chh", "ញ": "nh",
    "ដ": "d", "ឋ": "th", "ឌ": "d", "ឍ": "th", "ណ": "n", "ត": "t", "ថ": "th", "ទ": "t", "ធ": "th", "ន": "n",
    "ប": "b", "ផ": "ph", "ព": "p", "ភ": "ph", "ម": "m", "យ": "y", "រ": "r", "ល": "l", "វ": "v",
    "ឝ": "s", "ឞ": "s", "ស": "s", "ហ": "h", "ឡ": "l", "អ": "’"
  };
  const UN_I = {
    "ឣ": "â", "ឤ": "a", "ឥ": "ĕ", "ឦ": "ei", "ឧ": "ŏ", "ឨ": "ŏk", "ឩ": "u", "ឪ": "âu", "ឫ": "rœ̆", "ឬ": "rœ", "ឭ": "lœ̆", "ឮ": "lœ",
    "ឯ": "ê", "ឰ": "ai", "ឱ": "aô", "ឲ": "aô", "ឳ": "au"
  };
  const UN_V = {
    "": ["â", "ô"], "ា": ["a", "éa"], "ិ": ["ĕ", "ĭ"], "ី": ["ei", "i"], "ឹ": ["œ̆", "œ̆"], "ឺ": ["œ", "œ"], "ុ": ["ŏ", "ŭ"], "ូ": ["o", "u"],
    "ួ": ["uŏ", "uŏ"], "ើ": ["aeu", "eu"], "ឿ": ["œă", "œă"], "ៀ": ["iĕ", "iĕ"], "េ": ["é", "é"], "ែ": ["ê", "ê"], "ៃ": ["ai", "ey"],
    "ោ": ["aô", "oŭ"], "ៅ": ["au", "ŏu"]
  };
  const UN_N = { "": ["âm", "um"], "ុ": ["om", "ŭm"], "ា": ["ăm", "ŏâm"] };
  const UN_H = { "": ["ăh", "eăh"], "ុ": ["ŏh", "ŭh"], "េ": ["éh", "éh"], "ោ": ["aôh", "ŏăh"] };

  const UNGEGN = { I: UN_I, V: UN_V, N: UN_N, H: UN_H, yuk: ["ă", "eă"], short: ["á", "ó"], sam: ["ă", "oă", "eă"], ang: ["ă", "eă"], samY: ["ăy", "oăy"] };

  // ---- Geographic Department of Cambodia (1995, modified 1997): UNGEGN's consonants, vowels without diacritics.
  // Tables of the UNGEGN report ("Other systems") and of Wikipedia's Romanization of Khmer ----

  const GD = {
    I: {
      "ឣ": "a", "ឤ": "a", "ឥ": "e", "ឦ": "ei", "ឧ": "o", "ឨ": "ok", "ឩ": "ou", "ឪ": "au", "ឫ": "rue", "ឬ": "rueu", "ឭ": "lue", "ឮ": "lueu",
      "ឯ": "ae", "ឰ": "ai", "ឱ": "ao", "ឲ": "ao", "ឳ": "au"
    },
    V: {
      "": ["a", "o"], "ា": ["a", "ea"], "ិ": ["e", "i"], "ី": ["ei", "i"], "ឹ": ["oe", "ue"], "ឺ": ["eu", "ueu"], "ុ": ["o", "u"], "ូ": ["ou", "u"],
      "ួ": ["uo", "uo"], "ើ": ["aeu", "eu"], "ឿ": ["oea", "oea"], "ៀ": ["ie", "ie"], "េ": ["e", "e"], "ែ": ["ae", "eae"], "ៃ": ["ai", "ey"],
      "ោ": ["ao", "ou"], "ៅ": ["au", "ov"]
    },
    N: { "": ["am", "um"], "ុ": ["om", "um"], "ា": ["am", "oam"] },
    H: { "": ["ah", "eah"], "ិ": ["eh", "is"], "ុ": ["oh", "uh"], "េ": ["eh", "eh"], "ោ": ["aoh", "uoh"] },
    yuk: ["ak", "eak"], short: ["a", "o"], sam: ["a", "oa", "ea"], ang: ["a", "ea"], samY: ["ai", "ey"], mute: true
  };

  // Two vowel signs on one cluster are a typing mistake; each is then written in turn.
  const vowelOf = (T, v, s) => T.V[v] ? T.V[v][s] : [...v].map(x => (T.V[x] || [x, x])[s]).join("");

  const T_C = b => UN_C[b] || "";
  function bySound(a, T) {
    const { cl, vowels, series, map } = a;
    let out = "", skip = -1;
    cl.forEach((c, i) => {
      if (i === skip) return;
      // Cambodia's own system leaves out what is not read at the end: ពោធិ៍ is pou, សាន្ត is san.
      if (T.mute && c.kill && i) return;
      if (T.mute && map && i && i === cl.length - 1 && !vowels[i] && c.bases.length > 1) { out += (c.robat ? "r" : "") + T_C(c.bases[0]); return; }
      const last = c.bases.length - 1;
      let cons = "";
      if (!c.indep) c.bases.forEach((b, k) => {
        let r = INDEP.includes(b) ? T.I[b] : UN_C[b];
        if (b === "ប" && (last > 0 && k === 0 || k === 0 && c.shift === SHIFT_A)) r = "p";
        if (b === "ត" && k > 0 && c.bases[k + 1] !== "រ") {
          const read = map && map[i] && splitLetters(map[i].onset).at(-1);
          if (read ? read[0] === "ដ" : i === 0) r = "d";
        }
        cons += r;
      });
      else cons = T.I[c.bases[0]] + c.bases.slice(1).map(b => UN_C[b]).join("");
      if (c.robat) cons = "r" + cons;
      // Word-initial ’ before a vowel may be omitted (note 5), and is.
      if ((i === 0 || map && map[i] && map[i].start) && cons === "’" && vowels[i]) cons = "";
      let vow = "";
      if (c.indep) {
        if (c.nik) vow = "m"; else if (c.vis) vow = "h";
      } else if (T.mute && map && !map[i] && !c.bare && !c.nik && !c.vis && (c.v === "ិ" || c.v === "ុ")) {
        vow = ""; // Not read, and not written in Cambodia's own system: ជាតិ is cheat.
      } else if (vowels[i] || c.kill && c.v) {
        const s = series[i], next = cl[i + 1];
        const final = next && !vowels[i + 1] ? next.bases[0] : "";
        const velar = "កខគឃងហ".includes(final || "-");
        // A few spellings leave out a vowel that the reading has: អ្នក is read នាក់.
        const read = map && map[i], lost = c.bare && read && /^[ាិីឹឺុូួើឿៀេែៃោៅ]$/u.test(read.v) ? read : null;
        if (lost && !splitLetters(lost.onset).some(x => x[0] === "អ")) cons = cons.replace("’", "");
        if (lost) vow = lost.v === "ា" && lost.ban ? (s ? T.sam[velar ? 2 : 1] : T.sam[0]) : vowelOf(T, lost.v, s);
        else if (T.mute && c.bare && read && read.v === "័" && s) vow = T.sam[velar ? 2 : 1]; // រត្ន is roat
        else if (c.sam && final === "យ" && next.bases.length === 1) { vow = T.samY[s]; skip = i + 1; }
        else if (c.nik && c.v === "ា" && final === "ង") vow = T.ang[s] + "n";
        else if (c.nik) vow = T.N[c.v] ? T.N[c.v][s] : vowelOf(T, c.v, s) + "m";
        else if (c.vis) vow = T.H[c.v] ? T.H[c.v][s] : vowelOf(T, c.v, s) + "h";
        else if (c.yuk) vow = c.v ? vowelOf(T, c.v, s) : T.yuk[s];
        else if (c.sam || (c.v === "ា" && next && next.ban)) vow = s ? T.sam[velar ? 2 : 1] : T.sam[0];
        else if (!c.v && next && next.ban) vow = T.short[s];
        else vow = vowelOf(T, c.v, s);
      }
      if (c.nik && c.v === "ា" && vow.endsWith("n")) vow = vow.slice(0, -1);
      // A compound whose reading is written in several words is romanized in as many.
      out += (i && map && map[i] && map[i].start ? " " : "") + cons + vow;
    });
    return out.normalize("NFC");
  }

  const ungegn = a => bySound(a, UNGEGN), geographic = a => bySound(a, GD);

  // ---- ALA-LC (2013) ----

  const LC_C = {
    "ក": "k", "ខ": "kh", "គ": "g", "ឃ": "gh", "ង": "ng", "ច": "c", "ឆ": "ch", "ជ": "j", "ឈ": "jh", "ញ": "ñ",
    "ដ": "ṭ", "ឋ": "ṭh", "ឌ": "ḍ", "ឍ": "ḍh", "ណ": "ṇ", "ត": "t", "ថ": "th", "ទ": "d", "ធ": "dh", "ន": "n",
    "ប": "p", "ផ": "ph", "ព": "b", "ភ": "bh", "ម": "m", "យ": "y", "រ": "r", "ល": "l", "វ": "v",
    "ឝ": "ś", "ឞ": "ṣ", "ស": "s", "ហ": "h", "ឡ": "ḷ", "អ": "ʻ"
  };
  const LC_I = {
    "ឣ": "a", "ឤ": "ā", "ឥ": "i", "ឦ": "ī", "ឧ": "u", "ឨ": "uk", "ឩ": "ū", "ឪ": "ýu", "ឫ": "ṛ", "ឬ": "ṝ", "ឭ": "ḷ", "ឮ": "ḹ",
    "ឯ": "ae", "ឰ": "ai", "ឱ": "o", "ឲ": "o", "ឳ": "au"
  };
  const LC_V = {
    "": "a", "ា": "ā", "ិ": "i", "ី": "ī", "ឹ": "ẏ", "ឺ": "ȳ", "ុ": "u", "ូ": "ū", "ួ": "ua", "ើ": "oe", "ឿ": "ẏa", "ៀ": "ia",
    "េ": "e", "ែ": "ae", "ៃ": "ai", "ោ": "o", "ៅ": "au"
  };

  function alalc(a) {
    const { cl, vowels, map } = a;
    let out = "", tail = "";
    cl.forEach((c, i) => {
      const next = cl[i + 1];
      let s = c.bases.map(b => LC_I[b] || LC_C[b]).join("");
      if (c.robat) s = "r" + s;
      if (c.shift) s += c.shift === SHIFT_A ? "ʺ" : "ʹ";
      if (!c.indep && (c.v || vowels[i])) {
        let v = LC_V[c.v] ?? [...c.v].map(x => LC_V[x] || x).join("");
        if (c.vis && c.v === "ោ") v = "oa";
        if (c.sam) v = "ă";
        else if (c.yuk) v = (v + "\u0300");
        else if (next && next.ban && (c.v === "" || c.v === "ា")) v = c.v ? "â" : "á";
        s += v;
      }
      if (c.nik) s += "ṃ";
      if (c.vis) s += "ḥ";
      if (c.kill) tail += "˚";
      if (c.virama) tail += "˙";
      if (c.kakabat) tail += "ʼ";
      if (c.ahsda) tail += "ʻ";
      if (i && map && map[i] && map[i].start) { out += tail + " "; tail = ""; }
      out += s;
    });
    return (out + tail).normalize("NFC");
  }

  // ---- Guessed respelling, for words without a dictionary reading ----

  const RE_INITIAL = /^(?:[កខគឃចឆជឈតថទធបផពភសអហមលដ])(?:[ងញណនមយរលវសអដតបពកគជចទថឋហ])$/u;

  function respell(word) {
    const cl = parse(word);
    if (!cl) return null;
    const f = guessVowels(cl);
    const syl = [];
    const live = cl.filter((c, i) => f[i] || !c.kill);
    for (let i = 0; i < cl.length; i++) {
      const c = cl[i];
      if (c.kill) continue;
      const prev = syl.at(-1);
      let bases = c.bases.slice();
      if (!f[i]) {
        if (prev && !prev.final) {
          prev.final = c.robat ? "រ" : bases[0];
          prev.ban = c.ban;
          prev.heavy = bases.length > 1 || c.robat;
        }
        continue;
      }
      // Final ិ and ុ are silent after a long vowel: ជាតិ, ហេតុ.
      if (i === cl.length - 1 && i > 0 && bases.length === 1 && (c.v === "ិ" || c.v === "ុ") && !c.nik && !c.vis && !c.yuk &&
          prev && !prev.final && LONG.has(prev.v)) { prev.final = bases[0]; continue; }
      if (bases.length > 1 && prev && !prev.final && !prev.closed && !c.indep &&
          !(LONG.has(prev.v) && RE_INITIAL.test(bases.slice(0, 2).join("")))) prev.final = bases.shift(), prev.heavy = prev.bare;
      let onset, v = c.v;
      if (c.indep) { [onset, v] = INDEP_AS[c.bases[0]]; if (bases.length > 1) { syl.push({ onset, v, final: bases[1], bare: false }); continue; } }
      else {
        onset = bases.join(J);
        if (c.shift) onset += c.shift;
      }
      const s = { onset, v, final: "", bare: c.bare, closed: c.nik || c.vis || c.yuk };
      if (c.bases[0] === "ឨ") s.final = "ក";
      if (c.nik) s.v += "ំ"; if (c.vis) s.v += "ះ"; if (c.yuk) s.v += "ៈ"; if (c.sam) s.v += "័"; if (c.ahsda) s.v += "៏";
      // A sonorant takes the first series after a first-series syllable: សមុទ្រ is read សៈម៉ុទ.
      if (prev && !c.shift && prev.series === 0 && bases.every(b => "ងញនមយរលវ".includes(b)) && prev.bare && !c.indep) { s.onset += SHIFT_A; s.series = 0; }
      else s.series = onsetSeries(splitLetters(s.onset));
      syl.push(s);
    }
    syl.forEach((s, i) => {
      if (!s.bare) return;
      if (s.final) { if (s.heavy && !("ងម".includes(s.final) || ("ញណន".includes(s.final) && s.series === 0))) s.v = "័"; else if (s.heavy) s.ban = true; }
      else if (syl.length > 2 || i > 0) s.v = "ៈ";
    });
    return syl.map(s => s.onset + s.v + s.final + (s.ban ? "់" : "")).join("-");
  }

  root.KhmerSpelling = { normalize, parse, analyzeWord, align, syllablesOf, ungegn, geographic, alalc, respell, seriesOf, onsetSeries, splitLetters, soundClass, SECOND, INDEP_AS };
})(typeof globalThis !== "undefined" ? globalThis : this);
