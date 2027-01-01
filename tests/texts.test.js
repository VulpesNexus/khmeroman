// Every text of the page can be translated: with a made-up language that puts « » around each, nothing stays outside.
// KEYS=<file> also writes every English text that was asked for, to compare with the lists of a translator.
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs");
const { open, available } = require("./browser.js");
const LANGUAGE = `KhmerTexts.add("xx", s => { (globalThis.asked ??= new Set()).add(s); return "«" + s + "»"; })`;
// What is the same in every language is left out: names, abbreviations, the keys of a keyboard, Khmer and its romanizations,
// the names of signs, and the meanings, which are English.
const outside = `(() => {
  const same = /^(Khmeroman|Khmercode|Khmersing|UNGEGN|ALA-LC|IPA|Wiktionary|Module:km-pron|khmer-name-romanizer|UN|Geo|ALA|Wikt|Shift|AltGr|ZWNJ|ZWJ|[\\W\\d_]*)$/;
  const skip = "svg, script, style, noscript, textarea, template, [translate=no], [lang=km]:not(.lemma-mark, .kb-key), [lang=en]:not(.kb-key), [lang|=km-Latn]";
  const out = new Set();
  let texts = [];
  const walk = n => {
    if (n.nodeType === 3) return texts.push(n);
    if (n.nodeType !== 1 || n.matches(skip)) return;
    // The sign itself is the visitor's, and its name is Khmer, but for two.
    for (const c of n.childNodes) if (!(n.matches(".lemma-mark") && c.nodeType === 3) && !(n.matches(".tip b") && !/Digit|Number/.test(n.textContent))) walk(c);
  };
  for (const b of document.body.children) {
    texts = []; walk(b);
    let deep = 0;
    for (const t of texts) {
      if (t.parentElement.matches(".kb-key:not(.is-word, .kb-mod)")) continue;   // « and » are keys
      let run = "";
      for (const c of t.data) if (c === "«") deep++; else if (c === "»") deep--; else if (!deep) run += c;
      run = run.trim();
      if (/[A-Za-z]{2}/.test(run) && !same.test(run)) out.add(t.parentElement.tagName + "#" + t.parentElement.id + "." + t.parentElement.className + ": " + run);
    }
  }
  for (const e of document.querySelectorAll("[title], [aria-label]")) for (const a of ["title", "aria-label"]) {
    const v = e.getAttribute(a);
    if (v && !e.closest("[translate=no]") && /[A-Za-z]{2}/.test(v) && !v.includes("«") && !same.test(v)) out.add("@" + a + " " + (e.id || e.className) + ": " + v);
  }
  if (!document.title.startsWith("«")) out.add("the title: " + document.title);
  return [...out];
})()`;
// The whole page as it stands, without the lines that only announce what was just done and the movement of a card that opens.
const page = `(c => {
  for (const e of c.querySelectorAll("script, svg, .sr-only[role=status]")) e.remove();
  c.querySelector("#lemmaEditor")?.classList.remove("is-entering");
  return [document.title, ...c.innerHTML.replace(/\\s+/g, " ").split(/(?=<)/)];
})(document.body.cloneNode(true))`;
const wait = ms => new Promise(r => setTimeout(r, ms));

