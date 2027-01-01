const { test } = require("node:test"), assert = require("node:assert/strict");
const { open, available } = require("./browser.js");
const L = `[...document.querySelectorAll("#lemmaGrid .lemma-khmer")].map(x => x.textContent)`;
const text = id => `document.getElementById("${id}").textContent`;
// Opens the editor of a lemma, unless it is open already: a second click would close it.
const pick = k => `(c => c.closest(".lemma-card").matches(".is-selected") || c.click())(document.querySelectorAll(".lemma-open")[${k}])`;
const cut = k => `document.querySelectorAll("#splitRow button")[${k}].click()`;
const join = `document.getElementById("joinBtn").click()`;
const saved = `JSON.parse(localStorage.getItem("khmeroman.corrections"))`;
// The line of Wiktionary's system, the fourth of the five.
const first = `document.querySelectorAll(".result-text")[3].textContent`;
test("the page, opened from disk", { skip: !available && "no Edge or Chrome found", timeout: 120000 }, async () => {
  const b = await open({ width: 390, height: 844, mobile: true });
  try {
    assert.equal(await b.run(`document.querySelectorAll("details[open]").length`), 0);
    // The question mark beside the systems opens About at what it says of them.
    await b.run(`document.getElementById("systemsHelp").click()`);
    assert.equal(await b.run(`document.getElementById("aboutDetails").open && document.activeElement.id`), "aboutSystems");
    // About retains a separate, static link without any input in it.
    assert.deepEqual(await b.run("[...document.querySelectorAll('.how-block code')].map(c => getComputedStyle(c).fontStyle)"), ["italic", "italic", "italic"]);
    assert.deepEqual(await b.run(`[...document.querySelectorAll("#aboutDetails .how-block h3")].map(h => h.textContent)`), ["The Khmer Language", "The Five Systems", "How Readings Are Found", "Sing Khmer", "Personal Names", "Before Unicode", "Why Google Translate Differs", "Offline & Private", "Sources & Credits", "Sister Projects", "Relevant Projects"]);
    assert.deepEqual(await b.run(`[...document.querySelectorAll("#aboutDetails .how-lead .how-list.related")].map(u => u.id || u.querySelector("a").id || "related")`), ["sources", "sisterLink", "related"]);
    assert.deepEqual(await b.run(`[...document.querySelector("#sisterLink").closest("ul").querySelectorAll("a")].map(a => [a.textContent, a.getAttribute("href"), a.target, a.rel])`), [
      ["Khmercode", "../khmercode/index.html", "", ""],
      ["vulpesnexus.github.io/khmercode", "https://vulpesnexus.github.io/khmercode/", "_blank", "noopener"],
      ["Khmersing", "../khmersing/index.html", "", ""],
      ["vulpesnexus.github.io/khmersing", "https://vulpesnexus.github.io/khmersing/", "_blank", "noopener"]
    ]);
    // The sources and the credit of the page: in the two columns of the blocks above; the date in figures, and no source says "Last copied".
    assert.deepEqual(await b.run(`[...document.querySelectorAll("#sources li")].map(l => l.firstElementChild.textContent)`), ["English Wiktionary", "Chuon Nath v2 (Buddhist Institute, 2009)", "Google Khmer lexicon", "SIL Khmer line-breaking dictionary", "khmer-name-romanizer", "Module:km-pron", "UNGEGN report", "This page"]);
    // A line under a link crosses the tails of the letters, so that the browser leaves a gap around them at every size.
    assert.deepEqual(await b.run(`[...document.querySelectorAll("a")].filter(a => getComputedStyle(a).textDecorationLine === "underline" && !(parseFloat(getComputedStyle(a).textUnderlineOffset) <= 0.14 * parseFloat(getComputedStyle(a).fontSize))).map(a => a.textContent)`), []);
    const rows = () => b.run(`(t => { const rows = new Map(); for (const l of document.querySelectorAll("#sources li")) { const y = Math.round(l.getBoundingClientRect().top); rows.set(y, (rows.get(y) || 0) + 1); } return [...rows.values()]; })()`);
    assert.deepEqual(await rows(), [1, 1, 1, 1, 1, 1, 1, 1]);   // one column on a telephone
    // At extreme zoom, a width under 320 px, the wordmark is still there and nothing leaves the page or its frame.
    for (const width of [300, 200, 140, 100]) {
      await b.send("Emulation.setDeviceMetricsOverride", { width, height: 600, deviceScaleFactor: 1, mobile: true });
      const z = await b.run(`(() => { const r = s => document.querySelector(s).getBoundingClientRect(), l = r("#wordmark svg"), h = r("#systemsHelp"), p = r(".results-panel"); return { logo: l.width > 40 && l.height > 8 && l.right <= innerWidth, help: h.left >= p.left && h.right <= p.right, page: document.documentElement.scrollWidth <= width }; })()`.replace("<= width", "<= " + width));
      assert.deepEqual(z, { logo: true, help: true, page: true }, "at " + width + " px");
      assert.ok(await b.run(`document.getElementById("khmerInput").getBoundingClientRect().bottom >= document.getElementById("inputHint").getBoundingClientRect().bottom`), width + " px hint");
      // The keys of the keyboard keep a size that shows their sign; the panel scrolls sideways to them.
      await b.run(`document.getElementById("keyboardBtn").click()`);
      assert.ok(await b.run(`(p => { const k = [...p.querySelectorAll(".kb-key")].map(e => e.getBoundingClientRect()); return Math.min(...k.map(r => r.width)) >= 15 && Math.min(...k.map(r => r.left)) >= p.getBoundingClientRect().left; })(document.querySelector(".kb-panel"))`), "keys at " + width + " px");
      await b.run(`document.getElementById("keyboardBtn").click()`);
    }
    for (const width of [1281, 1280]) {
      await b.send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false });
      assert.ok(await b.run(`(() => {
        const left = s => document.querySelector(s).getBoundingClientRect().left;
        const x = left(".input-card .card-label");
        return Number.isInteger(x) && x === left(".input-hint") && x === left("#khmerInput") &&
          x === left(".input-card .card-header") && x === left(".input-hint span");
      })()`), width + " px text alignment");
      assert.deepEqual(await rows(), [2, 2, 2, 2]);
    }
    // The two sister projects stand in the two columns of the sources.
    assert.deepEqual(await b.run(`[...document.querySelector("#sisterLink").closest("ul").children].map((l, i) => l.getBoundingClientRect().left - document.querySelectorAll("#sources li")[i].getBoundingClientRect().left)`), [0, 0]);
    // The second source of a pair starts where the second column of the blocks above does.
    assert.equal(await b.run(`new Set([...document.querySelectorAll("#sources li:nth-child(even)"), document.querySelector("#sources").closest(".how-block").previousElementSibling].map(e => Math.round(e.getBoundingClientRect().left))).size`), 1);
    // The wordmark: a click holds it rewritten by hand, every letter of the lettering gone and every stroke drawn; a
    // second click gives the lettering back. It carries no tooltip, which would cover it.
    assert.equal(await b.run(`document.querySelector(".wordmark [title]")`), null);
    // The lettering is one outline, and no script addresses its letters: it is wiped away by a mask ahead of the pen.
    assert.equal(await b.run(`document.querySelectorAll("#wordmark .km-word").length + " " + document.querySelectorAll("#wordmark .km-hand path").length`), "1 12");
    const mark = () => b.run(`(w => [w.getAttribute("aria-pressed"), (x => x <= -700 ? "shown" : x >= 8302 ? "wiped" : "partly")(+document.getElementById("kmFade").getAttribute("x1")), [...w.querySelectorAll(".km-hand path")].filter(p => p.style.visibility === "visible" && parseFloat(p.style.strokeDashoffset) === 0).length].join(" "))(document.getElementById("wordmark"))`);
    const settled = async want => { for (let i = 0; i < 80 && (await mark()) !== want; i++) await new Promise(r => setTimeout(r, 100)); return mark(); };
    assert.equal(await mark(), "false shown 0");
    await b.run(`document.getElementById("wordmark").click()`);
    assert.equal(await settled("true wiped 12"), "true wiped 12");
    // The hand ends where the lettering ends, to within its line.
    assert.ok(await b.run(`(w => Math.abs(w.querySelector(".km-hand").getBoundingClientRect().right - w.querySelector(".km-word").getBoundingClientRect().right))(document.getElementById("wordmark"))`) < 3);
    await b.run(`document.getElementById("wordmark").click()`);
    assert.equal(await settled("false shown 0"), "false shown 0");
    await b.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    assert.match(await b.run(`document.querySelector("#sources li .source-note").textContent`), /^[\d,]+ entries \(as of \d{1,2}\/\d{1,2}\/\d{4}\)\. CC BY-SA 4\.0\.$/);
    assert.equal(await b.run(`document.querySelector("#sources li:nth-child(6) .source-note").textContent`), "Wiktionary’s sound rules. CC BY-SA 4.0.");
    assert.equal(await b.run(`/The other way|Last copied/.test(document.getElementById("aboutDetails").textContent)`), false);
    await b.run(`document.getElementById("aboutDetails").open = false; scrollTo(0, 0)`);
    assert.equal(await b.run(`document.querySelectorAll(".examples button").length`), 3);
    await b.type("ខ្ញុំ");
    await new Promise(r => setTimeout(r, 1000));
    assert.equal(await b.run(text("status")), "1 lemma");
    await b.type("កម្ពុជា");
    assert.deepEqual(await b.run(L), ["កម្ពុជា"]);
    assert.equal(await b.run(`document.querySelectorAll(".result-row").length`), 5);
    assert.equal(await b.run(`document.querySelectorAll(".result-text")[4].textContent`), "/kam.pu.ciə/");

    assert.equal(await b.run(`document.querySelectorAll(".result-row a").length`), 0);
    assert.equal(await b.run(`document.querySelector(".lemma-card .article-link").href`), "https://en.wiktionary.org/wiki/" + encodeURIComponent("កម្ពុជា") + "#Khmer");
    assert.match(await b.run(`document.querySelector(".lemma-meaning").textContent`), /^Cambodia/);
    await b.run(pick(0));
    assert.equal(await b.run(`document.querySelector("#meanings .field-label").textContent`), "Meaning (from Wiktionary)");
    await b.type("រេមប៊ឺ");
    assert.equal(await b.run(`document.querySelectorAll("#lemmaGrid .article-link, #lemmaGrid .lemma-meaning").length < document.querySelectorAll(".lemma-card").length * 2`), true);
    await b.type("កម្ពុជា");

    // A reviewed form of another word names that word, on its card and in the editor. The words are made up, so that no
    // entry of Wiktionary can change them.
    await b.run(`(R => { for (const w of ["ហាហិហោ", "ហាហេហោ"]) R.words.set(w, { r: "=", src: "google", n: 0, lists: 1 }); R.addMeanings("ហាហេហោ\\t\\tnoun:laughter"); R.addReviewed({ forms: [["ហាហិហោ", "ហាហេហោ", "short form of"]], notes: [] }); })(KhmerRomanizer)`);
    await b.type("ហាហិហោ");
    assert.equal(await b.run(`document.querySelector(".lemma-meaning").textContent`), "short form of ហាហេហោ: laughter");
    await b.run(pick(0));
    assert.match(await b.run(`document.getElementById("meanings").textContent`), /^Meaning \(from ហាហេហោ in Wiktionary\)Short form of ហាហេហោ \(.+\)\.nounlaughter$/);

    // Names get a row only when the context shows one.
    await b.type("រតនៈ"); await b.run(pick(0));
    assert.equal(await b.run(`document.querySelector("#nameSpellings p").textContent`), "Rathanak, Rotanak, or Rattanak");
    await b.type("លោក សុខ វណ្ណឌី បានទៅ");
    assert.equal(await b.run(`[...document.querySelectorAll(".result-row")].at(-1).querySelector(".sys-name").textContent`), "Names (as usually spelled)");
    assert.match(await b.run(`[...document.querySelectorAll(".result-text")].at(-1).textContent`), /^Sok Vann?d[iy]$/);
    await b.run(`document.getElementById("namesBox").click()`);
    assert.equal(await b.run(`document.querySelectorAll(".result-row").length`), 5);
    await b.run(`document.getElementById("namesBox").click()`);

    // Signs are explained, and text that is not Khmer stays in one piece.
    await b.type("ខ្មែរ។ 3.12 ខ្មែរៗ");
    assert.deepEqual(await b.run(`[...document.querySelectorAll(".lemma-mark")].map(n => n.firstChild.data)`), ["។", "3.12", "ៗ"]);
    assert.match(await b.run(`document.querySelector(".lemma-mark .tip").textContent`), /ends a sentence/);
    // Explanations stay on the page, shown or not.
    const fits = `document.documentElement.scrollWidth <= innerWidth`;
    await b.type("ភាសាខ្មែរ។ ។ល។ ៙ ៚ ៕ ៏");
    assert.ok(await b.run(fits));
    for (let k = 0; k < 6; k++) assert.ok(await b.run(`(() => { document.querySelectorAll(".lemma-mark")[${k}].focus(); const r = document.activeElement.querySelector(".tip").getBoundingClientRect(); return r.width > 50 && r.left >= 0 && r.right <= innerWidth && ${fits}; })()`), "sign " + k);
    await b.type("កម្ពុជា");

    // The online look-up: off until asked for, then only for lemmas the copy lacks; a failure is said under the tick.
    await b.run(`window.sent = []; window.fetch = async u => { sent.push(decodeURIComponent(String(u)).replaceAll("+", " ")); if (window.down) throw new Error("offline");
      const j = x => ({ ok: true, json: async () => x }), t = "ឆ្លុបឃ្លា";
      return String(u).includes("api.php") ? j({ query: { pages: [{ title: t, revisions: [{ timestamp: "2099-01-01T00:00:00Z", slots: { main: { content: "==Khmer==\\n{{km-IPA|ឆ្លប-ឃ្លា}}\\n" } } }] },
        { title: "កម្ពុជា", revisions: [{ timestamp: window.edited || "2020-01-01T00:00:00Z", slots: { main: { content: "==Khmer==\\n{{km-IPA|កា-ពុ-ជា}}\\n" } } }] }] } })
        : j({ km: [{ partOfSpeech: "Noun", definitions: [{ definition: "<b>made-up</b> word" }] }] }); }`);
    await b.run(`localStorage.setItem("khmeroman.corrections", '{"words":{"ឆ្លុបឃ្លា":""}}'); dispatchEvent(new StorageEvent("storage", { key: "khmeroman.corrections" }))`);
    await b.type("កម្ពុជា ឆ្លុបឃ្លា"); await new Promise(r => setTimeout(r, 1200));
    assert.equal(await b.run(`sent.length`), 0);
    assert.equal(await b.run(text("network")), "Offline");
    await b.run(`window.down = true; document.getElementById("online").click()`); await new Promise(r => setTimeout(r, 1200));
    assert.equal(await b.run(`document.querySelectorAll(".article-link").length`), 1);
    assert.equal(await b.run(text("network")), "Online look-up enabled");
    assert.match(await b.run(text("onlineHelp")), /^wiktionary\.org could not be reached\. The built-in copy is used/);
    // Without a network connection the tick is grayed and keeps its choice, nothing is sent, and the label says Offline.
    const sentBefore = await b.run(`sent.length`);
    await b.run(`Object.defineProperty(navigator, "onLine", { get: () => window.cut !== true, configurable: true }); window.cut = true; dispatchEvent(new Event("offline")); document.getElementById("khmerInput").dispatchEvent(new Event("input"))`); await new Promise(r => setTimeout(r, 1200));
    assert.deepEqual(await b.run(`[document.getElementById("online").disabled, document.getElementById("online").checked, ${text("network")}, sent.length - ${sentBefore}]`), [true, true, "Offline", 0]);
    assert.match(await b.run(text("onlineHelp")), /^No network connection\. The built-in copy is used/);
    assert.equal(await b.run(`document.getElementById("online").closest("label").title`), "Unavailable: no network connection");
    await b.run(`window.cut = false; dispatchEvent(new Event("online"))`);
    assert.deepEqual(await b.run(`[document.getElementById("online").disabled, ${text("network")}, document.getElementById("online").closest("label").title]`), [false, "Online look-up enabled", ""]);
    await b.run(`window.down = false; document.getElementById("khmerInput").dispatchEvent(new Event("input"))`); await new Promise(r => setTimeout(r, 1400));
    assert.deepEqual(await b.run(`[...document.querySelectorAll(".lemma-meaning")].at(-1).textContent`), "made-up word");
    assert.match(await b.run(text("onlineHelp")), /^Sends components of your text to wiktionary\.org/);
    assert.match(await b.run(first), /chlɑpkhliə/);
    // An entry the copy has is taken anew only when it was edited since.
    assert.match(await b.run(first), /^kampuciə/);
    await b.run(`document.getElementById("online").click(); localStorage.removeItem("khmeroman.corrections"); dispatchEvent(new StorageEvent("storage", { key: "khmeroman.corrections" }))`);
    await b.type("កម្ពុជា");

    // Splitting, then joining back, leaves no correction behind.
    await b.run(`${pick(0)}; ${cut(1)}`);
    assert.deepEqual(await b.run(L), ["កម្ពុ", "ជា"]);
    await b.run(`${pick(0)}; ${join}`);
    assert.deepEqual(await b.run(L), ["កម្ពុជា"]);
    assert.deepEqual(await b.run(saved), { words: {}, splits: {} });

    // A join that grows out of another replaces it.
    await b.type("នូរេមប៊ឺក");
    for (let n = await b.run(`${L}.length`); n > 1; n--) await b.run(`${pick(0)}; ${join}`);
    assert.deepEqual(await b.run(saved), { words: { "នូរេមប៊ឺក": "" }, splits: {} });
    await b.run(`document.getElementById("correctionsDetails").open = true`); await new Promise(r => setTimeout(r, 100));
    await b.run(`document.querySelector(".corr-remove:not(.corr-edit)").click()`);
    assert.equal(await b.run(`document.activeElement.id`), "undoRemove");

    // Joining, then splitting at the same place, leaves nothing; the list shows where the lemmas divide.
    await b.type("កម្ពុជាជា");
    await b.run(`${pick(0)}; ${join}`);
    assert.deepEqual(await b.run(`[".corr-from", ".corr-to"].map(c => document.querySelector(c).textContent)`), ["kampuciə | ciə", "kampuciə ciə"]);
    await b.run(`${pick(0)}; ${cut(2)}`);
    assert.deepEqual(await b.run(saved), { words: {}, splits: {} });

    // A split part joined with the lemma after it
    await b.type("កម្ពុជាជា");
    await b.run(`${pick(0)}; ${cut(1)}`);
    assert.deepEqual(await b.run(L), ["កម្ពុ", "ជា", "ជា"]);
    await b.run(`${pick(1)}; ${join}`);
    assert.deepEqual(await b.run(L), ["កម្ពុ", "ជាជា"]);
    assert.deepEqual(await b.run(saved), { words: {}, splits: { "កម្ពុជាជា": ["កម្ពុ", "ជាជា"] } });
    await b.run(`document.querySelector(".corr-remove:not(.corr-edit)").click()`);

    // A dictionary's own reading cannot be saved again. A typed one survives a split and a join, a redraw, and a resize.
    await b.type("សមុទ្រ");
    await b.run(pick(0));
    assert.equal(await b.run(`document.getElementById("saveBtn").disabled`), true);
    const type = r => `(() => { const r = document.getElementById("editReading"); r.value = ${JSON.stringify(r)}; r.dispatchEvent(new Event("input")); })()`;
    await b.run(`${type("សៈ-មុទ")}; document.getElementById("editReading").focus(); dispatchEvent(new Event("resize")); document.querySelectorAll("#systems input")[4].click(); document.querySelectorAll("#systems input")[4].click()`);
    assert.equal(await b.run(`document.getElementById("editReading").value`), "សៈ-មុទ");
    await b.run(`document.getElementById("editReading").focus(); dispatchEvent(new Event("resize"))`);
    assert.equal(await b.run(`document.activeElement.id`), "editReading");
    await b.run(`document.getElementById("editorForm").requestSubmit(); ${pick(0)}; ${cut(0)}; ${pick(0)}; ${join}`);
    assert.deepEqual(await b.run(saved), { words: { "សមុទ្រ": "សៈ-មុទ" }, splits: {} });
    await b.run(`document.querySelector(".corr-remove:not(.corr-edit)").click()`);

    // Readings: a bad one is refused, a good one survives a reload and another tab's change.
    await b.type("កម្ពុជា");
    const read = r => `(() => { const r = document.getElementById("editReading"); r.value = ${JSON.stringify(r)}; r.dispatchEvent(new Event("input")); })()`;
    for (const r of ["khmer", "ាក"]) { await b.run(`document.getElementById("lemmaEditor") || ${pick(0)}; ${read(r)}`); assert.equal(await b.run(`document.getElementById("saveBtn").disabled && !document.getElementById("editError").hidden`), true); }
    await b.run(`localStorage.setItem("khmeroman.corrections", '{"words":{"ភាសា":"ភា-សា"}}'); ${read("កា-ពុ-ជា")}; document.getElementById("editorForm").requestSubmit()`);
    assert.equal(await b.run(first), "kaapuciə");
    assert.deepEqual(Object.keys((await b.run(saved)).words).sort(), ["កម្ពុជា", "ភាសា"].sort());
    await b.run(`location.reload()`).catch(() => {});
    // The page is waited for, not a fixed time: a busy machine loads it slowly.
    for (let k = 0; k < 100; k++) { await new Promise(r => setTimeout(r, 100)); if (await b.run(`document.readyState === "complete" && !!document.querySelector("#sources li") && !!document.getElementById("khmerInput")`).catch(() => false)) break; }
    await new Promise(r => setTimeout(r, 300));
    await b.type("កម្ពុជា");
    assert.equal(await b.run(first), "kaapuciə");

    // Focus and state of the editor
    await b.type("កម្ពុជា ភាសា");
    await b.run(`${pick(0)}; ${pick(1)}`);
    assert.equal(await b.run(`document.querySelectorAll('.lemma-open[aria-expanded="true"]').length + document.querySelectorAll("#lemmaEditor").length`), 2);
    await b.run(`document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
    assert.equal(await b.run(`document.activeElement.className.includes("lemma-open") && !document.getElementById("lemmaEditor")`), true);

    // The marks between lemmas are not text: selecting a row and copying it give the same line.
    assert.equal(await b.run(first), "kaapuciə phiəsaa");
    assert.equal(await b.run(`(() => { const s = getSelection(); s.selectAllChildren(document.querySelectorAll(".result-text")[3]); return s.toString(); })()`), "kaapuciə phiəsaa");

    await b.run(`(async () => { const d = new DataTransfer(); d.items.add(new File([JSON.stringify({ words: { "ទំាង": "ទាំង", "ខ្មែរ": "hello", x: "ក" } })], "c.json")); const i = document.getElementById("importFile"); i.files = d.files; i.dispatchEvent(new Event("change")); await new Promise(r => setTimeout(r, 300)); })()`);
    assert.equal(await b.run(text("correctionsMessage")), "1 correction imported. 2 entries were not valid and left out.");

    await b.run(`document.querySelector("#systems input").click()`);
    assert.equal(await b.run(`document.querySelectorAll(".result-row").length`), 4);
    const theme = await b.run(`document.documentElement.dataset.theme`);
    await b.run(`document.getElementById("themeToggle").click()`);
    assert.notEqual(await b.run(`document.documentElement.dataset.theme`), theme);
    assert.ok(await b.run(`document.documentElement.scrollWidth <= innerWidth`), "no sideways scrolling");
    // Every sign of the Khmer blocks at once: nothing is wider than the page or its card, and each sign is explained by name.
    await b.type("កខគឃងឝឞឣឤឥឦឱឲឳ ក្ខ្គ្ឃ្ង្ច្ឆាិីឹឺុូួើឿៀេែៃោៅំះៈ៉៊់៌៍៎៏័៑្៓។៕៖ៗ៘៙៚៛ៜ៝០១២៰៱៲᧠᧡᧢᧰᧱᧿");
    assert.ok(await b.run(`document.documentElement.scrollWidth <= document.documentElement.clientWidth`));
    assert.equal(await b.run(`[...document.querySelectorAll(".lemma-card")].filter(c => c.querySelector(".lemma-khmer").getBoundingClientRect().right > c.getBoundingClientRect().right).length`), 0);
    assert.equal(await b.run(`[...document.querySelectorAll(".lemma-mark")].filter(n => !n.querySelector(".tip b")).length`), 0);
    assert.match(await b.run(`[...document.querySelectorAll(".lemma-mark")].find(n => n.firstChild.data === "◌ះ").querySelector(".tip").textContent`), /Reahmuk.*ah ~ eah.*final h/su);
    assert.equal(await b.run(`[...document.querySelectorAll(".result-text")].filter(n => /[\\u1780-\\u17FF\\u19E0-\\u19FF]/u.test(n.textContent)).length`), 0);
    // A vowel sign after a bracket keeps its own explanation, and a join next to listed letters is kept.
    await b.type("(ា");
    assert.match(await b.run(`[...document.querySelectorAll(".lemma-mark")].at(-1).querySelector(".tip").textContent`), /Srak/);
    await b.type("ខ្មែរកខគ");
    await b.run(`document.querySelector(".lemma-open").click()`);
    await b.run(join); await new Promise(r => setTimeout(r, 300));
    assert.deepEqual(await b.run(`[...document.querySelectorAll(".lemma-khmer")].map(n => n.textContent)`), ["ខ្មែរក", "ខ", "គ"]);
    // The editor stays, on the lemma just made, and says whose doing it is. A lemma of two pieces splits at once.
    assert.deepEqual(await b.run(`[document.getElementById("editorKhmer").textContent, document.getElementById("editorStatus").textContent]`), ["ខ្មែរក", "Joined by you (read by rule)"]);
    assert.ok(await b.run(`document.getElementById("lemmaEditor").getBoundingClientRect().right <= document.documentElement.clientWidth`));
    await b.type("ភាសា");
    await b.run(`${pick(0)}; document.getElementById("splitBtn").click()`); await new Promise(r => setTimeout(r, 300));
    assert.deepEqual(await b.run(L), ["ភា", "សា"]);
    // The keyboard on the screen types at the cursor, and the physical keys only when asked.
    await b.type("");
    await b.run(`document.getElementById("keyboardBtn").click()`);
    const key = t => b.run(`[...document.querySelectorAll(".kb-key")].find(k => k.textContent === ${JSON.stringify(t)}).click()`);
    for (const t of ["ខ", "◌្", "ម", "Shift", "◌ែ", "រ"]) await key(t);
    assert.equal(await b.run(`document.getElementById("khmerInput").value`), "ខ្មែរ");
    await new Promise(r => setTimeout(r, 400));
    assert.equal(await b.run(`document.querySelector(".lemma-khmer").textContent`), "ខ្មែរ");
    const press = async (code, k) => { await b.send("Input.dispatchKeyEvent", { type: "rawKeyDown", code, key: k }); await b.send("Input.dispatchKeyEvent", { type: "keyUp", code, key: k }); };
    await b.run(`document.getElementById("khmerInput").focus()`);
    await press("KeyK", "k");
    assert.equal(await b.run(`document.getElementById("khmerInput").value`), "ខ្មែរ");
    await b.run(`document.querySelector(".kb-physical input").click()`);
    await press("KeyK", "k");
    assert.equal(await b.run(`document.getElementById("khmerInput").value`), "ខ្មែរក");
    await key("⌫");
    assert.equal(await b.run(`document.getElementById("khmerInput").value`), "ខ្មែរ");
    await new Promise(r => setTimeout(r, 200));   // the page is redrawn 80 ms after a key, which closes an editor
    // The keyboard types in the field that has the cursor. The button inside the editor's field closes a keyboard that
    // is there already and opens it there again, and Esc then closes the keyboard and leaves the editor open.
    await b.run(pick(0));
    await b.run(`document.getElementById("editReading").focus(); document.querySelector(".field-kb").click()`);
    assert.equal(await b.run(`document.getElementById("keyboardPanel").hidden`), true);
    await b.run(`document.getElementById("khmerInput").focus(); document.querySelector(".field-kb").click()`);
    assert.deepEqual(await b.run(`[document.activeElement.id, document.getElementById("keyboardPanel").hidden, document.querySelector(".field-kb").getAttribute("aria-pressed")]`), ["editReading", false, "true"]);
    await b.run(`document.getElementById("editReading").value = ""`);
    for (const t of ["ខ", "◌្", "ម"]) await key(t);
    await press("KeyK", "k");
    assert.deepEqual(await b.run(`[document.getElementById("editReading").value, document.getElementById("khmerInput").value]`), ["ខ្មក", "ខ្មែរ"]);
    // The text stops short of the button, which sits inside the field.
    assert.ok(await b.run(`(() => { const f = document.getElementById("editReading"), k = document.querySelector(".field-kb"), r = f.getBoundingClientRect(), q = k.getBoundingClientRect(); return getComputedStyle(k).display === "none" || q.right <= r.right && q.left >= r.right - parseFloat(getComputedStyle(f).paddingRight); })()`));
    await press("Escape", "Escape");
    assert.deepEqual(await b.run(`[document.getElementById("keyboardPanel").hidden, !!document.getElementById("lemmaEditor"), document.getElementById("keyboardBtn").getAttribute("aria-pressed")]`), [true, true, "false"]);
    // The Tab key draws the ring of the editor's field.
    await press("Tab", "Tab");
    await b.run(`document.getElementById("editReading").focus()`);
    assert.equal(await b.run(`getComputedStyle(document.getElementById("editReading")).outlineStyle`), "solid");
    await b.run(`document.getElementById("closeEditorBtn").click()`);
    // A sign beside a card stands midway between it and the next one.
    await b.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await b.type("ទៅផ្សារ។ ស");
    assert.deepEqual(await b.run(`(() => { const m = document.querySelector(".lemma-mark").getBoundingClientRect(), g = document.querySelector(".lemma-group"); return [m.left - g.firstElementChild.getBoundingClientRect().right, g.nextElementSibling.getBoundingClientRect().left - m.right]; })()`), [5, 5]);
    // A click that opens the editor puts the cursor in its field without the ring, even after the Tab key was used.
    await press("Tab", "Tab");
    const at = await b.run(`(() => { const r = document.querySelector(".lemma-open").getBoundingClientRect(); return [r.left + 20, r.top + 20]; })()`);
    for (const type of ["mousePressed", "mouseReleased"]) await b.send("Input.dispatchMouseEvent", { type, x: at[0], y: at[1], button: "left", clickCount: 1 });
    await new Promise(r => setTimeout(r, 300));
    assert.deepEqual(await b.run(`[document.activeElement.id, getComputedStyle(document.activeElement).outlineStyle]`), ["editReading", "none"]);
    // A fast selection can end on the page margin and click the common ancestor.
    const drag = await b.run(`(() => {
      const f = document.getElementById("editReading");
      f.scrollIntoView({ block: "center", behavior: "instant" });
      f.setSelectionRange(0, 0);
      const r = f.getBoundingClientRect();
      return [r.left + 3, r.top + r.height / 2, f.value];
    })()`);
    const mouse = (type, x, buttons) => b.send("Input.dispatchMouseEvent", {
      type, x, y: drag[1], button: "left", buttons, clickCount: 1
    });
    await mouse("mousePressed", drag[0], 1);
    await mouse("mouseMoved", 1260, 1);
    await mouse("mouseReleased", 1260, 0);
    assert.deepEqual(await b.run(`(() => { const f = document.getElementById("editReading"); return f && [f.value, f.selectionStart, f.selectionEnd]; })()`), [drag[2], 0, drag[2].length]);
    // An open keyboard moves to the field whose button is pressed, and that button alone is held down. When the page
    // builds the editor anew, the keyboard goes on typing in its field.
    await b.run(`document.getElementById("khmerInput").focus(); document.getElementById("keyboardBtn").click()`);
    await b.run(`document.querySelector(".field-kb").click()`);
    assert.deepEqual(await b.run(`[document.getElementById("keyboardPanel").hidden, document.activeElement.id, document.querySelector(".field-kb").getAttribute("aria-pressed"), document.getElementById("keyboardBtn").getAttribute("aria-pressed")]`), [false, "editReading", "true", "false"]);
    await b.run(`document.getElementById("editReading").value = ""`);
    await key("ក");
    await b.run(`document.querySelector(".systems-bar input[type=checkbox]").click()`); await new Promise(r => setTimeout(r, 300));
    await key("ខ");
    assert.deepEqual(await b.run(`[document.getElementById("editReading").value, document.getElementById("khmerInput").value, document.querySelector(".field-kb").getAttribute("aria-pressed")]`), ["កខ", "ទៅផ្សារ។ ស", "true"]);
    await b.run(`document.querySelector(".systems-bar input[type=checkbox]").click()`); await new Promise(r => setTimeout(r, 300));
    // Esc closes the keyboard first, wherever the cursor is, and the editor stays.
    await b.run(`document.getElementById("closeEditorBtn").focus()`);
    await press("Escape", "Escape");
    assert.deepEqual(await b.run(`[document.getElementById("keyboardPanel").hidden, !!document.getElementById("lemmaEditor")]`), [true, true]);
    await b.run(`document.getElementById("closeEditorBtn").click()`);
    // A reading needs a Khmer letter in every syllable: two hyphens in a row, or a sign alone, are mistakes. A hyphen
    // with nothing after it changes nothing here, so it cannot be saved, and is no mistake.
    await b.type("ទៅផ្សារ"); await b.run(pick(1));
    const typed = v => b.run(`(() => { const f = document.getElementById("editReading"); f.value = ${JSON.stringify(v)}; f.dispatchEvent(new Event("input", { bubbles: true })); return [document.getElementById("saveBtn").disabled, document.getElementById("editError").hidden]; })()`);
    assert.deepEqual(await typed("ផ្សារ-"), [true, true]);
    assert.deepEqual(await typed("ផ្សារ--ថ"), [true, false]);
    assert.deepEqual(await typed("ផ្សារ-ៈ"), [true, false]);
    assert.deepEqual(await typed("ផ្សារ-ថ"), [false, true]);
    // The keyboard has a hyphen of its own, which the layout lacks.
    await b.run(`document.getElementById("editReading").focus(); document.querySelector(".field-kb").click()`);
    await b.run(`document.querySelector(".kb-hyphen").click()`); await key("ក");
    assert.equal(await b.run(`document.getElementById("editReading").value`), "ផ្សារ-ថ-ក");
    // Folded, the keyboard is a round button in the bottom right corner, and still the keyboard of its field; the
    // button opens it again.
    await b.run(`document.querySelector('.kb-panel [aria-label="Minimize the keyboard"]').click()`);
    assert.deepEqual(await b.run(`(() => { const f = document.querySelector(".kb-fab"), r = f.getBoundingClientRect(); return [document.getElementById("keyboardPanel").hidden, f.hidden, document.documentElement.clientWidth - r.right, document.documentElement.clientHeight - r.bottom, document.querySelector(".field-kb").getAttribute("aria-pressed")]; })()`), [true, false, 16, 16, "true"]);
    await b.run(`document.querySelector(".kb-fab").click()`);
    assert.deepEqual(await b.run(`[document.getElementById("keyboardPanel").hidden, document.querySelector(".kb-fab").hidden]`), [false, true]);
    await press("Escape", "Escape");
    // A saved reading leaves the editor open. It is listed last, marked, after those of the dictionaries, and the trash
    // can shows only while it is the reading in the field.
    await typed("ផ្សារ-ថ");
    await b.run(`document.getElementById("saveBtn").click()`); await new Promise(r => setTimeout(r, 400));
    assert.deepEqual(await b.run(`[document.getElementById("editorKhmer").textContent, document.getElementById("alternativesLabel").textContent, [...document.querySelectorAll("#alternatives button")].map(x => x.dataset.r + (x.matches(".is-own") ? "*" : "")), document.getElementById("resetBtn").hidden]`), ["ផ្សារ", "Readings:", ["ផ្សារ", "ផ្សារ-ថ*"], false]);
    await b.run(`document.querySelector("#alternatives button").click()`);
    assert.equal(await b.run(`document.getElementById("resetBtn").hidden`), true);
    await b.run(`document.querySelector("#alternatives .is-own").click(); document.getElementById("resetBtn").click()`); await new Promise(r => setTimeout(r, 400));
    assert.deepEqual(await b.run(`[!!document.getElementById("lemmaEditor"), document.getElementById("editReading").value, ${saved}.words["ផ្សារ"] === undefined]`), [true, "ផ្សារ", true]);
    // The parts of the editor reach its right edge, and it is padded alike above and below.
    assert.deepEqual(await b.run(`(() => { const e = document.getElementById("lemmaEditor").getBoundingClientRect(), m = document.getElementById("meanings").getBoundingClientRect(), f = document.getElementById("editorFields").getBoundingClientRect(), t = document.querySelector(".editor-top").getBoundingClientRect(); return [Math.round(m.right - f.right), Math.round(t.right - m.right), Math.round((e.bottom - m.bottom) - (t.top - e.top))]; })()`), [0, 0, 0]);
    // No reading the dictionaries hold is called a mistake: neither the forms that end in a hyphen or a dash, nor those
    // written with Wiktionary's apostrophe, which may be typed too.
    for (const w of ["ទូរទស្សន៍", "បុព្វ", "នគរ"]) {
      await b.type(w); await b.run(pick(0));
      assert.ok(await b.run(`document.getElementById("editError").hidden && [...document.querySelectorAll("#alternatives button")].every(x => { x.click(); return document.getElementById("editError").hidden && x.getAttribute("aria-pressed") === "true"; })`), w);
    }
    await b.type("ទូរទស្សន៍"); await b.run(pick(0));
    assert.deepEqual(await typed("ទូ-រ’-ទ័ស"), [false, true]);
    await b.type("សុខ"); await b.run(pick(0));
    assert.ok(await b.run(`[...document.querySelectorAll("#alternatives button")].every(x => { x.click(); return document.getElementById("editError").hidden; })`));
    // A saved reading that changes how the text is cut leaves the editor on the lemma it was saved for.
    await b.type("សាលារៀនភាសារៀន"); await b.run(`[...document.querySelectorAll(".lemma-open")].at(-1).click()`);
    assert.equal(await b.run(`document.getElementById("editorKhmer").textContent`), "រៀន");
    await typed("រៀ-ន");
    await b.run(`document.getElementById("saveBtn").click()`); await new Promise(r => setTimeout(r, 400));
    assert.deepEqual(await b.run(`[document.getElementById("editorKhmer").textContent, document.activeElement.id, document.querySelector(".lemma-card.is-selected") === [...document.querySelectorAll(".lemma-card")].at(-1)]`), ["រៀន", "editReading", true]);
    // The pen of a correction opens the editor under its row, the lemma alone, with nothing to split or join. The
    // editor of the same lemma in the breakdown closes it and grays the pen; closed, the pen works again.
    await b.run(`document.getElementById("correctionsDetails").open = true`); await new Promise(r => setTimeout(r, 200));
    const pens = `[...document.querySelectorAll(".corr-edit")].filter(x => x.dataset.w === "រៀន").map(x => [x.dataset.w, x.disabled, x.getAttribute("aria-expanded")])`;
    assert.deepEqual(await b.run(pens), [["រៀន", true, "false"]]);
    await b.run(`document.getElementById("closeEditorBtn").click()`);
    assert.deepEqual(await b.run(pens), [["រៀន", false, "false"]]);
    await b.run(`[...document.querySelectorAll(".corr-edit")].find(x => x.dataset.w === "រៀន").click()`); await new Promise(r => setTimeout(r, 200));
    assert.deepEqual(await b.run(`[!!document.querySelector(".correction-row + .correction-editor #lemmaEditor"), document.getElementById("editorKhmer").textContent, document.getElementById("editReading").value, document.activeElement.id, document.getElementById("splitBtn").offsetParent, document.getElementById("joinBtn").offsetParent]`), [true, "រៀន", "រៀ-ន", "editReading", null, null]);
    assert.deepEqual(await b.run(pens), [["រៀន", false, "true"]]);
    // A change made elsewhere, here in the text box, leaves it open with what was being typed.
    await typed("រៀ-នៈ");
    await b.type("សាលារៀនភាសារៀន ");
    assert.deepEqual(await b.run(`[!!document.querySelector(".correction-editor #lemmaEditor"), document.getElementById("editReading").value]`), [true, "រៀ-នៈ"]);
    await typed("រៀ-នៈ");
    await b.run(`document.getElementById("saveBtn").click()`); await new Promise(r => setTimeout(r, 400));
    assert.deepEqual(await b.run(`[!!document.querySelector(".correction-editor #lemmaEditor"), ${saved}.words["រៀន"]]`), [true, "រៀ-នៈ"]);
    await b.run(`[...document.querySelectorAll(".lemma-open")].at(-1).click()`); await new Promise(r => setTimeout(r, 200));
    assert.deepEqual(await b.run(`[document.querySelectorAll("#lemmaEditor").length, !!document.querySelector(".correction-editor"), ${pens}[0][1], [...document.querySelectorAll(".corr-edit")].find(x => x.dataset.w === "រៀន").title]`), [1, false, true, "Already open in the breakdown"]);
    await b.run(`document.getElementById("resetBtn").click()`); await new Promise(r => setTimeout(r, 400));
    assert.equal(await b.run(`document.activeElement !== document.body`), true);
    // Saved from the list, the reading of the dictionaries is no correction: the row goes, even when the text does not
    // hold the lemma, the focus stays in the list, and a screen reader is told.
    await b.type("រៀន"); await b.run(pick(0)); await typed("រៀ-ន");
    await b.run(`document.getElementById("saveBtn").click()`); await new Promise(r => setTimeout(r, 400));
    await b.type("ក");
    await b.run(`[...document.querySelectorAll(".corr-edit")].find(x => x.dataset.w === "រៀន").click()`); await new Promise(r => setTimeout(r, 200));
    await typed("រៀន");
    await b.run(`document.getElementById("saveBtn").click()`); await new Promise(r => setTimeout(r, 400));
    assert.deepEqual(await b.run(`[${saved}.words["រៀន"] === undefined, !!document.getElementById("lemmaEditor"), document.activeElement.closest("#correctionsDetails") !== null, document.getElementById("editLive").textContent, document.getElementById("correctionsMessage").textContent]`), [true, false, true, "", "Correction removed."]);
    // A correction that keeps its lemma apart in the text on the screen is not dropped for reading as the dictionaries do.
    await b.type("កាន់"); await b.run(pick(0)); await typed("កន");
    await b.run(`document.getElementById("saveBtn").click()`); await new Promise(r => setTimeout(r, 400));
    await b.type("ទៅកាន់");
    const cards = await b.run(L);
    await b.run(`[...document.querySelectorAll(".corr-edit")].find(x => x.dataset.w === "កាន់").click()`); await new Promise(r => setTimeout(r, 200));
    await typed("កាន់");
    await b.run(`document.getElementById("saveBtn").click()`); await new Promise(r => setTimeout(r, 400));
    assert.deepEqual(await b.run(L), cards);
    // Corrections changed in another tab while an editor is open are taken in when it closes, and the focus is kept.
    await b.type("ទៅ"); await b.run(pick(0));
    const old = await b.run(`document.querySelector(".lemma-card .lemma-readings").textContent`);
    await b.run(`localStorage.setItem("khmeroman.corrections", JSON.stringify({ words: { "ទៅ": "តូវ" }, splits: {} })); dispatchEvent(new StorageEvent("storage", { key: "khmeroman.corrections" }))`);
    assert.equal(await b.run(`document.getElementById("editReading").value`), "ទៅ");
    await b.run(`document.getElementById("closeEditorBtn").click()`); await new Promise(r => setTimeout(r, 400));
    assert.deepEqual(await b.run(`[document.querySelector(".lemma-card .lemma-readings").textContent !== ${JSON.stringify(old)}, document.activeElement.className]`), [true, "lemma-open"]);
    await b.run(`localStorage.setItem("khmeroman.corrections", JSON.stringify({ words: {}, splits: {} })); dispatchEvent(new StorageEvent("storage", { key: "khmeroman.corrections" }))`);
    await b.run(`document.getElementById("closeEditorBtn")?.click(); document.getElementById("correctionsDetails").open = false`);
    await b.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    assert.deepEqual(await b.run('[typeof window.Khmercode, typeof window.KhmeromanImport, document.querySelector("#openText, #textFile, #legacyLayout, #legacyPreview, #legacyConvert"), document.getElementById("importFile").accept]'), ["undefined", "undefined", null, ".json"]);
    for (const input of ["¢º¨ºÎƒì¥ ¨Å£¨ðº„£š÷ ¢º¨ºÎƒì¥", "GkSrbBa©Úl ¬lIm:Un¦ ´cg;eTApSar", "  GkSrbBa©Úl ¬lIm:Un¦ ´cg;eTApSar\nhttps://example.com/a?b=+&q=%23#part\nខ្មែរ  "]) {
      await b.type(input);
      assert.deepEqual(await b.run('(()=>{const a=document.getElementById("legacyLink");return [a.closest("#legacyNote").hidden, a.getAttribute("href"), a.target, a.rel, document.getElementById("khmerInput").value, document.querySelector("#sisterLink").hash]})()'),
        [false, "../khmercode/index.html#text=" + encodeURIComponent(input), "_blank", "noopener noreferrer", input, ""]);
    }
    assert.equal(await b.run("legacyLink.querySelector('i').textContent"), "Khmercode");
    assert.deepEqual(await b.run('[legacyText.textContent,legacyLink.textContent]'), ["This looks like Khmer typed with a legacy (pre-Unicode) font.", "Convert this text in Khmercode?"]);
    assert.deepEqual(await b.run('(()=>{const a=legacyNote.closest(".input-card").getBoundingClientRect(), b=legacyNote.closest(".input-resize").getBoundingClientRect();return [a.right-b.right,a.bottom-b.bottom]})()'),[12,12]);
    await b.type("GkSrbBa©Úl ¬lIm:Un¦ ´cg;eTApSar ".repeat(2300));
    assert.deepEqual(await b.run('[document.querySelectorAll(".result-row").length, document.querySelector("#lemmaSection").hidden, document.querySelector("#status").textContent]'), [0, true, ""]);
    assert.deepEqual(await b.run('[document.querySelector("#legacyLink").getAttribute("href"), legacyText.textContent, legacyLink.textContent]'),
      ["../khmercode/index.html", "This looks like Khmer typed with a legacy (pre-Unicode) font.", "Convert this text in Khmercode?"]);
    // The longest text a link still takes arrives whole.
    await b.type("GkSrbBa©Úl ¬lIm:Un¦ ´cg;eTApSar ".repeat(900));
    assert.deepEqual(await b.run('(() => { const h = legacyLink.getAttribute("href"); return [h.length > 60000, decodeURIComponent(h.slice(h.indexOf("#text=") + 6)) === khmerInput.value, resultsBox.textContent, legacyText.textContent]; })()'),
      [true, true, "Convert your text with Khmercode and paste the output above to transcribe it.", "This looks like Khmer typed with a legacy (pre-Unicode) font."]);
    await b.run('document.querySelector("#clearBtn").click()');
    assert.deepEqual(await b.run('[document.querySelector("#legacyLink").hasAttribute("href"), document.querySelector("#khmerInput").value, document.activeElement.id]'), [false, "", "khmerInput"]);
    await b.type("អក្សរបញ្ចូល (លីម៉ូន) ខ្ញុំចង់ទៅផ្សារ");
    assert.ok(await b.run('document.querySelectorAll(".lemma-card").length') > 3);
    for (const t of ["Hello world, this is English.", "km/h and e-mail", "ភាសាខ្មែរ", "C’est l’été.", "Total: ¥1,200 (¥100 × 12)", "user123"]) {
      await b.type(t); assert.equal(await b.run(`document.getElementById("legacyNote").hidden`), true, t);
      // Without Khmer, a line says so in place of the transcriptions, and there is no breakdown.
      const none = !/[\u1780-\u17ff]/.test(t), line = "No Khmer could be identified in this text.";
      assert.deepEqual(await b.run('(async () => [resultsBox.textContent === "' + line + '", await new Promise(r => setTimeout(() => r(document.getElementById("status").textContent === "' + line + '"), 1000)), document.querySelectorAll(".result-row").length === 0, lemmaSection.hidden])()'), [none, none, none, none], t);
    }
    await b.type("១២៣"); assert.equal(await b.run('document.querySelectorAll(".result-row").length > 0'), true);
    await b.type("<img src=x onerror=alert(1)>ខ្មែរ");
    assert.equal(await b.run(`document.querySelectorAll("#resultsBox img, #lemmaGrid img").length`), 0);
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});

test("Breakdown has a single divider with only Names or no systems selected", { skip: !available, timeout: 120000 }, async () => {
  const b = await open();
  try {
    await b.type("ខ្ញុំទៅផ្សារ");
    assert.equal(await b.run('lemmaSection.matches(".results-panel")'), true);
    const heading = 'document.querySelector(".results-panel .card-label").textContent';
    assert.equal(await b.run(heading), "Transcription");
    await b.run('Array.from(systems.querySelectorAll("input:checked:not(#namesBox)")).slice(1).forEach(x => x.click())');
    assert.equal(await b.run('systems.querySelectorAll("input:checked:not(#namesBox)").length'), 1);
    assert.equal(await b.run(heading), "Transcription");
    assert.equal(await b.run('getComputedStyle(onlineHelp).visibility'), "hidden");
    assert.equal(await b.run('online.focus(); getComputedStyle(onlineHelp).visibility'), "visible");
    await b.run("online.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))");
    assert.equal(await b.run("getComputedStyle(onlineHelp).visibility"), "hidden");
    for (const count of [1, 0]) {
      await b.run('Array.from(systems.querySelectorAll("input:checked")).slice(0, '+(count ? '-1' : 'undefined')+').forEach(x=>x.click())');
      await new Promise(r => setTimeout(r, 300));
      assert.equal(await b.run('systems.querySelectorAll("input:checked").length'), count);
      assert.equal(await b.run(heading), "Transcription");
      assert.match(await b.run('resultsBox.textContent'), /system below/);
      assert.ok(await b.run('lemmaGrid.querySelectorAll(".lemma-khmer + .lemma-meaning").length'));
      assert.equal(await b.run('getComputedStyle(lemmaGrid.querySelector(".lemma-meaning")).borderTopWidth'), "0px");
    }
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});

test("Join with next follows the clicked occurrence when identical pairs overlap", { skip: !available, timeout: 90000 }, async () => {
  const word = "ព្រះរាជាណាចក្រកម្ពុជា";
  for (const i of [0, 1]) {
    const b = await open();
    try {
      await b.type(word.repeat(3));
      assert.deepEqual(await b.run(L), [word, word, word]);
      await b.run(pick(i) + "; " + join);
      assert.deepEqual(await b.run(L), i ? [word, word + word] : [word + word, word]);
      assert.equal(await b.run('document.querySelector(".is-selected .lemma-khmer").textContent'), word + word);
      assert.equal(await b.run('document.querySelector(".lemma-open[aria-expanded=true] .lemma-khmer").textContent'), word + word);
      await b.run('document.querySelector("#editReading").click()');
      assert.ok(await b.run('!!document.querySelector("#lemmaEditor")'));
      const where = await b.run('(()=>{const e=document.getElementById("lemmaTitle");e.scrollIntoView({block:"center",behavior:"instant"});const r=e.getBoundingClientRect();return {x:r.left+5,y:r.top+5}})()');
      for (const type of ["mousePressed", "mouseReleased"]) await b.send("Input.dispatchMouseEvent", { type, ...where, button: "left", clickCount: 1 });
      assert.equal(await b.run('!!document.querySelector("#lemmaEditor, .is-selected, .lemma-open[aria-expanded=true]")'), false);
      await b.type(word.repeat(3) + "។");
      assert.deepEqual((await b.run(L)).slice(0, 2), i ? [word, word + word] : [word + word, word]);
      assert.deepEqual(b.errors, []);
    } finally { await b.close(); }
  }
});

test("one gap between frames and around the separators, Breakdown included", { skip: !available && "no Edge or Chrome found", timeout: 60000 }, async () => {
  for (const width of [1032, 390]) {
    const b = await open({ width, height: 1000 });
    try {
      const gaps = `(() => { const r = e => e.getBoundingClientRect(), all = [...document.querySelectorAll(".ledger-rule, .workspace > *, #lemmaSection, .folded-stack")].filter(e => e.offsetParent && e.offsetHeight > 1); return all.slice(1).map((e, i) => Math.round(r(e).top - r(all[i]).bottom)); })()`;
      await new Promise(r => setTimeout(r, 700));
      assert.deepEqual(await b.run(gaps), [22, 22, 22], width + " px, empty");
      // The empty frame is as tall as Khmercode's: whole pixels, with the gap between frames above its capitals and under its buttons.
      if (width > 720) assert.equal(Math.round(await b.run(`resultsBox.getBoundingClientRect().height`) * 100) / 100, 115);
      // The frame of the transcriptions has the same space above it, with the title, as below it, with the systems.
      if (width > 720) assert.ok(await b.run(`(() => { const f = resultsBox.getBoundingClientRect(), p = resultsBox.closest(".results-panel").getBoundingClientRect(); return Math.abs((f.top - p.top) - (p.bottom - f.bottom)) < 0.6; })()`), "one space around the frame");
      await b.type("ព្រះរាជាណាចក្រកម្ពុជា");
      assert.deepEqual(await b.run(gaps), [22, 22, 22, 22], width + " px, with a breakdown");
    } finally { await b.close(); }
  }
});

test("Export and Import stand on the line of the note, above the buttons of the rows, and a line closes the list", { skip: !available, timeout: 60000 }, async () => {
  for (const width of [1280, 390]) {
    const b = await open({ width, mobile: width < 500 });
    try {
      const load = c => b.run(`(async () => { correctionsDetails.open = true; const dt = new DataTransfer(); dt.items.add(new File([${JSON.stringify(JSON.stringify(c))}], "c.json")); importFile.files = dt.files; importFile.dispatchEvent(new Event("change")); await new Promise(r => setTimeout(r, 400)); })()`);
      const lines = `[...document.querySelectorAll(".correction-row")].map(r => [getComputedStyle(r).borderTopWidth, getComputedStyle(r).borderBottomWidth])`;
      assert.deepEqual(await b.run(lines), []);
      await load({ words: { "ស្រុក": "ស្រុង", "ភូមិ": "ភូម" }, splits: { "កម្ពុជា": ["កម្ពុ", "ជា"] } });
      assert.deepEqual(await b.run(lines), [["1px", "1px"], ["0px", "1px"], ["0px", "1px"]], width + " px");
      const place = await b.run(`(() => { const r = s => document.querySelector(s).getBoundingClientRect(), mid = s => { const q = r(s); return (q.top + q.bottom) / 2; };
        const rows = [...document.querySelectorAll(".correction-row")].map(x => [...x.children].filter(c => c.offsetWidth).map(c => Math.round(c.getBoundingClientRect().left)));
        return { note: mid(".list-head .folded-note") - mid("#exportBtn"), level: mid("#importBtn") - mid("#exportBtn"), pen: r("#exportBtn").left - r(".corr-edit").left, trash: r("#importBtn").left - r(".corr-remove:not(.corr-edit)").left, rows }; })()`);
      for (const k of ["note", "level", "pen", "trash"]) assert.ok(Math.abs(place[k]) < 1, `${width} px, ${k}: ${place[k]}`);
      // A split has no pen, and its readings still line up with those of the rows above.
      assert.deepEqual(place.rows[2], place.rows[0], width + " px");
      assert.ok(await b.run("document.documentElement.scrollWidth <= innerWidth"));
      assert.deepEqual(b.errors, []);
    } finally { await b.close(); }
  }
});

test("corrections outlive a browser that refuses to save, a file replaces only what it says, and nothing typed is lost by a slip", { skip: !available, timeout: 120000 }, async () => {
  const b = await open();
  try {
    const load = c => b.run(`(async () => { const dt = new DataTransfer(); dt.items.add(new File([${JSON.stringify(JSON.stringify(c))}], "c.json")); importFile.files = dt.files; importFile.dispatchEvent(new Event("change")); await new Promise(r => setTimeout(r, 400)); return [correctionsMessage.textContent, correctionsCount.textContent]; })()`);
    assert.deepEqual(await load({ words: { "ស្រុក": "ស្រុង" } }), ["1 correction imported.", "(1)"]);
    assert.deepEqual(await load({ words: { "ស្រុក": "ស្រុន", "ភូមិ": "ភូម" } }), ["2 corrections imported, 1 in place of yours.", "(2)"]);
    // Full storage: what is kept in the page alone is still there after the next correction.
    await b.run("window.real = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }");
    assert.deepEqual(await load({ words: { "ផ្ទះ": "ផ្ទាស់" } }), ["1 correction imported. This browser refused to save it: it applies until the page is closed.", "(3)"]);
    assert.equal((await load({ words: { "ទឹក": "តឹក" } }))[1], "(4)");
    await b.run("Storage.prototype.setItem = real");
    assert.equal((await load({ words: { "បាយ": "បាក់" } }))[1], "(5)");
    assert.equal(await b.run("Object.keys(JSON.parse(localStorage.getItem('khmeroman.corrections')).words).length"), 5);
    // Clear can be undone, and a file dropped on the page does not take its place.
    await b.type("ខ្ញុំទៅផ្សារ"); await b.run("clearBtn.click()");
    assert.deepEqual(await b.run("[khmerInput.value, document.execCommand('undo'), khmerInput.value]"), ["", true, "ខ្ញុំទៅផ្សារ"]);
    assert.equal(await b.run("(() => { const dt = new DataTransfer(); dt.items.add(new File(['x'], 'a.txt')); return document.body.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true })); })()"), false);
    // On a small screen the label at the top shows while words are sent, and only then.
    await b.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await b.run("window.fetch = async () => ({ ok: true, json: async () => ({ query: { pages: [] } }) })");
    const pill = "[network.offsetWidth > 0, document.documentElement.scrollWidth <= innerWidth]";
    assert.deepEqual(await b.run(pill), [false, true]);
    await b.run("online.click()"); assert.deepEqual(await b.run(pill), [true, true]);
    await b.send("Emulation.setDeviceMetricsOverride", { width: 320, height: 700, deviceScaleFactor: 1, mobile: true });
    assert.deepEqual(await b.run("[...document.querySelector('.site-header').querySelectorAll('button:not([hidden]), .offline-pill')].map(e => e.getBoundingClientRect().right <= 304)"), [true, true, true]);
    await b.run("online.click()");
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});
test("a correction removed from the list can be brought back once, as it was and where it was", { skip: !available, timeout: 60000 }, async () => {
  const b = await open();
  try {
    const kept = `localStorage.getItem("khmeroman.corrections")`, pause = ms => new Promise(r => setTimeout(r, ms));
    const load = c => b.run(`(async () => { const dt = new DataTransfer(); dt.items.add(new File([${JSON.stringify(JSON.stringify(c))}], "c.json")); importFile.files = dt.files; importFile.dispatchEvent(new Event("change")); await new Promise(r => setTimeout(r, 300)); })()`);
    const bins = `[...document.querySelectorAll("#correctionsList .corr-remove:not(.corr-edit)")]`;
    // The message, whether the arrow is there, and where the focus is: a row, or what has it.
    const state = `[correctionsMessage.textContent, !undoRemove.hidden, document.activeElement.matches(".corr-remove") ? ${bins}.indexOf(document.activeElement) : document.activeElement.id]`;
    const other = text => b.run(`localStorage.setItem("khmeroman.corrections", ${JSON.stringify(text)}); dispatchEvent(new StorageEvent("storage", { key: "khmeroman.corrections" }))`);
    await b.run("correctionsDetails.open = true"); await pause(100);
    // The last one only says what the dictionaries do. With its lemma in the text, such a correction would not be kept anew.
    await load({ words: { "ស្រុក": "ស្រុង", "ភូមិ": "ភូម", "កាន់": "កាន់" }, splits: { "កម្ពុជាជា": ["កម្ពុ", "ជាជា"], "ខ្មែរជា": ["ខ្មែ", "រជា"] } });
    await b.type("កាន់");
    const all = await b.run(kept), count = await b.run(`${bins}.length`);
    assert.equal(count, 5);
    for (let k = 0; k < count; k++) {
      await b.run(`${bins}[${k}].focus(); ${bins}[${k}].click()`);
      assert.equal(await b.run(`${bins}.length`), count - 1);
      assert.deepEqual(await b.run(state), ["Correction removed.", true, Math.min(k, count - 2)], "removed " + k);
      await b.run("undoRemove.focus(); undoRemove.click()");
      assert.equal(await b.run(kept), all, "brought back " + k);
      assert.deepEqual(await b.run(`[...${state}, editLive.textContent]`), ["", false, k, "Correction restored."]);
    }
    // Typing leaves the offer alone. Closing the list, a file, another removal, and the same word from another tab end it.
    const remove = k => b.run(`${bins}[${k}].click()`), offered = () => b.run("!undoRemove.hidden && correctionsMessage.textContent === 'Correction removed.'");
    await remove(0); await b.type("ភាសា"); assert.equal(await offered(), true);
    await b.run("correctionsDetails.open = false"); await pause(100); await b.run("correctionsDetails.open = true"); await pause(100);
    assert.deepEqual(await b.run("[correctionsMessage.textContent, undoRemove.hidden]"), ["", true]);
    await remove(0); await load({ words: {} });
    assert.deepEqual(await b.run("[correctionsMessage.textContent, undoRemove.hidden]"), ["This file holds no usable corrections.", true]);
    await other(all); await remove(0); await remove(0); await b.run("undoRemove.click()");
    assert.deepEqual(await b.run(`Object.keys(JSON.parse(${kept}).words)`), ["ភូមិ", "កាន់"], "only the last one comes back");
    await remove(0); await other(all);
    assert.deepEqual(await b.run(`[correctionsMessage.textContent, undoRemove.hidden, ${bins}.length]`), ["", true, 5]);
    // The trash can of an editor opened in the list takes the row out as well. In the breakdown, the card stays open instead.
    await b.run(`document.querySelectorAll(".corr-edit")[1].click()`); await pause(200);
    await b.run("resetBtn.click()");
    assert.deepEqual(await b.run(`[...${state}, editLive.textContent]`), ["Correction removed.", true, 1, ""]);
    await b.run("undoRemove.click()");
    assert.equal(await b.run(kept), all);
    await b.type("ភូមិ"); await b.run(pick(0)); await b.run("resetBtn.click()");
    assert.deepEqual(await b.run("[!!document.getElementById('lemmaEditor'), undoRemove.hidden, correctionsMessage.textContent, editLive.textContent]"), [true, true, "", "Saved reading removed."]);
    // The last row leaves the focus on the arrow. A browser that refuses to save says so, and the arrow works all the same.
    await b.run("closeEditorBtn.click()"); await other('{"words":{"ស្រុក":"ស្រុង"},"splits":{}}');
    await b.run("window.real = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }");
    await remove(0);
    assert.deepEqual(await b.run(state), ["The correction applies now, but this browser refused to save it.", true, "undoRemove"]);
    await b.run("undoRemove.click()"); await b.run("Storage.prototype.setItem = real");
    assert.deepEqual(await b.run(`[${bins}.length, undoRemove.hidden]`), [1, true]);
    // That warning outlives the offer, as long as nothing is saved.
    await b.run("Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }"); await remove(0);
    await b.run("correctionsDetails.open = false"); await pause(100); await b.run("correctionsDetails.open = true"); await pause(100);
    assert.deepEqual(await b.run("[correctionsMessage.textContent, undoRemove.hidden]"), ["The correction applies now, but this browser refused to save it.", true]);
    await b.run("Storage.prototype.setItem = real"); await other('{"words":{"ស្រុក":"ស្រុង"},"splits":{}}');
    // What is done in a card does not end the offer, and nothing moves the card, even at the very end of the page.
    await b.type("កម្ពុជា ភាសា សាលា"); await b.run(`${bins}[0].click()`);
    const top = `Math.round(document.querySelector(".lemma-card.is-selected").getBoundingClientRect().top)`, save = r => `editReading.value = "${r}"; editReading.dispatchEvent(new Event("input", { bubbles: true })); saveBtn.click()`;
    await b.run(pick(1)); await b.run("scrollTo({ top: 99999, behavior: 'instant' })");
    assert.equal(await b.run(`(() => { const was = ${top}; ${save("ភា-សៃ")}; return ${top} - was; })()`), 0);
    assert.equal(await offered(), true);
    assert.equal(await b.run("editLive.textContent"), "Reading saved.");
    await b.run("undoRemove.click()");
    assert.deepEqual(await b.run(`JSON.parse(${kept}).words`), { "ស្រុក": "ស្រុង", "ភាសា": "ភា-សៃ" });
    // A new correction of the same word ends it.
    await b.run(`${bins}[1].click()`); assert.equal(await offered(), true);
    await b.run(pick(1)); await b.run(save("ភៃ-សា"));
    assert.deepEqual(await b.run(`[undoRemove.hidden, correctionsMessage.textContent, JSON.parse(${kept}).words["ភាសា"]]`), [true, "", "ភៃ-សា"]);
    await b.run("closeEditorBtn.click()");
    // A new correction of the same word that waits in another tab until the card closes stands as well.
    await other('{"words":{"ស្រុក":"ស្រុង","ភាសា":"ភា-សៃ"},"splits":{}}'); await b.run(`${bins}[1].click()`); await b.run(pick(0));
    await other('{"words":{"ស្រុក":"ស្រុង","ភាសា":"ភៃ-សា"},"splits":{}}'); assert.equal(await offered(), true);
    await b.run("undoRemove.click()");
    assert.deepEqual(await b.run(`[JSON.parse(${kept}).words["ភាសា"], undoRemove.hidden, ${bins}.length, document.activeElement.dataset.w]`), ["ភៃ-សា", true, 2, "ភាសា"]);
    // With fewer readings above it than before, the focus is still on the row that came back.
    await other('{"words":{"ភាសា":"ភា-សៃ","សាលា":"សៃ-លា","ស្រុក":"ស្រុង"},"splits":{"ខ្មែរជា":["ខ្មែ","រជា"]}}'); await b.run(`${bins}[2].click()`);
    for (const k of [1, 2]) await b.run(`${pick(k)}; resetBtn.click()`);
    await b.run("undoRemove.click()");
    assert.deepEqual(await b.run(`[${bins}.length, document.activeElement.dataset.w, Object.keys(JSON.parse(${kept}).words).length]`), [2, "ស្រុក", 1]);
    // With an editor open far down a long list, the row that comes back is in sight. Enter, held down, presses a button once.
    const long = Object.fromEntries(["កក", "កង", "កន", "កប", "កម", "កល", "កស", "ខង", "ខន", "ខប", "ខម", "ខល", "ខស", "គង", "គន", "គប", "គម", "គល", "គស", "ងង"].map(w => [w, "កា"]));
    await other(JSON.stringify({ words: long, splits: {} })); await remove(0);
    await b.run(`[...document.querySelectorAll(".corr-edit")].at(-1).click()`); await pause(200);
    await b.run("undoRemove.scrollIntoView({ block: 'end', behavior: 'instant' }); undoRemove.focus()");
    const enter = { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 };
    for (let k = 0; k < 4; k++) { await b.send("Input.dispatchKeyEvent", { type: "keyDown", ...enter, text: "\r", autoRepeat: k > 0 }); await pause(40); }
    await b.send("Input.dispatchKeyEvent", { type: "keyUp", ...enter }); await pause(100);
    assert.deepEqual(await b.run(`(r => [${bins}.length, ${bins}.indexOf(document.activeElement), r.top >= 0 && r.bottom <= innerHeight, !!document.getElementById("lemmaEditor")])(document.activeElement.getBoundingClientRect())`), [20, 0, true, false]);
    await other('{"words":{"ស្រុក":"ស្រុង"},"splits":{}}');
    // The arrow follows the words, in their line, at every width.
    for (const width of [1280, 721, 720, 390, 320]) {
      await b.send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 500 });
      await remove(0);
      const [gap, off, inside] = await b.run("(() => { const t = correctionsMessage.getBoundingClientRect(), u = undoRemove.getBoundingClientRect(); return [u.left - t.right, Math.abs((u.top + u.bottom) - (t.top + t.bottom)) / 2, u.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth]; })()");
      assert.ok(Math.abs(gap - 8) < 0.5 && off < 0.5 && inside, `${width} px: ${gap}, ${off}, ${inside}`);
      await b.run("undoRemove.click()");
    }
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});
test("the note across from a heading stands in the middle of its row, on whole pixels", { skip: !available, timeout: 60000 }, async () => {
  const b = await open({ width: 1280, height: 900 });
  try {
    await b.type("កម្ពុជា");
    for (const width of [1280, 900]) {
      await b.send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false });
      assert.deepEqual(await b.run("(() => { const h = document.querySelector('#lemmaSection .section-head').getBoundingClientRect(), n = document.querySelector('#lemmaSection .legend-note').getBoundingClientRect(); return [n.top - h.top, h.bottom - n.bottom].map(x => Math.round(x * 20) / 20); })()"), [4, 4]);
    }
  } finally { await b.close(); }
});
test("an action leaves the open card where it is on the screen, without a flicker", { skip: !available, timeout: 60000 }, async () => {
  const b = await open({ width: 1100, height: 900 });
  try {
    await b.run(`(i => { i.value = "ខ្ញុំស្រឡាញ់ភាសាខ្មែរ សួស្តីបង ខ្ញុំទៅផ្សារថ្ងៃនេះ"; i.dispatchEvent(new Event("input", { bubbles: true })); })(document.getElementById("khmerInput"))`);
    await new Promise(r => setTimeout(r, 300));
    const act = code => b.run(`(() => { const top = () => document.querySelector(".lemma-card.is-selected").getBoundingClientRect().top, was = top(); ${code}; return [Math.round(top() - was), getComputedStyle(document.getElementById("lemmaEditor")).animationName]; })()`);
    for (const k of [0, 4]) {
      await b.run(pick(k));
      assert.equal(await b.run(`getComputedStyle(document.getElementById("lemmaEditor")).animationName`), "riseIn");
      // Close to the end of the page, where it once jumped. At the very end, a page that gets shorter has to move.
      await b.run("scrollTo(0, document.documentElement.scrollHeight - innerHeight - 60)");
      assert.deepEqual(await act(`editReading.value = "ខ្ញុំ បាន ទៅ"; editReading.dispatchEvent(new Event("input", { bubbles: true })); saveBtn.click()`), [0, "none"], "saved " + k);
      assert.deepEqual(await act("resetBtn.click()"), [0, "none"], "removed " + k);
    }
    // A frame that is partly out of sight comes back into view with the next action, from either side.
    for (const side of ["top", "bottom"]) {
      await b.run(pick(4));
      await b.run(`(r => scrollBy({ top: ${side === "top" ? "r.top + 150" : "r.bottom - innerHeight - 150"}, behavior: "instant" }))(document.getElementById("lemmaEditor").getBoundingClientRect())`);
      await b.run(side === "top" ? `editReading.value = "ខ្ញុំ បាន ទៅ"; editReading.dispatchEvent(new Event("input", { bubbles: true })); saveBtn.click()` : "resetBtn.click()");
      await new Promise(r => setTimeout(r, 900));
      const [above, below] = await b.run(`(r => [r.top, innerHeight - r.bottom])(document.getElementById("lemmaEditor").getBoundingClientRect())`);
      assert.ok(above >= 0 && below >= 0, `whole again from the ${side}: ${above}, ${below}`);
    }
    // A word that comes twice is split in both places. The focus stays at the one that was open.
    await b.run(`(i => { i.value = "សួស្តី បង ខ្ញុំទៅផ្សារ\\n".repeat(4) + "សួស្តី បង"; i.dispatchEvent(new Event("input", { bubbles: true })); })(document.getElementById("khmerInput"))`);
    await new Promise(r => setTimeout(r, 300));
    const last = await b.run(`[...document.querySelectorAll(".lemma-card")].findLastIndex(c => c.textContent.includes("សួស្តី"))`);
    await b.run(pick(last));
    const was = await b.run(`document.querySelector(".lemma-card.is-selected").getBoundingClientRect().top`);
    await b.run(`splitBtn.click(); document.querySelector("#splitRow button")?.click()`);
    const now = await b.run(`(c => [c.getBoundingClientRect().top, [...document.querySelectorAll(".lemma-card")].indexOf(c) - document.querySelectorAll(".lemma-card").length])(document.activeElement.closest(".lemma-card"))`);
    assert.equal(now[1], -3, "the first piece of the last one");
    assert.ok(Math.abs(now[0] - was) < 2 || await b.run("scrollY + innerHeight >= document.documentElement.scrollHeight - 1"), `split: ${was} to ${now[0]}`);
    // A row deleted further down the list of corrections: the page stays there, whatever is open above it.
    const place = await b.run(`(async () => {
      const words = Object.fromEntries(["កក", "កង", "កន", "កប", "កម", "កល", "កស", "ខង", "ខន", "ខប", "ខម", "ខល", "ខស", "គង", "គន", "គប", "គម", "គល", "គស", "ងង"].map(w => [w, "កា"]));
      const dt = new DataTransfer(); dt.items.add(new File([JSON.stringify({ words, splits: {} })], "c.json"));
      correctionsDetails.open = true; importFile.files = dt.files; importFile.dispatchEvent(new Event("change"));
      await new Promise(r => setTimeout(r, 400));
      document.querySelectorAll(".corr-edit")[1].click();
      const bin = () => [...document.querySelectorAll("#correctionsList .corr-remove:not(.corr-edit)")][15];
      bin().scrollIntoView({ block: "center", behavior: "instant" });
      await new Promise(r => setTimeout(r, 200));
      bin().focus(); bin().click();
      await new Promise(r => setTimeout(r, 900));
      const r = document.activeElement.getBoundingClientRect();
      return [document.activeElement.matches(".corr-remove"), r.top > 0 && r.bottom < innerHeight];
    })()`);
    assert.deepEqual(place, [true, true]);
  } finally { await b.close(); }
});
