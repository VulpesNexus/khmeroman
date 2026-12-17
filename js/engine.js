/*
 * Splits Khmer text into words, finds a reading for each, and writes every romanization.
 * Needs phonetic.js and spelling.js. Dictionaries register themselves through KhmerRomanizer.addDictionary.
 */
(function (root) {
  "use strict";
  const P = root.KhmerPhonetic, S = root.KhmerSpelling, G = root.KhmerSigns;
  const WIKI = "https://en.wikipedia.org/wiki/Romanization_of_Khmer";
  const SYSTEMS = [
    { id: "wiktionary", name: "Wiktionary", short: "Wikt", url: "https://en.wiktionary.org/wiki/Wiktionary:Khmer_romanization" },
    { id: "ipa", name: "IPA", short: "IPA", url: "https://en.wikipedia.org/wiki/International_Phonetic_Alphabet", wrap: "/" },
    { id: "ungegn", name: "UNGEGN", short: "UN", url: WIKI + "#UNGEGN" },
    { id: "geographic", name: "Geographic Department", short: "Geo", url: WIKI + "#Geographic_Department" },
    { id: "alalc", name: "ALA-LC", short: "ALA", url: WIKI + "#ALA-LC_Romanization_Tables" }
  ];
  const UNSEEN = 0.2;          // count given to a dictionary word no frequency is known for
  const UNKNOWN_CLUSTER = 16;  // cost of a written cluster no dictionary word covers

  // words: Map word -> { r: [respellings], src, n }
  const words = new Map();
  const sources = [];
  let total = 1, longest = 1;

  // text: one word per line, "word<TAB>respelling|respelling<TAB>count"; the last two may be missing.
  // "=" stands for the word itself, "*" for a reading identical to the one the rules give.
  function addDictionary(info, text) {
    sources.push(info);
    for (const line of text.split("\n")) {
      if (!line) continue;
      const [w, r = "", n = ""] = line.split("\t");
      let e = words.get(w);
      twins.clear();
      if (!e) words.set(w, e = { r: null, src: null, n: 0, lists: 0 });
      e.lists++;
      if (n) { e.n += +n; total += +n; }
      if (r && (!e.r || info.rank < e.rank)) { e.r = r; e.src = info.id; e.rank = info.rank; }
      if (w.length > longest) longest = w.length;
    }
  }
  // ្ដ and ្ត look the same in print and are typed for each other: វត្ដ is វត្ត.
  const twins = new Map(), fold = w => w.replaceAll("\u17D2ដ", "\u17D2ត");
  function entryOf(word) {
    const e = words.get(word);
    if (e && e.r || !word.includes("\u17D2")) return e;
    if (!twins.size) for (const [w, x] of words) if (w.includes("\u17D2") && (x.r || !twins.has(fold(w)))) twins.set(fold(w), x);
    return twins.get(fold(word)) || e;
  }
  function readingsOf(word) {
    const e = entryOf(word);
    if (!e || !e.r) return null;
    return e.r.split("|").map(x => x === "=" ? word : x === "*" ? S.respell(word) : x).filter(Boolean);
  }

  // ---- Personal names: lemma -> usual spellings, the most frequent first ----
  const names = new Map();
  const TITLES = new Set(["លោក", "លោកស្រី", "អ្នកស្រី", "កញ្ញា", "ឈ្មោះ", "ឯកឧត្តម", "ឯកឧត្ដម", "សម្តេច", "សម្ដេច", "លោកជំទាវ", "ឧកញ៉ា", "អ្នកឧកញ៉ា", "បណ្ឌិត", "អ្នកនាង", "នាង", "បង", "ពូ", "មីង", "អ៊ំ", "ព្រះបាទ"]);
  const FREQUENT = 1000; // uses in the Chuon Nath definitions from which a word is taken for itself: ជា, មាន
  function addNames(info, text) {
    sources.push(info);
    for (const line of text.split("\n")) { const [w, s] = line.split("\t"); names.set(w, s.split("|")); if (w.length > longest) longest = w.length; }
  }
  const namesOf = lemma => names.get(lemma) || [];
  // 2: only ever a name; 1: also an ordinary word; 0: no name, or a word too frequent to be taken for one.
  function nameWeight(t) {
    if (t.type !== "word" || !names.has(t.text) || TITLES.has(t.text)) return 0;
    const a = articleOf(t.text);
    if (!a || !a.senses.length) return 2;
    if (a.senses.every(([p, g]) => p === "name" && g.some(x => /name/u.test(x)))) return 2;
    return (entryOf(t.text)?.n || 0) >= FREQUENT ? 0 : 1;
  }
  // A lemma nothing is known of, next to a name, is most likely the rest of it.
  const isUnknown = t => t.type === "word" && !names.has(t.text) && !TITLES.has(t.text) && !articleOf(t.text) && !entryOf(t.text)?.n;
  // Runs of lemmas that the context shows to be a person's name: each an array of token indexes.
  function findNames(tokens) {
    const t = tokens.map((x, i) => ({ x, i })).filter(y => y.x.type !== "space" || y.x.text.includes("\n")), out = [];
    // លោក + ស្រី and អ្នក + ស្រី are titles in two lemmas.
    const isTitle = k => k >= 0 && (TITLES.has(t[k].x.text) || t[k].x.text === "ស្រី" && k > 0 && ["លោក", "អ្នក"].includes(t[k - 1].x.text));
    for (let k = 0; k < t.length; k++) {
      if (isTitle(k) || k && t[k - 1].x.text === "ខែ") continue;
      let titled = isTitle(k - 1), start = k;
      // Spaces stand between names, not between words, so an ordinary word set apart after a title is a surname: កញ្ញា ជន ហ៊ុយ.
      const apart = j => j > 0 && tokens[t[j].i - 1]?.type === "space";
      if (!titled && k > 1 && isTitle(k - 2) && t[k - 1].x.type === "word" && apart(k - 1) && apart(k)) { titled = true; start = k - 1; }
      let e = k, best = 0;
      // Right after a title, even a frequent word opens a name when another name follows: លោក ជា ស៊ីម.
      if (titled && t[k].x.type === "word" && names.has(t[k].x.text) && t[k + 1] && nameWeight(t[k + 1].x)) e++;
      for (; e < t.length && !isTitle(e) && (nameWeight(t[e].x) || isUnknown(t[e].x)); e++) best = Math.max(best, nameWeight(t[e].x));
      if (e > k && best && (titled || best === 2)) out.push(t.slice(start, e).map(y => y.i));
      if (e > k) k = e - 1;
    }
    // A line that holds nothing but parts of a name is one, even when each is also a word: ស្រី សុខ.
    for (let k = 0; k < t.length;) {
      let e = k;
      while (e < t.length && t[e].x.type === "word" && names.has(t[e].x.text)) e++;
      const ends = j => j < 0 || j >= t.length || t[j].x.type === "space";
      if (e > k && e - k <= 4 && ends(k - 1) && ends(e) && !out.some(p => p.some(i => i >= t[k].i && i <= t[e - 1].i))) out.push(t.slice(k, e).map(y => y.i));
      k = Math.max(e, k + 1);
    }
    return out.sort((a, b) => a[0] - b[0]);
  }
  // { text, sure }: the usual spelling, or the Geographic Department's for a part that is in no list.
  function nameOf(t) {
    const s = names.get(t.text);
    if (s) return { text: s[0], sure: true };
    const g = (t.out.geographic || t.text).replace(/[ ’]/gu, "");
    return { text: g.charAt(0).toUpperCase() + g.slice(1), sure: false };
  }

  // What the English Wiktionary says of a lemma: { title, senses: [[part of speech, [sense]]] }, or null without an article.
  const articles = new Map();
  function addMeanings(text) {
    for (const line of text.split("\n")) { const [w, title, senses] = line.split("\t"); articles.set(w, [title || w, senses]); }
  }
  function articleOf(lemma) {
    const a = articles.get(lemma) || articles.get(fold(lemma));
    if (!a) return null;
    return { title: a[0], url: "https://en.wiktionary.org/wiki/" + encodeURIComponent(a[0]) + "#Khmer",
      senses: a[1] ? a[1].split("|").map(x => { const k = x.indexOf(":"); return [x.slice(0, k), x.slice(k + 1).split("\x01")]; }) : [] };
  }

  // An entry found online: kept for this visit only.
  function learn({ lemma, title, readings, senses }) {
    articles.set(lemma, [title, senses.map(([p, g]) => p + ":" + g.map(x => x.replaceAll("|", "/")).join("\x01")).join("|")]);
    if (!readings.length) return;
    const e = words.get(lemma) || { n: 0, lists: 1 };
    twins.clear();
    words.set(lemma, Object.assign(e, { r: readings.join("|"), src: "wiktionary", rank: 1 }));
    if (lemma.length > longest) longest = lemma.length;
  }

  const fixes = { words: new Map(), splits: new Map() };
  function setCorrections(c) {
    fixes.words = new Map(Object.entries(c.words || {}).map(([w, r]) => [S.normalize(w), r]));
    fixes.splits = new Map(Object.entries(c.splits || {}).map(([w, p]) => [S.normalize(w), p.map(S.normalize)]));
    for (const w of [...fixes.words.keys(), ...fixes.splits.keys()]) if (w.length > longest) longest = w.length;
  }

  function costOf(word, clusters) {
    if (fixes.words.has(word) || fixes.splits.has(word)) return 0.5;
    const e = entryOf(word);
    if (!e) return Infinity;
    let c = Math.log(total / (e.n || UNSEEN * e.lists));
    // A lone letter is seldom a word, and its count comes mostly from abbreviations.
    // ស, "white", is the one that does stand alone.
    if (word.length === 1 && word < "\u17A3") c += word === "ស" ? 6 : UNKNOWN_CLUSTER;
    else if (clusters === 1 && !e.n) c += 6;
    return c;
  }

  // One unbroken run of Khmer letters -> [{ text, known }]. With "parts", only words with a reading count, and not the run itself.
  function segment(run, parts = false) {
    // A name written apart is one lemma, whatever words it could be cut into.
    if (!parts && names.has(run) && !fixes.splits.has(run)) return [{ text: run, known: true }];
    const cl = splitClusters(run), n = cl.length;
    const pos = [0];
    cl.forEach(c => pos.push(pos.at(-1) + c.length));
    const best = new Float64Array(n + 1).fill(Infinity), from = new Int32Array(n + 1), known = new Uint8Array(n + 1);
    best[0] = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j <= n && pos[j] - pos[i] <= longest; j++) {
        const w = run.slice(pos[i], pos[j]);
        if (parts && (w === run || j - i < 2 && !/[ាិីឹឺុូួើឿៀេែៃោៅំះ]/u.test(w) || !entryOf(w)?.r)) continue;
        const c = best[i] + costOf(w, j - i);
        if (c < best[j]) { best[j] = c; from[j] = i; known[j] = 1; }
      }
      const u = best[i] + UNKNOWN_CLUSTER;
      if (u < best[i + 1]) { best[i + 1] = u; from[i + 1] = i; known[i + 1] = 0; }
    }
    const out = [];
    for (let j = n; j > 0; j = from[j]) out.unshift({ text: run.slice(pos[from[j]], pos[j]), known: !!known[j] });
    // Neighboring unknown clusters form one word.
    return out.reduce((a, t) => {
      const p = a.at(-1);
      const cut = fixes.splits.get(t.text);
      // A split wins over a reading typed for the whole, which is kept in case the parts are joined again.
      if (cut && fixes.words.get(t.text) !== "") cut.forEach((x, k) => a.push({ text: x, known: true, cut: { whole: t.text, k } }));
      else if (p && !p.cut && !t.known && (!p.known || /^[\u1780-\u17A2](?:\u17D2[\u1780-\u17A2])*់?$/u.test(t.text))) {
        // A consonant left over without a vowel closes the word before it: សុក្រ + ម is one unknown word.
        p.text += t.text;
        p.known = false;
      }
      else a.push(t);
      return a;
    }, []);
  }
  function splitClusters(run) {
    return run.match(/[\u1780-\u17B3][\u17C9\u17CA]?(?:\u17D2[\u1780-\u17B3][\u17C9\u17CA]?)*[\u17B6-\u17D1\u17DD]*|[^]/gu) || [];
  }

  // Wiktionary's module has no rule for a few spellings and would leave Khmer letters in its output or give up.
  // They are put in a form it reads: ៀះ as ៀ + final h, ស្រ៊ as ស៊្រ, and a shifter that changes nothing is dropped.
  function readable(r) {
    return r.replace(/([ា-ៅ])\1+/gu, "$1").replace(/([ាីឺូួឿៀៃៅ])ះ/gu, "$1ហ").replace(/([ាិីឹឺុូួើឿៀេែៃោៅ])ៈ/gu, "$1")
      .replace(/([សហបអ])((?:\u17D2[\u1780-\u17A2])+)៊/gu, "$1៊$2")
      .replace(/([\u1780-\u17A2])៊/gu, (m, c) => "សហបអ".includes(c) ? m : c)
      .replace(/([\u1780-\u17A2])៉/gu, (m, c) => "ងញនបមយរលវ".includes(c) ? m : c);
  }
  function sound(r, mode) {
    const direct = P.convert(r, mode);
    if (direct && !/[\u1780-\u17FF]/u.test(direct)) return direct;
    const again = P.convert(readable(r), mode);
    return again && !/[\u1780-\u17FF]/u.test(again) ? again : null;
  }

  const cache = new Map();
  function readWord(word, respelling) {
    const key = word + "\t" + respelling;
    if (cache.has(key)) return cache.get(key);
    const a = S.analyzeWord(word, respelling);
    const out = {
      wiktionary: respelling ? sound(respelling, "tc") : null,
      ipa: (respelling && sound(respelling, "ipa") || "").replace(/^\.|\.$/g, "") || null,
      ungegn: a && S.ungegn(a),
      geographic: a && S.geographic(a),
      alalc: a && S.alalc(a)
    };
    if (cache.size > 20000) cache.clear();
    cache.set(key, out);
    return out;
  }

  function makeWord(text, known) {
    const fix = fixes.words.get(text);
    const listed = readingsOf(text);
    let readings = listed || [], source = listed ? entryOf(text).src : "rules";
    if (fix) { readings = [fix, ...readings.filter(r => r !== fix)]; source = "user"; }
    // A listed compound without a reading borrows those of its parts.
    if (!readings.length) {
      const p = segment(text, true);
      if (p.length > 1 && p.every(x => x.known)) { readings = [p.map(x => readingsOf(x.text)[0]).join(" ")]; source = "parts"; }
    }
    // The rules stand in when a dictionary reading cannot be converted.
    if (!readings.length || readWord(text, readings[0]).ipa === null) {
      const g = S.respell(text);
      readings = g && readWord(text, g).ipa !== null ? [g] : [];
      source = "rules";
    }
    return { type: "word", text, known, source, readings, out: readWord(text, readings[0] || "") };
  }

  const DIGITS = /[\u17E0-\u17E9\u17F0-\u17F9]/gu;
  // The letters and signs of one run, where a subscript sign counts only with its letter; everything else is handled apart.
  const RE_TOKEN = new RegExp([
    "(?<run>[\\u1780-\\u17B3](?:\\u17D2?[\\u1780-\\u17B3]|[\\u17B6-\\u17D1\\u17D3\\u17DD])*)", "(?<etc>។ល។|។បេ។)", "(?<digits>[\\u17E0-\\u17E9]+|[\\u17F0-\\u17F9]+)",
    "(?<repeat>ៗ)", "(?<space>\\s+)", "(?<zero>\\u200B+)", "(?<vowel>[\\u17B6-\\u17C5]+[\\u17C6-\\u17C8]?|[\\u17C6-\\u17C8])", "(?<other>[^])"].join("|"), "gu");
  const STOPS = new Set(["។", "៕", "៖"]);

  // A vowel sign by itself is read as on the first consonant of each series: ិ is e or i.
  function readVowel(sign) {
    const [a, o] = ["អ", "អ៊"].map(c => readWord(c + sign, c + sign)), out = {};
    for (const { id, wrap } of SYSTEMS) {
      const [x, y] = [a[id], o[id]].map(v => v && v.replace(/^[ʔʼ’ʻ]ʹ?/u, ""));
      if (!x) return null;
      out[id] = id === "alalc" || x === y || !y ? x : x + (wrap ? `${wrap} ~ ${wrap}` : " ~ ") + y;
    }
    return out;
  }

  function romanize(input) {
    const tokens = [];
    const text = S.normalize(input);
    for (const m of text.matchAll(RE_TOKEN)) {
      const g = m.groups, t = m[0];
      if (g.run) for (const w of segment(t)) tokens.push({ ...makeWord(w.text, w.known), cut: w.cut });
      else if (g.etc) tokens.push({ type: "mark", text: t, same: G.become(t), spaced: true });
      else if (g.digits) tokens.push({ type: "number", text: t, same: t.replace(DIGITS, d => d.codePointAt(0) & 15) });
      else if (g.repeat) {
        const prev = tokens.filter(x => x.type !== "space").at(-1);
        tokens.push(prev && prev.type === "word" ? { ...prev, type: "repeat", text: "ៗ", of: prev.text } : { type: "mark", text: "ៗ", same: "" });
      } else if (g.space) tokens.push({ type: "space", text: t });
      else if (g.zero) continue;
      else if (g.vowel) {
        const out = readVowel(t);
        tokens.push(out ? { type: "sign", text: t, out } : { type: "other", text: t, same: "" });
      } else {
        const p = tokens.at(-1), same = G.become(t);
        if (same !== undefined) tokens.push({ type: STOPS.has(t) ? "mark" : "other", text: t, same });
        else if (p && p.type === "other" && /[\p{L}\p{N}\p{M}]/u.test(t) && /[\p{L}\p{N}\p{M}]$/u.test(p.text) && !G.SIGNS[p.text]) { p.text += t; p.same = p.text; }
        else tokens.push({ type: "other", text: t, same: t });
      }
    }
    return tokens;
  }

  // One system's running text as parts: { s, i } for a lemma (i is its token), { s, gap: true } for the space between
  // two lemmas, { s } for anything else. Between two tokens that are not lemmas the source's own spacing is kept (3.5,
  // e-mail); a space is added only where a romanized lemma would touch something else. IPA is put between slashes,
  // one pair for each run of lemmas, so that digits and punctuation stay outside.
  function partsFor(tokens, system) {
    const wrap = SYSTEMS.find(x => x.id === system).wrap || "", out = [];
    let prev = null, spaced = false;
    const close = () => { if (wrap && prev && prev.word) out.push({ s: wrap }); };
    tokens.forEach((t, i) => {
      if (t.type === "space") {
        if (t.text.includes("\n")) { close(); out.push({ s: t.text.replace(/[^\n]/g, "") }); prev = null; spaced = false; }
        else spaced = true;
        return;
      }
      let s = t.out ? t.out[system] ?? t.text : t.same;
      if (!s) return;
      // A sign by itself has its own slashes: its two readings do not belong to the run of lemmas.
      if (t.type === "sign") s = wrap + s + wrap;
      const word = t.type !== "sign" && !!t.out && !!t.out[system];
      const stop = t.type === "mark" && !t.spaced, closes = t.text !== "ៜ" && (stop || /^[)\]}»”’!?.,;:…%]$/u.test(s)), both = (wrap ? /^[-'"]$/u : /^[-/'"]$/u).test(s) || t.text === "ៜ";
      let gap = spaced;
      if (prev && (prev.word || t.out || prev.stop)) {
        if (closes && (!spaced || stop || prev.word)) gap = false;
        else if (!spaced) gap = !(prev.opens || prev.both || both);
      }
      if (t.text === "៛" && prev && !prev.opens) gap = true;
      if (prev && prev.word && !word) close();
      if (prev && gap) out.push(prev.word && word ? { s: " ", gap: true } : { s: " " });
      if (wrap && word && !(prev && prev.word)) out.push({ s: wrap });
      out.push(t.out ? { s, i } : { s });
      spaced = false;
      prev = { word, stop, both, opens: /^[([{«“‘¿¡]$/u.test(s) };
    });
    close();
    return out;
  }
  const lineFor = (tokens, system) => partsFor(tokens, system).map(p => p.s).join("");

  root.KhmerRomanizer = { SYSTEMS, addDictionary, addNames, namesOf, nameOf, findNames, addMeanings, articleOf, learn, sources, words, readingsOf, setCorrections, romanize, partsFor, lineFor, segment, readWord, splitClusters, normalize: S.normalize, respell: S.respell };
})(typeof globalThis !== "undefined" ? globalThis : this);