// Code of the page for each of its states, one after the other. "said" is for a state that ends with a passing message, which
// is looked at only in the language it was said in.
const read = t => `khmerInput.value = ${JSON.stringify(t)}; khmerInput.dispatchEvent(new Event("input"))`;
const bySource = s => `khmerInput.value = [...KhmerRomanizer.words.keys()].find(w => { const t = KhmerRomanizer.romanize(w); return t.length === 1 && t[0].source === "${s}"; }); khmerInput.dispatchEvent(new Event("input"))`;
const pick = k => `(c => c.closest(".lemma-card").matches(".is-selected") || c.click())(document.querySelectorAll(".lemma-open")[${k}])`;
const put = r => `editReading.value = ${JSON.stringify(r)}; editReading.dispatchEvent(new Event("input"))`;
const file = text => `const d = new DataTransfer(); d.items.add(new File([${JSON.stringify(text)}], "c.json")); importFile.files = d.files; importFile.dispatchEvent(new Event("change")); await new Promise(r => setTimeout(r, 300))`;
const words = o => file(JSON.stringify({ words: o }));
const FORMS = ["short form of", "spoken form of", "informal form of", "alternative form of", "same as"];
const SIGNS = `Object.keys(KhmerSigns.SIGNS).join(" ") + " ᧥ ᧵ ៥ ១២ ៰ ៰៱ abc ; ក\\u17BE (\\u17B6 (\\u17BD " + Object.keys(KhmerSigns.LETTERS).join(" ")`;
const STATES = [
  ["the page as it opens"],
  ["every section open", `document.querySelectorAll("details").forEach(d => d.open = true)`],
  ["the other theme", `themeToggle.click()`],
  ["signs and letters", `khmerInput.value = ${SIGNS}; khmerInput.dispatchEvent(new Event("input"))`],
  ["a letter", `[...document.querySelectorAll(".lemma-open")].at(-1).click()`],
  ["signs alone", read("។ ៕")],
  ["a name", read("លោក សុខ វណ្ណឌី បានទៅ")],
  ["an open name", read("រតនៈ"), pick(0)],
  ...["wiktionary", "google", "chuon-nath", "parts", "rules"].map(s => ["a reading from " + s, bySource(s), pick(0)]),
  // Made-up words, so that no entry of Wiktionary can change them.
  ["forms of another word", `(R => { const w = ["ហាហិហោ", "ហាហីហោ", "ហាហឹហោ", "ហាហុហោ", "ហាហូហោ"]; for (const x of [...w, "ហាហេហោ"]) R.words.set(x, { r: "=", src: "google", n: 0, lists: 1 });
    R.addMeanings("ហាហេហោ\\t\\tnoun:laughter"); R.addReviewed({ forms: w.map((x, k) => [x, "ហាហេហោ", ${JSON.stringify(FORMS)}[k]]), notes: [] }); khmerInput.value = w.join(" "); khmerInput.dispatchEvent(new Event("input")); })(KhmerRomanizer)`],
  ...FORMS.map((f, k) => ["an open form: " + f, pick(k)]),
  ["a split", read("កម្ពុជា"), pick(0), `splitBtn.click()`],
  ["split by hand", `document.querySelectorAll("#splitRow button")[1].click()`, pick(0)],
  ["the whole again", pick(0), `joinBtn.click()`],
  ["split into a part that is no word", `splitBtn.click()`, `document.querySelectorAll("#splitRow button")[0].click()`, pick(1)],
  ["two words joined by hand", pick(0), `joinBtn.click()`, read("កម្ពុជាជា"), pick(0), `joinBtn.click()`],
  ["joined by hand", read("ខ្មែរកខគ"), pick(0), `joinBtn.click()`],
  ["a reading that is none", put("x")],
  ["a reading typed", put("ខ្មែរ-កក")],
  ["said: the reading saved", `editorForm.requestSubmit()`],
  ["the saved reading, by itself", read("ខ្មែរ"), pick(0), put("ខ្មែរ-កក"), `editorForm.requestSubmit()`, pick(0)],
  ["said: the saved reading removed", `resetBtn.click()`],
  ["said: nothing to save", bySource("google"), pick(0), `editorForm.requestSubmit()`],
  ["the list of corrections", words({ "ស្រុក": "ស្រុង", "ភូមិ": "ភូម" })],
  ["a correction open in the list", `document.querySelector(".corr-edit").click()`],
  ["the same lemma open above", read("ស្រុក"), pick(0)],
  ["a correction of a lemma that is also split", file(JSON.stringify({ words: { "កម្ពុជា": "កាំ-ពុ-ជា" }, splits: { "កម្ពុជា": ["កម្ពុ", "ជា"] } }))],
  ["a file with some in place", words({ "ស្រុក": "ស្រុន", "ខ្មែរ": "hello", x: "ក" })],
  ["a file of nothing", words({ x: "y" })],
  ["a file that is none", file("x")],
  // Storage that refuses, and then takes again.
  ["a file that is not kept", `window.real = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); }`, words({ "ផ្ទះ": "ផ្ទាស់" })],
  ["a correction that is not kept", `document.querySelector(".corr-remove:not(.corr-edit)").click()`],
  ["no corrections", `Storage.prototype.setItem = real`, `while (document.querySelector(".corr-remove:not(.corr-edit)")) document.querySelector(".corr-remove:not(.corr-edit)").click()`],
  ["text of a legacy font", read("GkSrbBa\u00a9\u00dal \u00aclIm:Un\u00a6 \u00b4cg;eTApSar")],
  ["text without Khmer", read("hello there")],
  ["no system", read("ខ្ញុំទៅផ្សារ"), `document.querySelectorAll("#systems input").forEach(x => x.click())`],
  ["the systems again", `document.querySelectorAll("#systems input").forEach(x => x.click())`],
  // The clipboard of the machine is not the test's: both ways to it are stood in for.
  ["said: a copy", `Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => { if (window.refused) throw 0; } } }); document.execCommand = () => false; document.querySelectorAll(".btn-copy")[1].click()`],
  ["said: a copy refused", `window.refused = true; document.querySelectorAll(".btn-copy")[2].click()`],
  ["the buttons as they were", `await new Promise(r => setTimeout(r, 1500))`],
  ["online", `window.fetch = async () => { if (window.down) throw 0; return { ok: true, json: async () => ({}) }; }; online.click()`],
  ["online, in vain", `window.down = true; online.click(); online.click()`, `await new Promise(r => setTimeout(r, 1000))`],
  ["no network", `Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true }); dispatchEvent(new Event("offline"))`],
  ["the keyboard", `keyboardBtn.click()`],
  ["the keyboard with Shift", `document.querySelector("[data-layer='1']").click()`],
  ["the keyboard with AltGr", `document.querySelector("[data-layer='2']").click()`],
  ["the keyboard folded", `document.querySelector(".kb-bar .icon-btn").click()`],
  ["nothing typed", read("")],
  // What an old browser sees.
  ["said: the page could not start", `resultsBox.firstElementChild.id = "loading"; dispatchEvent(new Event("load"))`]
];

