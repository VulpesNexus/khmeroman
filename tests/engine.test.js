const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), os = require("node:os"), path = require("node:path"), { spawnSync } = require("node:child_process");
for (const f of ["phonetic", "spelling", "signs", "engine", "online"]) require(`../js/${f}.js`);
const D = path.join(__dirname, "..", "data");
for (const f of fs.readdirSync(D)) (0, eval)(fs.readFileSync(path.join(D, f), "utf8"));
const R = globalThis.KhmerRomanizer, P = globalThis.KhmerPhonetic;
const line = (t, s) => R.lineFor(R.romanize(t), s);

test("every stored reading can be converted", () => {
  const bad = [];
  for (const [w, e] of R.words) if (e.r) for (const r of R.readingsOf(w)) if (P.convert(r, "ipa") === null) bad.push(w + " " + r);
  assert.deepEqual(bad, []);
});
test("a part that only a correction names lends no reading, and the rules read the whole", () => {
  // The join កម្ពុជាជា beside កម្ពុជា split after its first letter: ម្ពុជា is in no dictionary.
  R.setCorrections({ words: { "កម្ពុជាជា": "" }, splits: { "កម្ពុជា": ["ក", "ម្ពុជា"] } });
  try {
    const [t, ...rest] = R.romanize("កម្ពុជាជា");
    assert.deepEqual([t.text, t.source, t.readings.length, rest.length], ["កម្ពុជាជា", "rules", 1, 0]);
    assert.ok(R.SYSTEMS.every(s => t.out[s.id]));
  } finally { R.setCorrections({}); }
});
// The rules of spelling are tested on small dictionaries of their own: a new entry of Wiktionary must never break them,
// since the monthly refresh publishes nothing when a test fails.
const { KhmerPhonetic, KhmerSpelling, KhmerSigns } = globalThis, ENGINE = fs.readFileSync(path.join(__dirname, "..", "js", "engine.js"), "utf8");
function small({ wiktionary = "", google = "", chuon = "", articles = "", names = "", forms = [], notes = [] }) {
  const ctx = { KhmerPhonetic, KhmerSpelling, KhmerSigns };
  require("node:vm").runInNewContext(ENGINE, ctx);
  const r = ctx.KhmerRomanizer;
  if (wiktionary) r.addDictionary({ id: "wiktionary", rank: 1 }, wiktionary);
  if (google) r.addDictionary({ id: "google", rank: 3 }, google);
  if (chuon) r.addDictionary({ id: "chuon-nath", rank: 4 }, chuon);
  if (articles) r.addMeanings(articles);
  if (names) r.addNames({ id: "names" }, names);
  r.addReviewed({ forms, notes });
  return Object.assign(r, { say: (w, s = "wiktionary") => r.lineFor(r.romanize(w), s) });
}

test("an unlisted spelling with ្ត or ្ដ sounds as the listed one and has its article; ALA-LC writes what is typed", () => {
  const r = small({ wiktionary: "ក្ដាម\t=\nបណ្ដាញ\t=\nប៉ុន្តែ\t=\nផ្ដល់\tផ្ដល់", google: "ក្ដាម\t*\nបណ្ដាញ\t*\nប៉ុន្តែ\t*\nស្ដាប់\t*", chuon: "ស្ដាប់\t=", articles: "ក្ដាម\t\tnoun:crab\nប៉ុន្តែ\t\tconjunction:but" });
  for (const [typed, listed, sound] of [["ក្តាម", "ក្ដាម", "kdaam"], ["បណ្តាញ", "បណ្ដាញ", "bɑndaañ"], ["ប៉ុន្ដែ", "ប៉ុន្តែ", "pontae"], ["ស្តាប់", "ស្ដាប់", "sdap"]]) {
    assert.equal(r.say(typed), sound);
    for (const s of ["ipa", "ungegn", "geographic"]) assert.equal(r.say(typed, s), r.say(listed, s), typed + " " + s);
    assert.notEqual(r.say(typed, "alalc"), r.say(listed, "alalc"));
    assert.equal(r.romanize(typed)[0].text, typed);
    assert.equal(r.readingsOf(typed, { stored: true }), null);
  }
  assert.deepEqual([r.say("ក្តាម", "alalc"), r.say("ក្ដាម", "alalc")], ["ktām", "kṭām"]);
  for (const [typed, listed] of [["ក្តាម", "ក្ដាម"], ["ប៉ុន្ដែ", "ប៉ុន្តែ"]]) assert.equal(r.articleOf(typed).title, listed);
  assert.equal(r.articleOf("ក្តាម", { stored: true }), null);
  r.setCorrections({ words: { "ក្តាម": "កា" } });
  assert.equal(r.say("ក្តាម"), "kaa");
});

