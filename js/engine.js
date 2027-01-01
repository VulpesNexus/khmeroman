/*
 * Splits Khmer text into words, finds a reading for each, and writes every romanization.
 * Needs phonetic.js and spelling.js. Dictionaries register themselves through KhmerRomanizer.addDictionary.
 */
(function (root) {
  "use strict";
  const P = root.KhmerPhonetic, S = root.KhmerSpelling, G = root.KhmerSigns;
  const WIKI = "https://en.wikipedia.org/wiki/Romanization_of_Khmer";
  const SYSTEMS = [
    { id: "ungegn", name: "UNGEGN", short: "UN", url: WIKI + "#UNGEGN" },
    { id: "geographic", name: "Geographic Department", short: "Geo", url: WIKI + "#Geographic_Department" },
    { id: "alalc", name: "ALA-LC", short: "ALA", url: WIKI + "#ALA-LC_Romanization_Tables" },
    { id: "wiktionary", name: "Wiktionary", short: "Wikt", url: "https://en.wiktionary.org/wiki/Wiktionary:Khmer_romanization" },
    { id: "ipa", name: "IPA", short: "IPA", url: "https://en.wikipedia.org/wiki/International_Phonetic_Alphabet", wrap: "/" }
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
  // ្ដ and ្ត look the same in print and are typed for each other: វត្ដ is វត្ត. A spelling without a reading of its own
  // is read from the listed one.
  const twins = new Map(), fold = w => w.replaceAll("\u17D2ដ", "\u17D2ត");
  function twinOf(word) {
    const e = words.get(word);
    if (e && e.r || !word.includes("\u17D2")) return word;
    if (!twins.size) for (const [w, x] of words) if (w.includes("\u17D2") && (x.r || !twins.has(fold(w)))) twins.set(fold(w), w);
    return twins.get(fold(word)) || word;
  }
  const entryOf = word => words.get(twinOf(word));
  // An unlisted spelling also sounds as the listed one: ក្តាម is ក្ដាម, kdaam. What only one list has may be a foreign
  // name spelled by ear, and stays as typed, but not after ក, where every list says d.
  function headwordOf(word) {
    const head = twinOf(word);
    return head !== word && !words.has(word) && (words.get(head).lists > 1 || word.startsWith("ក\u17D2ត")) ? head : word;
  }
  // A subscript ត is said d under the first letter of a word, but for loans with ស្ត, and under ណ. The editors of
  // Wiktionary respell such entries with ដ; this stands in where one did not, and for words no list has.
  const heard = w => w.replace(/^([^ស])\u17D2ត(?!\u17D2)/u, "$1\u17D2ដ").replace(/ណ\u17D2ត(?!\u17D2)/gu, "ណ\u17D2ដ");

  // What data/reviewed.js holds: words that belong to another entry, and notes the rules below would misread.
  const forms = new Map(), notes = new Map();
  function addReviewed(x) {
    for (const [w, head, form, gloss] of x.forms) forms.set(w, { head, form, gloss });
    for (const [w, readings] of x.notes) notes.set(w, readings);
  }

  // "stored" gives the entry as the data files have it, for whoever builds on them.
  function readingsOf(word, { stored = false } = {}) {
    const e = stored ? words.get(word) : entryOf(word);
    if (!e || !e.r) return null;
    const head = stored ? word : headwordOf(word), chuon = e.src === "chuon-nath";
    if (!stored && chuon && notes.get(word)) return notes.get(word);
    return e.r.split("|").map(x => x === "=" ? head : x === "*" ? S.respell(head) : x).filter(Boolean).map(r =>
      stored ? r : e.src === "wiktionary" && r === head ? heard(r)
        // The dictionary writes the sign ៉ as it looks under ័, like a ុ. A note under review is left unread.
        : chuon && !notes.has(word) ? r.replaceAll("ុ័", "៉័") : r);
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
    const a = articleOf(t.text, { stored: true });
    if (!a || !a.senses.length) return 2;
    if (a.senses.every(([p, g]) => p === "name" && g.some(x => /name/u.test(x)))) return 2;
    return (entryOf(t.text)?.n || 0) >= FREQUENT ? 0 : 1;
  }
  // A lemma nothing is known of, next to a name, is most likely the rest of it.
  const isUnknown = t => t.type === "word" && !names.has(t.text) && !TITLES.has(t.text) && !articleOf(t.text, { stored: true }) && !entryOf(t.text)?.n;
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
  // A reviewed form of another word gives that word's article, with "form" saying what it is to it; an article or a name
  // of its own comes first. "stored" leaves out both that and the other spelling of ្ដ, and so says whether to look online.
  const articles = new Map(), spelled = new Map();
  function addMeanings(text) {
    for (const line of text.split("\n")) { const [w, title, senses] = line.split("\t"); articles.set(w, [title || w, senses]); }
    spelled.clear();
  }
  function articleOf(lemma, { stored = false } = {}) {
    let a = articles.get(lemma) || articles.get(fold(lemma));
    if (!a && !stored && !names.has(lemma)) {
      const f = forms.get(lemma), of = f && articleOf(f.head, { stored: true });
      if (of) return { ...of, form: f.form, senses: f.gloss ? [[of.senses[0]?.[0] || "", [f.gloss]]] : of.senses };
      if (!spelled.size) for (const w of articles.keys()) if (w.includes("\u17D2ដ")) spelled.set(fold(w), w);
      if (!words.has(lemma)) a = articles.get(spelled.get(fold(lemma)));
    }
    if (!a) return null;
    return { title: a[0], url: "https://en.wiktionary.org/wiki/" + encodeURIComponent(a[0]) + "#Khmer",
      senses: a[1] ? a[1].split("|").map(x => { const k = x.indexOf(":"); return [x.slice(0, k), x.slice(k + 1).split("\x01")]; }) : [] };
  }

  // An entry found online: kept for this visit only.
  function learn({ lemma, title, readings, senses }) {
    // An entry that came without its meanings keeps those already here.
    articles.set(lemma, [title, senses.length ? senses.map(([p, g]) => p + ":" + g.map(x => x.replaceAll("|", "/")).join("\x01")).join("|") : articles.get(lemma)?.[1] || ""]);
    spelled.clear();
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
    // A split wins over a reading typed for the whole, which is kept in case the parts are joined again.
    const cutOf = t => fixes.words.get(t.text) !== "" && fixes.splits.get(t.text);
    const a = [];
    for (let i = 0; i < out.length;) {
      const t = out[i], cut = cutOf(t);
      if (cut) { cut.forEach((x, k) => a.push({ text: x, known: true, cut: { whole: t.text, k } })); i++; continue; }
      if (t.known) { a.push(t); i++; continue; }
      let e = i;
      while (e < out.length && !out[e].known && !cutOf(out[e])) e++;
      gather(out.slice(i, e).map(x => x.text), a);
      i = e;
    }
    return a;
  }
  // What no dictionary knows, between two words that one does: clusters -> lemmas, added to "a".
  // Clusters written with a vowel sign or a stack form one unknown word, with the one or two bare consonants that open,
  // link, or close it: អា + ដ + ម is one word. Letters with nothing of the kind to belong to are letters being listed,
  // as in an alphabet or an acronym read out, and each stays by itself.
  const BARE = /^[\u1780-\u17B3]$/u, CLOSING = /^[\u1780-\u17A2](?:\u17D2[\u1780-\u17A2])*់?$/u;
  function gather(cl, a) {
    // A lemma the corrections name is taken as typed, and nothing is added to it.
    const last = a.at(-1), before = last && !last.cut && !fixes.words.has(last.text) ? last : null;
    let word = null;   // the unknown word being built
    // A cluster without a vowel closes the word before it: សុក្រ + ម, and so do two bare consonants after a word that is not bare itself.
    const adopt = () => { before.known = false; word = before; };
    for (let k = 0; k < cl.length;) {
      if (!BARE.test(cl[k])) {
        if (!word && !k && before && !before.cut && CLOSING.test(cl[k])) adopt();
        if (word) word.text += cl[k]; else a.push(word = { text: cl[k], known: false });
        k++;
        continue;
      }
      let m = k;
      while (m < cl.length && BARE.test(cl[m])) m++;
      const letters = cl.slice(k, m), few = letters.length <= 2, consonants = letters.every(x => x < "\u17A3");
      if (!word && !k && few && consonants && before && !before.cut && !BARE.test(before.text) && /[^\u1780-\u17B3]/u.test(before.text)) adopt();
      if (word && few && consonants) word.text += letters.join("");
      else if (m < cl.length && (few && consonants || letters.length === 1)) a.push(word = { text: letters.join(""), known: false });
      else { for (const x of letters) a.push({ text: x, known: false }); word = null; }
      k = m;
    }
  }
  const VOWELS = "ាិីឹឺុូួើឿៀេែៃោៅ", TAIL = "ំះៈ់៌៍៎៏័៑៝";
  // Where the written cluster that starts at i ends: a letter, at most two subscripts, a shifter, one vowel sign (two with ុ), and at
  // most two other signs, none of them twice. Normalized text has them in this order. Whatever is piled on beyond that
  // belongs to no cluster of Khmer, and is left for the caller to show as signs standing alone.
  function clusterEnd(s, i) {
    const letter = k => s.charCodeAt(k) >= 0x1780 && s.charCodeAt(k) <= 0x17B3;
    if (!letter(i)) return i;
    let j = i + 1, seen = "";
    for (let n = 0; n < 2 && s[j] === "\u17D2" && letter(j + 1); n++) j += 2;
    if (s[j] === "៉" || s[j] === "៊") j++;
    // ុ is also typed with a second vowel in place of a shifter: សុី for ស៊ី.
    if (j < s.length && VOWELS.includes(s[j])) { j++; if (j < s.length && VOWELS.includes(s[j]) && s[j] !== s[j - 1] && (s[j] === "ុ" || s[j - 1] === "ុ")) j++; }
    while (seen.length < 2 && j < s.length && TAIL.includes(s[j]) && !seen.includes(s[j])) seen += s[j++];
    return j;
  }
  function splitClusters(run) {
    const out = [];
    for (let i = 0; i < run.length;) { const j = Math.max(clusterEnd(run, i), i + (run.codePointAt(i) > 0xFFFF ? 2 : 1)); out.push(run.slice(i, j)); i = j; }
    return out;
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
    // UNGEGN and the Geographic Department go by the spelling the sound was taken from; ALA-LC writes the letters typed.
    const head = headwordOf(word), said = head !== word && readingsOf(word)?.includes(respelling) ? head : word;
    const key = word + "\t" + respelling + "\t" + said;
    if (cache.has(key)) return cache.get(key);
    const a = S.analyzeWord(word, respelling), b = said === word ? a : S.analyzeWord(said, respelling);
    const out = {
      wiktionary: respelling ? sound(respelling, "tc") : null,
      ipa: (respelling && sound(respelling, "ipa") || "").replace(/^\.|\.$/g, "") || null,
      ungegn: b && S.ungegn(b),
      geographic: b && S.geographic(b),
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
      // A part that only a correction names has none to lend.
      const p = segment(text, true), said = p.map(x => readingsOf(x.text)?.[0]);
      if (p.length > 1 && p.every(x => x.known) && said.every(Boolean)) { readings = [said.join(" ")]; source = "parts"; }
    }
    // The rules stand in when a dictionary reading cannot be converted.
    if (!readings.length || readWord(text, readings[0]).ipa === null) {
      const g = S.respell(heard(text));
      readings = g && readWord(text, g).ipa !== null ? [g] : [];
      source = "rules";
    }
    return { type: "word", text, known, source, readings, out: readWord(text, readings[0] || "") };
  }

  const DIGITS = /[\u17E0-\u17E9\u17F0-\u17F9]/gu;
  // The letters and signs of one run, where a subscript sign counts only with its letter; everything else is handled apart.
  const RE_TOKEN = new RegExp(["(?<etc>។ល។|។បេ។)", "(?<digits>[\\u17E0-\\u17E9]+|[\\u17F0-\\u17F9]+)",
    "(?<repeat>ៗ)", "(?<space>\\s+)", "(?<zero>\\u200B+)", "(?<vowel>[\\u17B6-\\u17C5][\\u17C6-\\u17C8]?|[\\u17C6-\\u17C8])", "(?<other>[^])"].join("|"), "yu");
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

  function romanize(input, join = null) {
    const tokens = [];
    const text = S.normalize(input);
    let skipped = 0;
    for (let i = 0; i < text.length;) {
      // Letters first: one run of clusters, as far as they go.
      let j = i;
      for (let k; (k = clusterEnd(text, j)) > j;) j = k;
      if (j > i) {
        // Overlapping occurrences can give the same minimum cost. Keep the
        // clicked pair intact while applying saved rules to the rest of the run.
        const run = text.slice(i, j), at = join ? join.start + skipped - i : -1;
        const pinned = at >= 0 && run.startsWith(join.word, at) && fixes.words.has(join.word) && !fixes.splits.has(join.word);
        const words = pinned ? [...segment(run.slice(0, at)), { text: join.word, known: true },
          ...segment(run.slice(at + join.word.length))] : segment(run);
        for (const w of words) tokens.push({ ...makeWord(w.text, w.known), cut: w.cut });
        i = j;
        continue;
      }
      RE_TOKEN.lastIndex = i;
      const m = RE_TOKEN.exec(text), g = m.groups, t = m[0];
      i = RE_TOKEN.lastIndex;
      if (g.etc) tokens.push({ type: "mark", text: t, same: G.become(t), spaced: true });
      else if (g.digits) tokens.push({ type: "number", text: t, same: t.replace(DIGITS, d => d.codePointAt(0) & 15) });
      else if (g.repeat) {
        const prev = tokens.filter(x => x.type !== "space").at(-1);
        tokens.push(prev && prev.type === "word" ? { ...prev, type: "repeat", text: "ៗ", of: prev.text } : { type: "mark", text: "ៗ", same: "" });
      } else if (g.space) tokens.push({ type: "space", text: t });
      else if (g.zero) { skipped += t.length; continue; }
      else if (g.vowel) {
        // ាំ is one vowel; a pair that makes none is two signs.
        for (const x of readVowel(t) ? [t] : [...t]) { const out = readVowel(x); tokens.push(out ? { type: "sign", text: x, out } : { type: "other", text: x, same: "" }); }
      } else {
        const p = tokens.at(-1), same = G.become(t);
        if (same !== undefined) tokens.push({ type: STOPS.has(t) ? "mark" : "other", text: t, same, apart: t >= "\u19E0" && t <= "\u19FF" });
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
      // IPA writes sounds, and punctuation has none: it is left out of that row, except inside what is not Khmer (3.5, km/h).
      const plain = x => !!x && (x.type === "number" || x.type === "other" && /[\p{L}\p{N}]/u.test(x.text));
      if (wrap && !t.out && /^\p{P}+$/u.test(s) && !(plain(tokens[i - 1]) && plain(tokens[i + 1]))) return;
      // A sign by itself has its own slashes: its two readings do not belong to the run of lemmas.
      if (t.type === "sign") s = wrap + s + wrap;
      const word = t.type !== "sign" && !!t.out && !!t.out[system];
      const stop = t.type === "mark" && !t.spaced, closes = t.text !== "ៜ" && (stop || /^[)\]}»”’!?.,;:…%]$/u.test(s)), both = (wrap ? /^[-'"]$/u : /^[-/'"]$/u).test(s) || t.text === "ៜ";
      let gap = spaced;
      if (prev && (prev.word || t.out || prev.stop)) {
        if (closes && (!spaced || stop || prev.word)) gap = false;
        else if (!spaced) gap = !(prev.opens || prev.both || both);
      }
      if (prev && !prev.opens && (t.text === "៛" || t.apart || prev.apart && !closes)) gap = true;
      if (prev && prev.word && !word) close();
      if (prev && gap) out.push(prev.word && word ? { s: " ", gap: true } : { s: " " });
      if (wrap && word && !(prev && prev.word)) out.push({ s: wrap });
      out.push(t.out ? { s, i } : { s });
      spaced = false;
      prev = { word, stop, both, apart: t.apart, opens: /^[([{«“‘¿¡]$/u.test(s) };
    });
    close();
    return out;
  }
  const lineFor = (tokens, system) => partsFor(tokens, system).map(p => p.s).join("");

  root.KhmerRomanizer = { SYSTEMS, addDictionary, addNames, namesOf, nameOf, findNames, addMeanings, articleOf, addReviewed, learn, sources, words, initialHeadword: headwordOf, readingsOf, setCorrections, romanize, partsFor, lineFor, segment, readWord, splitClusters, normalize: S.normalize, respell: S.respell };
})(typeof globalThis !== "undefined" ? globalThis : this);