test("every text of the page can be in another language, in every state, and English comes back as it was", { skip: !available && "no Edge or Chrome found", timeout: 110000 }, async () => {
  const asked = new Set();
  // First each state in English, turned to the other language and back. Then the same with the other language from the start.
  await Promise.all([true, false].map(async english => {
    const b = await open({ width: 1100, height: 900 });
    try {
      assert.equal(await b.run("languageToggle.hidden"), true);
      await b.run(LANGUAGE);
      if (!english) await b.run(`KhmerTexts.use("xx")`);
      for (const [name, ...code] of STATES) {
        for (const c of code) { await b.run(`(async () => { ${c} })()`); await wait(130); }
        if (english && name.startsWith("said")) continue;
        const was = english && await b.run(page);
        if (english) await b.run(`KhmerTexts.use("xx")`);
        else if (/^signs|^text|^said/.test(name)) await wait(950);   // what is read aloud waits for a pause
        assert.deepEqual(await b.run(outside), [], name + (english ? ", turned" : ""));
        if (english) { await b.run(`KhmerTexts.use("en")`); assert.deepEqual(await b.run(page), was, name + ", and back"); }
      }
      for (const k of await b.run("[...asked, ...KhmerTexts.keys()]")) asked.add(k);
      assert.deepEqual(b.errors, []);
    } finally { await b.close(); }
  }));
  if (process.env.KEYS) fs.writeFileSync(process.env.KEYS, JSON.stringify([...asked], null, 1));
});