test("a listed word, and what only one list has, keep the sound of their own spelling", () => {
  const r = small({ google: "ស្តុក\t*\nស្ដុក\t*\nស្ដេប\t*\nក្ដិប\t*", chuon: "ស្ដុក\t=", articles: "ស្ដុក\t\tnoun:other" });
  assert.equal(r.say("ស្តុក"), "stok"); // stock
  assert.equal(r.articleOf("ស្តុក"), null);
  assert.equal(r.say("ស្តេប"), "steep");
  assert.equal(r.say("ក្តិប"), "kdəp");
});

test("a subscript ត is said d under a first letter and under ណ where no one respelled it, but not in loans with ស្ត", () => {
  const r = small({ wiktionary: "អណ្តូង\t=\nស្តង់\t=\nផ្តោត\tព្ដោត\nបន្ត\t=", google: "ផ្តក់\t*" });
  for (const [w, sound] of [["អណ្តូង", "ʼɑndoung"], ["ស្តង់", "stɑng"], ["ផ្តោត", "pdaot"], ["បន្ត", "bɑntɑɑ"], ["ផ្តក់", "phtɑk"], ["ក្តួយ", "kduəy"]]) assert.equal(r.say(w), sound, w);
  assert.equal(r.romanize("ក្តួយ")[0].source, "rules");
  assert.equal(r.say("ក្តួយ", "alalc"), "ktuay");
  // The same for an entry found online, which comes with its title for a reading.
  r.learn({ lemma: "ក្តួយ", title: "ក្តួយ", readings: ["ក្តួយ"], senses: [["noun", ["x"]]] });
  assert.equal(r.say("ក្តួយ"), "kduəy");
  assert.equal(r.articleOf("ក្តួយ").title, "ក្តួយ");
  assert.equal(r.romanize("ក្តួយ")[0].source, "wiktionary");
});

test("the Chuon Nath notes with ុ័ are read, but for those under review", () => {
  const chuon = "ល័ព្ធ\tលុ័ប\nរេប័ស\tរេ-បុ័ស\nឧបច្ឆេទ\tអ៊ុបុ័ច-ឆេទៈ\nរជ្ជប្បវេណី\tរុ័ច-ជ័ប-បៈវេនី";
  const r = small({ chuon, notes: [["ឧបច្ឆេទ", ["អ៊ុ-ប៉័ច-ឆែត"]], ["រជ្ជប្បវេណី", null]] });
  assert.deepEqual([r.say("ល័ព្ធ"), r.say("រេប័ស"), r.say("ឧបច្ឆេទ")], ["lap", "reipah", "ʼupacchaet"]);
  assert.deepEqual([...r.readingsOf("ល័ព្ធ", { stored: true })], ["លុ័ប"]);
  assert.equal(r.romanize("ល័ព្ធ")[0].source, "chuon-nath");
  assert.equal(r.romanize("រជ្ជប្បវេណី")[0].source, "rules");
  // A dictionary that comes before it has the last word.
  assert.equal(small({ chuon, google: "ឧបច្ឆេទ\tកា", notes: [["ឧបច្ឆេទ", ["អ៊ុ-ប៉័ច-ឆែត"]]] }).say("ឧបច្ឆេទ"), "kaa");
});

test("a reviewed form gives the article of its word and says what it is, until it has an article of its own", () => {
  const base = { google: "ង៉ៃ\t*\nអ្ហែង\t*", articles: "ថ្ងៃ\t\tnoun:day\x01sun\nឯង\t\tpronoun:you\x01I|particle:indeed", forms: [["ង៉ៃ", "ថ្ងៃ", "short form of"], ["អ្ហែង", "ឯង", "informal form of", "you"], ["មើ", "មើល", "short form of"]] };
  const r = small(base), a = r.articleOf("ង៉ៃ");
  assert.deepEqual([a.title, a.form, a.senses[0][1][0], r.say("ង៉ៃ")], ["ថ្ងៃ", "short form of", "day", "ngay"]);
  assert.equal(JSON.stringify(r.articleOf("អ្ហែង").senses), '[["pronoun",["you"]]]');
  assert.equal(r.articleOf("ថ្ងៃ").form, undefined);
  assert.equal(r.articleOf("ង៉ៃ", { stored: true }), null);
  assert.equal(r.articleOf("មើ"), null); // its word has no article
  r.learn({ lemma: "ង៉ៃ", title: "ង៉ៃ", readings: [], senses: [["noun", ["own"]]] });
  assert.deepEqual([r.articleOf("ង៉ៃ").title, r.articleOf("ង៉ៃ").form], ["ង៉ៃ", undefined]);
  assert.equal(small({ ...base, names: "ង៉ៃ\tNgai" }).articleOf("ង៉ៃ"), null);
});

test("the reviewed list is well formed", t => {
  const ctx = {}, seen = new Set(), same = w => assert.equal(R.normalize(w), w);
  require("node:vm").runInNewContext(fs.readFileSync(path.join(D, "reviewed.js"), "utf8"), { KhmerRomanizer: { addReviewed: x => Object.assign(ctx, x) } });
  for (const [w, head, form] of ctx.forms) { same(w); same(head); assert.ok(form && w !== head && !seen.has(w), w); seen.add(w); }
  for (const [w, readings] of ctx.notes) { same(w); for (const r of readings || []) assert.ok(R.readWord(w, r).ipa, w); }
  // Said, not failed: such a line has done its work and can be deleted.
  const done = ctx.forms.filter(([w]) => R.articleOf(w, { stored: true })).map(x => x[0]);
  if (done.length) t.diagnostic("have an article of their own now: " + done.join(" "));
});