test("the button turns the page to Khmer and back: an open card stays, with what is typed in it, and the header fits every phone", { skip: !available && "no Edge or Chrome found", timeout: 90000 }, async () => {
  const b = await open({ width: 1100, height: 900 });
  try {
    // A page whose Khmer is ready. Its file is not fetched: the words are given here.
    await b.send("Page.addScriptToEvaluateOnNewDocument", { source: `new MutationObserver((m, o) => { if (document.documentElement) { document.documentElement.dataset.texts = "km"; o.disconnect(); } }).observe(document, { childList: true })` });
    await b.run("location.reload()").catch(() => {});
    for (let k = 0; k < 100; k++) { await wait(100); if (await b.run(`document.readyState === "complete" && !!document.querySelector("#sources li") && document.documentElement.dataset.texts === "km"`).catch(() => false)) break; }
    await b.run(`KhmerTexts.add("km", { "Dark": "ងងឹត", "Light": "ភ្លឺ", "Close": "បិទ", "Online look-up enabled": "បានបើកការស្វែងរកតាមអ៊ីនធឺណិត", "Online": "អនឡាញ", "Guessed by rule": "ទាយតាមក្បួន",
      "<Dotted> = guessed by rule": "<ចុចៗ> = ទាយតាមក្បួន", "Meaning (from Wiktionary)": "អត្ថន័យ (ពី Wiktionary)", "spoken form of {word}: {meaning}": "{meaning} ជាទម្រង់និយាយនៃ {word}" })`);
    await b.type("កម្ពុជា កញ្ច្រឺប");
    await b.run(`${pick(0)}; splitBtn.click(); ${put("កាំ-ពុ-ជា")}; scrollTo(0, 0)`);
    const click = async () => {
      const where = await b.run(`(r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }))(languageToggle.getBoundingClientRect())`);
      for (const type of ["mousePressed", "mouseReleased"]) await b.send("Input.dispatchMouseEvent", { type, ...where, button: "left", clickCount: 1 });
    };
    const state = `[document.documentElement.lang, languageToggle.textContent, localStorage.getItem("khmer.language"), closeEditorBtn.title, editReading.value, splitPanel.hidden, meanings.querySelector(".field-label").textContent, !!meanings.querySelector(".field-label a[href]"),
      getComputedStyle(document.querySelector(".in-english")).display, legend.querySelector(".dotted-sample").textContent, document.querySelector(".lemma-open .sr-only").textContent]`;
    assert.deepEqual(await b.run(state), ["en", "ខ្មែរ", null, "Close", "កាំ-ពុ-ជា", false, "Meaning (from Wiktionary)", true, "inline", "Dotted", "guessed by rule"]);
    await click();
    assert.deepEqual(await b.run(state), ["km", "English", "km", "បិទ", "កាំ-ពុ-ជា", false, "អត្ថន័យ (ពី Wiktionary)", true, "none", "ចុចៗ", "ទាយតាមក្បួន"]);
    await click();
    assert.deepEqual(await b.run(state), ["en", "ខ្មែរ", "en", "Close", "កាំ-ពុ-ជា", false, "Meaning (from Wiktionary)", true, "inline", "Dotted", "guessed by rule"]);
    // What is asked of the meaning can change its place in the sentence, and the meaning stays English.
    await b.run(`(R => { R.words.set("ហាហិហោ", { r: "=", src: "google", n: 0, lists: 1 }); R.words.set("ហាហេហោ", { r: "=", src: "google", n: 0, lists: 1 }); R.addMeanings("ហាហេហោ\\t\\tnoun:laughter"); R.addReviewed({ forms: [["ហាហិហោ", "ហាហេហោ", "spoken form of"]], notes: [] }); })(KhmerRomanizer); KhmerTexts.use("km")`);
    await b.type("ហាហិហោ");
    assert.deepEqual(await b.run(`(m => [m.textContent, m.lang, m.querySelector("[lang=en]").textContent])(document.querySelector(".lemma-meaning"))`), ["laughter ជាទម្រង់និយាយនៃ ហាហេហោ", "km", "laughter"]);
    // The buttons and the label end at the margin of 16 px, and nothing stands on the wordmark.
    await b.run("window.fetch = async () => ({ ok: true, json: async () => ({}) })");
    for (const language of ["en", "km"]) for (const on of [false, true]) {
      await b.run(`KhmerTexts.use("${language}"); online.checked === ${on} || online.click()`);
      for (const width of [540, 430, 401, 390, 375, 360, 352, 351, 320]) {
        await b.send("Emulation.setDeviceMetricsOverride", { width, height: 700, deviceScaleFactor: 1, mobile: true });
        const [logo, first, last] = await b.run(`(all => [document.querySelector("#wordmark svg").getBoundingClientRect().right, Math.min(...all.map(r => r.left)), Math.max(...all.map(r => r.right))])([...document.querySelectorAll(".header-controls > *")].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect()))`);
        assert.ok(last <= width - 15.5 && first >= logo + 7.5, `${width} px, ${language}${on ? ", online" : ""}: ${[logo, first, last]}`);
      }
    }
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});