test("words are separated and punctuation is attached", () => {
  assert.equal(line("ភាសាខ្មែរ។", "alalc"), "bhāsā khmaer.");
  assert.equal(line("ខ្ញុំ (ខ្មែរ)", "alalc"), "khñuṃ (khmaer)");
});
test("the repeat sign repeats the word", () => assert.equal(line("ស្អាតៗ", "alalc"), "sʻāt sʻāt"));
test("digits, Latin text, and line breaks survive", () => {
  assert.equal(line("ឆ្នាំ២០២៦", "alalc"), "chnāṃ 2026");
  assert.equal(line("Hello world\nខ្មែរ", "alalc"), "Hello world\nkhmaer");
});
test("typing order does not matter", () => {
  assert.equal(R.normalize("ម៉្យាង"), R.normalize("ម្យ៉ាង"));
  assert.equal(R.normalize("ទំាង"), R.normalize("ទាំង"));
  assert.equal(R.normalize("សេ\u17D2រង"), R.normalize("ស\u17D2រេង"));
});
test("the spacing of non-Khmer text is kept", () => {
  for (const t of ["3.5", "10:30", "it's", "e-mail", "km/h", "C++", "a@b", "a - ok", '"hi"', "(a) b"]) assert.equal(line(t, "alalc"), t);
  assert.equal(line("១២.៥", "alalc"), "12.5");
  assert.equal(line("ខ្មែរ-ខ្មែរ/ខ្មែរ", "alalc"), "khmaer-khmaer/khmaer");
  assert.equal(line("ខ្មែរ។ខ្មែរ 5%", "alalc"), "khmaer. khmaer 5%");
  assert.equal(line("ខ្មែរ ។ ១២", "alalc"), "khmaer. 12");
  assert.equal(line("ថ្ងៃទី១៨ខែ", "alalc"), "thngai dī 18 khae");
});
test("a split touches only its own word and gives exactly its parts", () => {
  try {
    const before = R.romanize("កម្មករ").map(t => t.text);
    R.setCorrections({ splits: { "មក": ["ម", "ក"], "ព្រះរាជាណាចក្រកម្ពុជា": ["ព្រះរាជា", "ណាចក្រកម្ពុជា"] } });
    assert.deepEqual(R.romanize("កម្មករ").map(t => t.text), before);
    assert.deepEqual(R.romanize("ព្រះរាជាណាចក្រកម្ពុជា").map(t => t.text), ["ព្រះរាជា", "ណាចក្រកម្ពុជា"]);
  } finally { R.setCorrections({}); }
});
test("compounds are written apart where their reading is", () => {
  assert.equal(line("ព្រះរាជាណាចក្រកម្ពុជា", "alalc"), "braḥ rājāṇācakr kambujā");
  assert.equal(line("ភ្នំពេញ", "ungegn"), "phnum pénh");
});
test("IPA goes between slashes, with digits outside and no punctuation", () => {
  assert.equal(line("ភាសាខ្មែរ។", "ipa"), line("ភាសាខ្មែរ", "ipa"));
  assert.equal(line("ភាសាខ្មែរ។", "ungegn"), line("ភាសាខ្មែរ", "ungegn") + ".");
  assert.match(line("ឆ្នាំ២០២៦ ខ្មែរ\nខ្មែរ", "ipa"), /^\/[^/]+\/ 2026 \/[^/]+\/\n\/[^/]+\/$/u);
  assert.equal(line("3.5", "ipa"), "3.5");
  const k = line("ខ្មែរ", "ipa");
  assert.equal(line("ខ្មែរ/ខ្មែរ, (ខ្មែរ) km/h", "ipa"), `/${k.slice(1, -1)} ${k.slice(1, -1)} ${k.slice(1, -1)}/ km/h`);
  assert.equal(line("¿ខ្មែរ?", "ipa"), k);
});
test("articles and meanings", () => {
  const a = R.articleOf("ខ្ញុំ");
  assert.deepEqual(a.senses.map(x => x[0]), ["noun", "pronoun"]);
  assert.match(a.senses[1][1][0], /^I, me/);
  assert.equal(R.articleOf("ឆ្លុបឃ្លាត្រ"), null);
  for (const w of ["ក", "មួយ"]) assert.ok(!["name", "letter"].includes(R.articleOf(w).senses[0][0]));
});
test("every dictionary that gives a reading has a label in the editor", () => {
  const map = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8").match(/const SOURCE = \{([^}]*)\}/)[1];
  for (const id of new Set([...R.words.values()].filter(e => e.r).map(e => e.src))) assert.ok(new RegExp(`(?:^|[\\s,"])${id}"?:`).test(map), id);
});
test("a request for a definition is no meaning", () => {
  const definition = '<i>This term needs a translation to English.</i><link href="./Category:Requests_for_definitions_in_Khmer_entries#x">';
  assert.deepEqual(globalThis.KhmerOnline.sensesIn({ km: [{ partOfSpeech: "Noun", definitions: [{ definition }, { definition: "<b>life</b>" }] }] }, h => h.replace(/<[^>]*>/g, "")), [["noun", ["life"]]]);
});
test("names are found by their context", () => {
  const found = t => { const k = R.romanize(t); return R.findNames(k).map(p => p.map(i => R.nameOf(k[i]).text).join(" ")); };
  assert.deepEqual(found("លោក ជា ស៊ីម ជាប្រធាន"), ["Chea Sim"]);
  assert.deepEqual(found("នរោត្តម សីហនុ"), ["Norodom Sihanouk"]);
  assert.deepEqual(found("លោកស្រី យុន សុភក្ត្រា"), ["Yun Sopheaktra"]);
  assert.deepEqual(found("ក្នុង ខែ មិនា"), []);
  // Nothing but a name on the line, even of ordinary words
  assert.deepEqual(found("ស្រី សុខ"), ["Srey Sok"]);
  assert.deepEqual(found("សុខ"), ["Sok"]);
  assert.deepEqual(found("ខ្ញុំទៅ\nសុខ"), ["Sok"]);
  assert.deepEqual(found("សុខ។"), []);
  assert.deepEqual(found("កញ្ញា ជន ហ៊ុយ ម៉េង"), ["Chon Huy Meng"]);
  for (const t of ["ខ្ញុំចង់ទៅផ្សារ។", "កម្ពុជាជាប្រទេសមួយ", "ទឹកថ្លា", "ខ្ញុំមានសេចក្ដីសុខ", "លោកបានទៅ"]) assert.deepEqual(found(t), [], t);
});
test("every character of the Khmer blocks is read or explained", () => {
  const G = globalThis.KhmerSigns, bad = [];
  for (const [a, b] of [[0x1780, 0x17DD], [0x17E0, 0x17E9], [0x17F0, 0x17F9], [0x19E0, 0x19FF]]) for (let c = a; c <= b; c++) {
    if (c === 0x17B4 || c === 0x17B5) continue; // invisible, and dropped
    const t = R.romanize(String.fromCodePoint(c));
    if (t.length !== 1) bad.push(c.toString(16) + " " + t.length);
    else if (t[0].out ? R.SYSTEMS.some(s => !t[0].out[s.id]) : !G.describe(t[0].text).name) bad.push(c.toString(16));
  }
  assert.deepEqual(bad, []);
});
test("vowel signs by themselves have both readings", () => {
  assert.equal(line("ិ", "ungegn"), "ĕ ~ ĭ");
  assert.equal(line("ា", "ipa"), "/aː/ ~ /iə/");
  assert.equal(line("ៀ", "wiktionary"), "iə");
  assert.equal(line("ា ិ", "ipa"), "/aː/ ~ /iə/ /eʔ/ ~ /iʔ/");
  assert.equal(line("ា", "alalc"), "ā");
  assert.equal(line("ាំ", "geographic"), "am ~ oam");
});
const cut = text => R.romanize(text).map(t => t.text).join("|");
test("letters that spell no word are read one by one", () => {
  assert.equal(cut("កខគឃង"), "ក|ខ|គ|ឃ|ង");
  assert.equal(cut("ឱឲឳ"), "ឱ|ឲ|ឳ");
  // A word among them is still a word, and an unknown word keeps the bare consonants that link and close it.
  assert.equal(cut("ទធនប"), "ទ|ធន|ប");
  assert.equal(R.romanize("ហ្សាបផូឍថ").filter(t => t.source === "rules").map(t => t.text).join("|"), "ហ្សាបផូឍថ");
});
test("what is piled on a letter beyond a cluster of Khmer stands apart", () => {
  assert.equal(cut("ក្ខ្គ្ឃ"), "ក្ខ្គ|្|ឃ");
  assert.equal(cut("កាិី"), "កា|ិ|ី");
  assert.equal(cut("ាិ"), "ា|ិ");
  assert.equal(cut("ក់់់"), "ក់");
  for (const t of ["មះាះ", "កាំា", "ក៍ិ៍"]) assert.equal(R.romanize(t).length, 1, t);
  assert.equal(R.romanize("សុីលីកា").every(t => t.type === "word"), true);
  // ុ typed for a shifter is read as the shifter, by the rules too.
  assert.equal(R.respell("សុី"), R.respell("ស៊ី"));
  // ឡ typed as ទ with a subscript ប
  assert.equal(R.respell("ទ្បើយ"), R.respell("ឡើយ"));
  assert.deepEqual(R.romanize("ប្រទ្បាយ").map(t => t.out), R.romanize("ប្រឡាយ").map(t => t.out));
  assert.equal(R.respell("យុិ"), R.respell("យ៉ិ"));
  assert.ok(R.romanize("ដយុិ")[0].out.ipa);
  assert.equal(line("᧡᧿", "ipa"), "1 koet 15 roc");
});
test("a subscript sign without its letter does not spoil the word", () => {
  assert.equal(line("ឝ្", "alalc"), "śa");
  assert.equal(line("១០០៛", "alalc"), "100 riel");
  assert.equal(line("៱៲", "alalc"), "12");
});
test("zero-width spaces split words", () => assert.equal(R.romanize("ភាសា\u200Bខ្មែរ").length, 2));
test("compound-only notes do not override the plain reading", () => assert.equal(line("លោក", "wiktionary"), "look"));
test("an unknown word is guessed and says so", () => {
  const t = R.romanize("ឆ្លុបឃ្លាត្រ");
  assert.ok(t.some(x => x.source === "rules"));
});
test("odd input never throws", () => {
  for (const t of ["", " ", "្", "ា", "់់", "ក្", "ៗ", "\u17D2\u17D2ក", "ឲ្យ", "ឱ្យ", "😀ក", "កាាាា", "ក៍៍"]) for (const s of R.SYSTEMS) assert.equal(typeof line(t, s.id), "string");
});
test("every listed word gives Latin text in all systems", () => {
  const bad = [], piled = [];
  for (const w of R.words.keys()) {
    const tokens = R.romanize(w);
    // Two slips of the lists pile two vowels on a letter, which is no cluster of Khmer: the second stands apart, as a sign.
    if (tokens.some(t => t.type !== "word")) { piled.push(w); continue; }
    for (const t of tokens) for (const s of R.SYSTEMS) {
    const x = t.out ? t.out[s.id] : t.same;
      if (typeof x !== "string" || !x || /[\u1780-\u17FF]|undefined|null/u.test(x)) bad.push(`${w} ${s.id} ${x}`);
    }
  }
  assert.deepEqual(bad, []);
  assert.deepEqual(piled, ["ត្ោតលៃ", "សមសូួន", "អព្ចាឹង"]);
});
test("random Khmer letters and signs never throw", () => {
  let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
  for (let i = 0; i < 20000; i++) {
    const t = Array.from({ length: 1 + rnd(9) }, () => String.fromCodePoint(0x1780 + rnd(0x5E))).join("");
    const k = R.romanize(t);
    for (const s of R.SYSTEMS) R.lineFor(k, s.id);
  }
});
test("corrections: reading, split, and join", () => {
  try {
    R.setCorrections({ words: { "សមុទ្រ": "សៈ-មុទ" } });
    assert.equal(line("សមុទ្រ", "wiktionary"), "saʼmut");
    R.setCorrections({ splits: { "កម្ពុជា": ["កម្ពុ", "ជា"] } });
    assert.deepEqual(R.romanize("កម្ពុជា").map(t => t.text), ["កម្ពុ", "ជា"]);
    R.setCorrections({ words: { "ខ្ញុំទៅ": "" } });
    assert.deepEqual(R.romanize("ខ្ញុំទៅ").map(t => t.text), ["ខ្ញុំទៅ"]);
  } finally { R.setCorrections({}); }
});
test("a long text stays fast", () => {
  const t = Date.now(); R.romanize("ព្រះរាជាណាចក្រកម្ពុជាជាប្រទេសមួយនៅអាស៊ីអាគ្នេយ៍ ".repeat(400));
  assert.ok(Date.now() - t < 3000, `${Date.now() - t} ms`);
});

// The two downloads of the monthly refresh, with the network and the waiting replaced.
test("a meaning that could not be fetched stops the refresh", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "khmeroman-")), stub = path.join(dir, "stub.js"), out = path.join(dir, "new-meanings.json");
  try {
    fs.writeFileSync(path.join(dir, "wikt.json"), JSON.stringify({ "ខ្មែរ": { rev: 1e12, km: "" } }));
    fs.writeFileSync(stub, "globalThis.fetch = async () => new Response('{}', { status: +process.env.STATUS }); globalThis.setTimeout = f => setImmediate(f);");
    for (const [status, good] of [[200, true], [404, true], [403, false], [500, false], [503, false]]) {
      fs.rmSync(out, { force: true });
      const r = spawnSync(process.execPath, ["-r", stub, path.join(__dirname, "..", "tools", "fetch-meanings.js"), dir], { env: { ...process.env, STATUS: status }, windowsHide: true });
      assert.deepEqual([r.status === 0, fs.existsSync(out)], [good, good], String(status));
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
const python = ["python3", "python"].find(p => spawnSync(p, ["-I", "--version"], { windowsHide: true }).status === 0);
test("the download of the entries waits out a passing error and gives up on a lasting one", { skip: !python && "no Python 3 found" }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "khmeroman-")), stub = path.join(dir, "stub.py"), out = path.join(dir, "wikt.json");
  try {
    // A number is an HTTP status, 0 a dropped connection, -1 one dropped in the middle of the answer, a text the answer as it stands, and the last answer repeats. Exit code 9: it never gave up.
    fs.writeFileSync(stub, `import http.client,io,json,os,runpy,sys,time,urllib.error,urllib.request
answers=json.loads(sys.argv.pop());n=0
class Cut:
    def read(self): raise http.client.IncompleteRead(b'{')
def urlopen(*a,**k):
    global n
    r=answers[min(n,len(answers)-1)];n+=1
    if n>500: os._exit(9)
    if r==0: raise ConnectionResetError()
    if r==-1: return Cut()
    if isinstance(r,str): return io.BytesIO(r.encode())
    if isinstance(r,int): raise urllib.error.HTTPError('',r,'',{},None)
    return io.BytesIO(json.dumps(r).encode())
urllib.request.urlopen=urlopen;time.sleep=lambda s: None
sys.argv.pop(0);runpy.run_path(sys.argv[0],run_name='__main__')
`);
    const error = code => ({ error: { code } }), good = { query: { pages: [] } };
    for (const [answers, status] of [[[good], 0], [[429, 502, 0, -1, '{"query"', good], 0], [[...Array(4).fill(error("maxlag")), good], 0], [[403], 1], [[502], 1], [[-1], 1], [["{"], 1], [[error("badvalue")], 1]]) {
      fs.rmSync(out, { force: true });
      const r = spawnSync(python, ["-I", stub, path.join(__dirname, "..", "tools", "fetch-wiktionary.py"), out, JSON.stringify(answers)], { windowsHide: true });
      assert.deepEqual([r.status, fs.existsSync(out)], [status, status === 0], JSON.stringify(answers) + r.stderr);
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("the footer gives the version the changelog opens with", () => {
  const root = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(root, f), "utf8");
  assert.equal(read("index.html").match(/<span id="version"[^>]*>([^<]+)<\/span>/)[1], read("CHANGELOG.md").match(/^## (\S+)/m)[1]);
});

test("the two lightest text colors reach a contrast of 4.5:1 in both themes", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "css", "style.css"), "utf8");
  const light = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const color = name => [...css.matchAll(new RegExp(`--${name}: (#[0-9a-f]{6});`, "g"))].map(m => light(m[1]));
  for (const ink of ["ink-muted", "ink-quiet"]) for (const ground of ["bg-paper", "bg-surface", "bg-panel"]) {
    const inks = color(ink), grounds = color(ground);
    assert.deepEqual([inks.length, grounds.length], [2, 2]);
    inks.forEach((a, i) => {
      const ratio = (Math.max(a, grounds[i]) + 0.05) / (Math.min(a, grounds[i]) + 0.05);
      assert.ok(ratio >= 4.5, `${ink} on ${ground}, ${i ? "dark" : "light"}: ${ratio.toFixed(2)}`);
    });
  }
});
