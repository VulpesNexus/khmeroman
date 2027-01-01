(function () {
  "use strict";
  const R = window.KhmerRomanizer, P = window.KhmerPhonetic, G = window.KhmerSigns, { T } = window.KhmerTexts;
  const $ = id => document.getElementById(id);
  // A directory link on disk opens a file listing. Open the neighboring page itself.
  if (location.protocol === "file:") for (const a of document.querySelectorAll('a[href^="../"]')) a.setAttribute("href", a.getAttribute("href") + "index.html");
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in n && k !== "list" ? n[k] = v : n.setAttribute(k, v);
    n.append(...kids);
    return n;
  };
  const icon = (size, width, shapes) => {
    const t = document.createElement("template");
    t.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes}</svg>`;
    return t.content.firstChild;
  };
  const ICONS = {
    done: () => icon(16, 2.25, '<polyline points="20 6 9 17 4 12"/>'),
    link: () => icon(13, 1.75, '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>'),
    copy: () => icon(16, 1.75, '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    pen: () => icon(16, 1.75, '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    trash: () => icon(16, 1.75, '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>'),
    cross: () => icon(16, 1.75, '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'),
    check: () => icon(14, 2.5, '<polyline points="20 6 9 17 4 12"/>'),
    cut: () => icon(16, 2, '<line x1="12" y1="3" x2="12" y2="21"/>'),
    globeOff: () => icon(15, 1.75, '<path d="M10.114 4.462A14.5 14.5 0 0 1 12 2a10 10 0 0 1 9.313 13.643"/><path d="M15.557 15.556A14.5 14.5 0 0 1 12 22 10 10 0 0 1 4.929 4.929"/><path d="M15.892 10.234A14.5 14.5 0 0 0 12 2a10 10 0 0 0-3.643.687"/><path d="M17.656 12H22"/><path d="M19.071 19.071A10 10 0 0 1 12 22 14.5 14.5 0 0 1 8.44 8.45"/><path d="M2 12h10"/><path d="m2 2 20 20"/>'),
    globe: () => icon(15, 1.75, '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
    sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
  };
  const store = {
    // The second key is the one used before the page was named.
    get(k, d) { try { return JSON.parse(localStorage.getItem("khmeroman." + k) ?? localStorage.getItem("khmer-romanizer." + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("khmeroman." + k, JSON.stringify(v)); return true; } catch { return false; } }
  };
  const SOURCE = { wiktionary: "From Wiktionary", google: "From Google’s lexicon", "chuon-nath": "From the Chuon Nath dictionary", parts: "Put together from its parts", user: "Your correction", rules: "Guessed by rule" };
  const EXAMPLES = ["ភាសាខ្មែរ", "ព្រះរាជាណាចក្រកម្ពុជា", "ខ្ញុំចង់ទៅផ្សារ។"];
  const input = $("khmerInput"), grid = $("lemmaGrid");
  // Reserve room for the footer even after a user resizes the field, then wraps a notice.
  const frame = input.closest(".input-resize");
  if (window.ResizeObserver) new ResizeObserver(([entry]) => {
    const size = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.offsetHeight;
    frame.style.setProperty("--tail", size + "px");
  }).observe(frame.lastElementChild);
  const figure = n => n.toLocaleString("en");
  const language = () => window.KhmerTexts.language;
  // The name of Wiktionary in a title is the link to it, wherever the sentence has it.
  const withLink = (parts, a) => {
    const k = parts.findIndex(p => typeof p === "string" && p.includes("Wiktionary"));
    if (k < 0) return [...parts, " ", a];
    const at = parts[k].indexOf("Wiktionary");
    return [...parts.slice(0, k), parts[k].slice(0, at), a, parts[k].slice(at + "Wiktionary".length), ...parts.slice(k + 1)];
  };
  const wrapped = (s, text, otherwise = "—") => text ? (s.wrap || "") + text + (s.wrap || "") : otherwise;

  const keyboard = window.KhmerKeyboard.start({ input, load: () => store.get("ownKeys", false), save: v => store.set("ownKeys", v) });

  // ---- Theme ----
  const root = document.documentElement;
  // The focus ring of a text field is for whoever moves with the Tab key: a click that puts the cursor there does not draw it.
  // Any key pressed outside a text field counts too, such as Enter on a card.
  addEventListener("keydown", e => { if (e.key === "Tab" || !e.target.matches?.("input:not([type=checkbox]), textarea") && !["Shift", "Control", "Alt", "Meta", "AltGraph"].includes(e.key)) root.dataset.keys = "1"; }, true);
  addEventListener("pointerdown", () => { delete root.dataset.keys; }, true);
  function showTheme(t) {
    root.setAttribute("data-theme", t);
    $("themeLabel").textContent = t === "dark" ? T("Light") : T("Dark");
    $("themeIcon").innerHTML = t === "dark" ? ICONS.sun : ICONS.moon;
  }
  showTheme(root.getAttribute("data-theme"));
  $("themeToggle").addEventListener("click", () => {
    const t = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    store.set("theme", t);
    showTheme(t);
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", e => { if (!store.get("theme", null)) showTheme(e.matches ? "dark" : "light"); });

  // ---- Corrections, as data ----
  // What can be read at all: the test of what was saved before or comes from a file, which is never thrown away for
  // being untidy.
  // Beside Khmer letters and the hyphen, the signs of Wiktionary's respellings: the apostrophe after a consonant said
  // with a weak vowel (ទូ-រ'-ទស់), the glottal stop ʔ, and the dash that ends a form joined to the next word.
  const tidy = r => R.normalize(r.trim()).replace(/[\u2019\u02BC]/g, "'");
  const readable = r => /^[\u1780-\u17D3\u17DD\s,'\u0294\u2013-]+$/u.test(r) && /[\u1780-\u17B3]/.test(r) && !!R.readWord("", r).ipa;
  // A reading to save is syllables between hyphens, spaces, or commas, and each must hold a Khmer letter: two hyphens
  // in a row, or a sign alone, are no reading. One hyphen may open or close it, as in the dictionaries, where it marks
  // a form that joins to another word.
  // The dash only ends a reading, as in the dictionaries: within one it would be copied into the result as it is.
  const goodReading = r => readable(r) && !r.slice(0, -1).includes("\u2013") && r.replace(/^-|[-\u2013]$/g, "").split(/,\s*|\s+|-/).every(p => /[\u1780-\u17B3]/.test(p));
  // A reading the dictionaries give for the lemma is never a mistake, whatever it is written with.
  const listed = (t, r) => t.readings.some(x => x === r || tidy(x) === r);
  // An empty reading marks lemmas joined by hand: the dictionaries or the rules then read the whole.
  function cleanFixes(c) {
    const out = { words: {}, splits: {} }, khmer = /^[\u1780-\u17B3][\u1780-\u17D3\u17DD]*$/u;
    for (const [k, v] of Object.entries(c && c.words || {})) {
      const w = R.normalize(k), r = typeof v === "string" ? tidy(v) : null;
      // A reading the dictionaries give for the lemma is kept whatever it is written with, as the editor lets it be saved.
      if (khmer.test(w) && r !== null && (r === "" || readable(r) || (R.readingsOf(w) || []).includes(r))) out.words[w] = r;
    }
    for (const [k, v] of Object.entries(c && c.splits || {})) {
      const w = R.normalize(k), p = Array.isArray(v) && v.every(x => typeof x === "string") ? v.map(R.normalize) : [];
      if (p.length > 1 && p.every(x => khmer.test(x)) && p.join("") === w) out.splits[w] = p;
    }
    return out;
  }
  const size = c => Object.keys(c && c.words || {}).length + Object.keys(c && c.splits || {}).length;

  // The lemma being edited: one of the text, by its place, or one of the list of corrections, by its letters.
  let tokens = [], selected = -1, aside = null, editing = null;
  let currentJoin = null; // A position in this draft only. Corrections remain reusable.
  // Corrections were changed in another tab while an editor was open here.
  let behind = false;
  const online = $("online"), asked = new Set(), found = [];
  let waiting;
  const chosen = store.get("shown", null);
  let shown = new Set(Array.isArray(chosen) ? chosen : R.SYSTEMS.map(s => s.id));
  let fixes = cleanFixes(store.get("corrections", {}));
  R.setCorrections(fixes);

  // ---- Systems ----
  // The department has a name in Khmer too. The others are names everywhere.
  const nameOf = s => s.id === "geographic" ? T(s.name) : s.name;
  // A box to tick, with its words in the language of the page.
  const ticks = [];
  function tick(box, text) {
    const words = document.createTextNode(text());
    ticks.push(() => { words.data = text(); });
    $("systems").append(el("label", { className: "sys-check" }, box, el("span", { className: "check-box", "aria-hidden": "true" }, ICONS.check()), words));
  }
  for (const s of R.SYSTEMS) {
    const box = el("input", { type: "checkbox", checked: shown.has(s.id) });
    box.addEventListener("change", () => {
      box.checked ? shown.add(s.id) : shown.delete(s.id);
      store.set("shown", [...shown]);
      render();
    });
    tick(box, () => nameOf(s));
  }
  let showNames = store.get("names", true) !== false, inNames = new Set();
  {
    const box = el("input", { type: "checkbox", id: "namesBox", checked: showNames });
    box.addEventListener("change", () => { showNames = box.checked; store.set("names", showNames); render(); });
    tick(box, () => T("Names"));
  }
  // The question mark opens About at what it says of the systems.
  $("systemsHelp").addEventListener("click", () => {
    $("aboutDetails").open = true;
    const h = $("aboutSystems");
    h.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    h.focus({ preventScroll: true });
  });
  // A name breaks between its words only: in a narrow column, "line-breaking" would otherwise break at its hyphen.
  const out = (href, text) => el("a", { href, target: "_blank", rel: "noopener" }, ...text.split(" ").flatMap((w, k) => [k ? " " : "", el("span", { className: "whole", textContent: w })]));
  // The name of a license does not break at its hyphen in a narrow column.
  const whole = note => note.split(/(CC BY(?:-SA)? \d\.\d|LGPL \d\.\d)/).map((t, k) => k % 2 ? el("span", { className: "whole", textContent: t }) : t);
  // The order is set here, by importance. A source the list does not name comes after them, and the page's own credit
  // stands last.
  const ORDER = ["wiktionary", "chuon-nath", "google", "frequencies", "names", "km-pron", "systems"];
  function showSources() {
    const credits = [], source = (id, links, note) => credits.push([(ORDER.indexOf(id) + 1) || ORDER.length + 1, el("li", {}, ...links, el("span", { className: "source-note" }, ...whole(note)))]);
    for (const s of R.sources) {
      // The date of the copy in figures, month first; the monthly copy is made after the 12th, so that no date can be
      // read both ways.
      const d = s.date && new Date(s.date), parts = { n: figure(s.size), license: s.license, date: d && `${d.getUTCMonth() + 1}/${d.getUTCDate()}/${d.getUTCFullYear()}` };
      // A name in one word is that of a repository, and stays.
      source(s.id, [out(s.url, s.name.includes(" ") ? T(s.name) : s.name)], s.what ? T(`{n} ${s.what}. {license}.`, parts)
        : d ? T.count(s.size, "{n} entry (as of {date}). {license}.", "{n} entries (as of {date}). {license}.", parts)
        : T.count(s.size, "{n} entry. {license}.", "{n} entries. {license}.", parts));
    }
    source("km-pron", [out("https://en.wiktionary.org/wiki/Module:km-pron", "Module:km-pron")], T("Wiktionary’s sound rules. CC BY-SA 4.0."));
    source("systems", [out("https://www.eki.ee/wgrs/rom1_km.pdf", T("UNGEGN report")), " & ", out("https://www.loc.gov/catdir/cpso/romanization/khmer.pdf", T("ALA-LC table"))], T("The rules of the other three systems."));
    $("sources").replaceChildren(...credits.sort((a, b) => a[0] - b[0]).map(c => c[1]), el("li", {}, el("span", { textContent: T("This page") }),
      el("span", { className: "source-note", textContent: T("Set in Arimo, Cambo, Tinos, and Noto Serif Khmer, with handwriting after EMS Allure, all under the SIL Open Font License. The wordmark and the icon are built from AngloAngkor, a commercial font, under its license, and are not covered by the MIT License.") })));
  }
  showSources();

  // Only the fragment carries text. It stays out of the HTTP request. Open a
  // new tab so the original is still here when the reader brings back Unicode.
  const note = $("legacyNote"), link = $("legacyLink");
  const destination = $("sisterLink").getAttribute("href");
  function showLegacy() {
    const text = input.value;
    if (!window.looksLikeLegacyKhmer?.(text)) {
      note.hidden = true;
      link.removeAttribute("href");
      $("legacyLive").textContent = "";
      return;
    }
    // Never truncate or silently repair a passage to fit it in a link.
    let encoded = "";
    if (text.length <= 65536) {
      try { encoded = encodeURIComponent(text); } catch { /* An unpaired surrogate. */ }
    }
    // Past that length the link opens Khmercode without the text, which is then pasted by hand.
    link.setAttribute("href", destination + (encoded && encoded.length <= 65536 ? "#text=" + encoded : ""));
    if (note.hidden) {
      note.hidden = false;
      $("legacyLive").textContent = $("legacyText").textContent + " " + link.textContent;
    }
  }

  // ---- Results ----
  function update() {
    // The page is built anew, so news from another tab that waited for an editor to close is taken in now.
    if (behind) { behind = false; fixes = cleanFixes(store.get("corrections", fixes)); R.setCorrections(fixes); if (replaced()) forget(); }
    // An editor open in the list of corrections outlives a change made elsewhere, with what was being typed.
    const kept = aside, typing = kept !== null ? $("editReading")?.value : null;
    closeEditor(false);
    showLegacy();
    // Text with no Khmer in it has nothing to transcribe or to break down.
    tokens = /[\u1780-\u17FF\u19E0-\u19FF]/.test(input.value) ? R.romanize(input.value, currentJoin) : [];
    $("clearBtn").hidden = !input.value;
    render();
    if (kept !== null && fixes.words[kept] !== undefined && $("correctionsDetails").open) {
      openAside(kept, false);
      if (aside !== null && typing != null) { $("editReading").value = typing; preview(); }
    }
  }

  // Spoken once the typing pauses, and only when it changes, so as not to cut into the letters read back.
  let saying;
  function say(text) {
    clearTimeout(saying);
    if (!text) { $("status").textContent = ""; return; }
    saying = setTimeout(() => { if ($("status").textContent !== text) $("status").textContent = text; }, 900);
  }

  function render() {
    const edited = $("editReading")?.value ?? null, splitOpen = !!$("splitPanel") && !$("splitPanel").hidden;
    const sys = R.SYSTEMS.filter(s => shown.has(s.id)), box = $("resultsBox");
    const people = showNames ? R.findNames(tokens) : [];
    inNames = new Set(people.flat());
    const lemmas = tokens.filter(t => t.type === "word"), guessed = lemmas.filter(t => t.source === "rules").length;
    const none = !tokens.length && note.hidden && input.value.trim() ? T("No Khmer could be identified in this text.") : "";
    box.replaceChildren();
    if (!tokens.length && !note.hidden) {
      box.append(el("div", { className: "results-empty" }, ...T.nodes("Convert your text with *Khmercode* and paste the output above to transcribe it.")));
    } else if (none) {
      box.append(el("div", { className: "results-empty", textContent: none }));
    } else if (!tokens.length) {
      const row = el("div", { className: "examples" });
      for (const x of EXAMPLES) {
        const b = el("button", { type: "button", className: "btn btn-sm btn-ghost", lang: "km", textContent: x });
        b.addEventListener("click", () => { input.value = x; input.dispatchEvent(new Event("input")); update(); input.focus(); });
        row.append(b);
      }
      box.append(el("div", { className: "results-empty" }, el("p", { textContent: T("Enter Khmer text above to transcribe it, or try one of these:") }), el("p"), row));
    } else if (!sys.length && !people.length) box.append(el("div", { className: "results-empty", textContent: T("Select at least one transcription system below.") }));
    else for (const s of sys) box.append(resultRow(s));
    if (people.length) box.append(namesRow(people));

    grid.replaceChildren();
    tokens.forEach((t, i) => {
      if (t.type === "space") { if (t.text.includes("\n")) grid.append(el("span", { className: "break" })); return; }
      if (t.type === "word") return grid.append(lemmaCard(t, i, sys));
      const before = grid.lastElementChild, touches = tokens[i - 1] && tokens[i - 1].type !== "space";
      const sign = touches && before && (before.matches(".lemma-mark") ? before : before.querySelector(".lemma-mark:last-child"));
      // 3.12 and e-mail are one thing, while each Khmer sign has an explanation of its own.
      if (sign && sign.dataset.plain && t.type !== "sign" && !G.describe(t.text).name) { sign.firstChild.data += t.text; return; }
      const mark = markFor(t, i, sys);
      // A sign that follows a lemma stays on its row, and so do the next few. A long string of them wraps like the cards.
      if (touches && before && (before.matches(".lemma-card") || before.matches(".lemma-group") && before.childElementCount < 4)) {
        const g = before.matches(".lemma-group") ? before : el("div", { className: "lemma-group" });
        if (g !== before) { before.replaceWith(g); g.append(before); }
        g.append(mark);
      } else grid.append(mark);
    });
    $("lemmaSection").hidden = !grid.childElementCount;
    $("legend").hidden = !guessed;
    if (tokens.length) lookLater();
    const counts = { n: figure(lemmas.length), m: figure(guessed) };
    say(!tokens.length ? none : !lemmas.length ? T("No Khmer words in this text.")
      : guessed ? T.count(lemmas.length, "{n} lemma ({m} guessed by rule)", "{n} lemmas ({m} guessed by rule)", counts)
      : T.count(lemmas.length, "{n} lemma", "{n} lemmas", counts));
    renderFixes();
    if (selected >= 0) {
      openEditor(selected, false);
      if (edited !== null) { $("editReading").value = edited; preview(); }
      if (splitOpen) { $("splitPanel").hidden = false; $("splitBtn").setAttribute("aria-expanded", "true"); }
    }
  }

  // Each person once, in the order of the text.
  function namesRow(people) {
    const seen = new Set(), parts = [];
    for (const p of people) {
      const name = p.map(i => R.nameOf(tokens[i]).text).join(" ");
      if (seen.has(name)) continue;
      if (seen.size) parts.push({ s: ", " });
      seen.add(name);
      p.forEach((i, k) => { if (k) parts.push({ s: " " }); const n = R.nameOf(tokens[i]); parts.push({ s: n.text, i, guess: !n.sure }); });
    }
    return resultRow({ name: T("Names (as usually spelled)") }, parts);
  }
  function resultRow(s, parts = R.partsFor(tokens, s.id)) {
    const text = el("div", { className: "result-text", lang: "km-Latn" }), system = nameOf(s);
    for (const p of parts) {
      if (p.i !== undefined) {
        const n = el("span", { className: "res-lemma" + ((p.guess ?? tokens[p.i].source === "rules") ? " is-guessed" : ""), });
        // Short words do not break at the dots and length marks of IPA.
        p.s.split(/( )/).forEach(w => n.append(w.length > 1 && w.length < 24 ? el("span", { className: "solid", textContent: w }) : w));
        n.dataset.i = p.i;
        text.append(n);
      } else text.append(p.gap ? el("span", { className: "lemma-gap", textContent: p.s }) : p.s);
    }
    const line = parts.map(p => p.s).join("");
    const copy = el("button", { type: "button", className: "btn btn-sm btn-copy", title: T("Copy"), "aria-label": T("Copy {system}", { system }) }, ICONS.copy());
    copy.addEventListener("click", () => copyText(copy, line, system));
    return el("div", { className: "result-row" },
      el("div", {}, el("div", { className: "result-meta" }, el("h3", { className: "sys-name", textContent: system })), text), copy);
  }

  function lemmaCard(t, i, sys) {
    const guess = t.source === "rules";
    // The button covers the card; the link to the article lies above it.
    const card = el("div", { className: "lemma-card" + (guess ? " is-guessed" : "") });
    const open = el("button", { type: "button", className: "lemma-open", "aria-expanded": "false" }, el("span", { className: "lemma-khmer", lang: "km", textContent: t.text }));
    const rows = el("span", { className: "lemma-readings" });
    for (const s of sys) rows.append(el("span", { className: "lemma-reading-line" }, el("span", { className: "lemma-sys-tag", textContent: s.short }), el("span", { lang: "km-Latn", textContent: wrapped(s, t.out[s.id]) })));
    if (inNames.has(i)) rows.append(el("span", { className: "lemma-reading-line" }, el("span", { className: "lemma-sys-tag", textContent: T("Name") }), el("span", { lang: "km-Latn", textContent: R.nameOf(t).text })));
    if (rows.childElementCount) open.append(rows);
    card.append(open);
    const article = R.articleOf(t.text);
    if (article) {
      // One sense for each of the first two parts of speech: ខ្ញុំ is a servant, but mostly "I".
      // The meaning is English in every language of the page.
      const brief = article.senses.slice(0, 2).map(x => x[1][0]).join("; ");
      if (article.form) open.append(el("span", { className: "lemma-meaning", lang: language() }, ...T.nodes(article.form + (brief ? " {word}: {meaning}" : " {word}"), { word: el("span", { lang: "km", textContent: article.title }), meaning: el("span", { lang: "en", textContent: brief }) })));
      else if (brief) open.append(el("span", { className: "lemma-meaning", lang: "en" }, brief));
      card.append(articleLink(article));
    }
    if (!article?.senses.length && G.LETTERS[t.text]) open.append(el("span", { className: "lemma-meaning", lang: language(), textContent: T(G.LETTERS[t.text]) }));
    if (guess) open.append(el("span", { className: "sr-only", textContent: T.said("guessed by rule", "Guessed by rule") }));
    card.dataset.i = i;
    open.addEventListener("click", () => selected === i ? closeEditor() : openEditor(i, true, true));
    return card;
  }

  // A mark that sits on a consonant is shown on a dotted circle.
  const shown1 = text => /^\p{M}/u.test(text) ? "◌" + text : text;
  function signNote(d) {
    const out = [];
    if (d.name) out.push(el("b", {}, d.name, ...(d.khmer ? [" · ", el("span", { lang: "km", textContent: d.khmer })] : [])));
    // *x* in a description is a letter or a word cited, in italics.
    out.push(el("span", {}, ...d.note.split(/\*([^*]+)\*/u).map((x, k) => k % 2 ? el("i", { textContent: x }) : x)));
    return out;
  }
  // Signs are not lemmas: grayed out, without a frame, and explained when pointed at, focused, or tapped.
  function markFor(t, i, sys) {
    let d = G.describe(t.text), rows = null;
    // A sign with a sound of its own says how each system writes it.
    if (t.type === "sign") {
      if (!G.SIGNS[t.text]) d = { name: "Srak " + t.out.geographic.split(" ~ ")[0], khmer: "ស្រៈអ" + t.text, note: T(t.out.wiktionary.includes("~") ? G.VOWEL : G.VOWEL_ONE) };
      rows = el("span", { className: "tip-readings" });
      for (const s of sys) rows.append(el("span", {}, el("span", { className: "lemma-sys-tag", textContent: s.short }), el("span", { lang: "km-Latn", textContent: wrapped(s, t.out[s.id]) })));
    }
    const note = signNote(d);
    if (rows && rows.childElementCount) note.splice(d.name ? 1 : 0, 0, rows);
    const n = el("span", { className: "lemma-mark", lang: "km", tabIndex: 0, role: "note" }, shown1(t.text), el("span", { className: "tip", lang: language() }, ...note));
    if (t.type === "sign") n.dataset.i = i;
    if (!d.name) n.dataset.plain = "1";
    // Starts at the sign, or further left where it would run off the page.
    const place = () => {
      const tip = n.querySelector(".tip");
      tip.style.left = "0";
      tip.style.left = Math.min(0, document.documentElement.clientWidth - 8 - tip.getBoundingClientRect().right) + "px";
    };
    n.addEventListener("pointerenter", place);
    n.addEventListener("focus", place);
    return n;
  }
  function articleLink(a) {
    return el("a", { className: "sys-link article-link", href: a.url, target: "_blank", rel: "noopener", "aria-label": T("{word} in Wiktionary", { word: a.title }) }, "Wiktionary", ICONS.link());
  }

  async function copyText(button, text, name) {
    let ok = true;
    try { await navigator.clipboard.writeText(text); }
    catch {
      const t = el("textarea", { value: text });
      document.body.append(t); t.select();
      ok = document.execCommand("copy");
      t.remove(); button.focus();
    }
    button.classList.toggle("copied", ok);
    button.replaceChildren(ok ? ICONS.done() : ICONS.cross());
    button.title = ok ? T("Copied") : T("The browser refused to copy");
    $("status").textContent = ok ? T("{system} copied.", { system: name }) : T("The browser refused to copy. Select the text and copy it by hand.");
    setTimeout(() => { button.classList.remove("copied"); button.replaceChildren(ICONS.copy()); button.title = T("Copy"); }, 1400);
  }

  // Pointing at a lemma lights it up in every row.
  for (const box of [$("resultsBox"), grid])
    for (const [type, on] of [["pointerover", true], ["pointerout", false], ["focusin", true], ["focusout", false]])
      box.addEventListener(type, e => { const i = e.target.closest("[data-i]")?.dataset.i; if (i) document.querySelectorAll(`[data-i="${i}"]`).forEach(n => n.classList.toggle("is-lit", on)); });

  // ---- Editor: opens under the row of the selected lemma ----
  const cardOf = i => grid.querySelector(`.lemma-card[data-i="${i}"]`);
  const openerOf = i => cardOf(i)?.querySelector(".lemma-open");
  function placeEditor() {
    const ed = $("lemmaEditor"), card = cardOf(selected);
    if (!ed || !card) return;
    // Taken out of the flow to measure the row, and moved only if the row has changed. The page keeps its height meanwhile,
    // or it could scroll.
    grid.style.minHeight = grid.offsetHeight + "px";
    ed.style.position = "absolute";
    const item = c => c.parentElement === grid ? c : c.parentElement;
    let last = item(card);
    const top = last.offsetTop, next = n => n.nextElementSibling === ed ? ed.nextElementSibling : n.nextElementSibling;
    while (next(last) && next(last).offsetTop === top && !next(last).matches(".break")) last = next(last);
    ed.style.position = "";
    if (last.nextElementSibling === ed) { grid.style.minHeight = ""; return; }
    const held = ed.contains(document.activeElement) && document.activeElement;
    last.after(ed);
    grid.style.minHeight = "";
    if (held) held.focus({ preventScroll: true });
  }
  function closeEditor(focus = true) {
    const card = cardOf(selected), was = aside;
    $("lemmaEditor")?.closest(".correction-editor")?.remove();
    $("lemmaEditor")?.remove();
    selected = -1; aside = null; editing = null;
    syncPens();
    // News that waited is taken in now, and the focus put back on what the rebuilt page has in its place.
    if (behind && focus) { const at = card ? +card.dataset.i : -1; setTimeout(() => { if (!behind || selected >= 0 || aside !== null) return; catchUp(); (was !== null ? penOf(was) : openerOf(at))?.focus({ preventScroll: true }); }); }
    if (was !== null) { if (focus) penOf(was)?.focus({ preventScroll: true }); return; }
    if (!card) return;
    card.classList.remove("is-selected");
    openerOf(+card.dataset.i).setAttribute("aria-expanded", "false");
    if (focus) { openerOf(+card.dataset.i).focus({ preventScroll: true }); showFound(); }
  }
  // It comes in with a movement when a visitor opens it. Rebuilt after an action, it is simply there: anything else flickers.
  function openEditor(i, focus = true, enter = false) {
    closeEditor(false);
    const t = tokens[i], card = cardOf(i);
    if (!card) return;
    selected = i;
    card.classList.add("is-selected");
    openerOf(i).setAttribute("aria-expanded", "true");
    grid.append($("editorTemplate").content.cloneNode(true));
    fillEditor(t, i, focus, enter);
  }
  // A lemma of the list of corrections, read by itself: what the pen of its row opens, under the row. There is one
  // editor on the page, so opening a lemma in the breakdown closes this one, and the other way round.
  const asLemma = w => R.romanize(w).find(x => x.type === "word" && x.text === w) || null;
  const penOf = w => [...$("correctionsList").querySelectorAll(".corr-edit")].find(b => b.dataset.w === w);
  function syncPens() {
    for (const b of $("correctionsList").querySelectorAll(".corr-edit")) {
      const above = selected >= 0 && tokens[selected]?.text === b.dataset.w;
      b.disabled = above || !b.dataset.ok;
      b.title = above ? T("Already open in the breakdown") : b.dataset.ok ? T("Edit reading") : T("Cannot be read alone");
      b.setAttribute("aria-expanded", aside === b.dataset.w);
    }
  }
  function openAside(w, focus = true, enter = false) {
    closeEditor(false);
    const row = penOf(w)?.closest("li"), t = asLemma(w);
    if (!row || !t) return;
    aside = w;
    const li = el("li", { className: "correction-editor" });
    li.append($("editorTemplate").content.cloneNode(true));
    row.after(li);
    fillEditor(t, -1, focus, enter);
  }
  function fillEditor(t, i, focus, enter) {
    editing = t;
    $("lemmaEditor").classList.toggle("is-entering", enter);
    $("editorKhmer").textContent = t.text;
    // Where the lemma starts and ends may be a correction even when its reading is a guess.
    const ruled = t.source === "rules";
    $("editorStatus").textContent = fixes.words[t.text] === "" ? ruled ? T("Joined by you (read by rule)") : T("Joined by you")
      : t.cut ? ruled ? T("Split by you (read by rule)") : T("Split by you") : T(SOURCE[t.source]);
    const reading = $("editReading");
    reading.value = t.readings[0] || "";
    $("alternatives").hidden = t.readings.length < 2;
    // The readings of the dictionaries come first, and a reading saved here last, with a dashed edge to tell it apart.
    const own = fixes.words[t.text] || "";
    for (const r of own ? [...t.readings.filter(x => x !== own), own] : t.readings) {
      const b = el("button", { type: "button", className: "btn btn-sm btn-ghost" + (r === own ? " is-own" : "") }, el("span", { lang: "km", textContent: r }), el("span", { lang: "km-Latn", textContent: P.convert(r, "tc") || "" }));
      if (r === own) b.title = T("Saved reading");
      b.dataset.r = r;
      b.addEventListener("click", () => { reading.value = r; preview(); showEditor(); });
      $("alternatives").append(b);
    }
    const spellings = R.namesOf(t.text);
    if (spellings.length) {
      $("nameSpellings").hidden = false;
      $("nameSpellings").append(el("div", { className: "field-label", textContent: T("As a personal name") }), el("p", { lang: "km-Latn", textContent: Intl.ListFormat ? new Intl.ListFormat([language(), "en"], { type: "disjunction" }).format(spellings) : spellings.join(", ") }));
    }
    const article = R.articleOf(t.text);
    if (article && article.senses.length) {
      const word = () => el("span", { lang: "km", textContent: article.title });
      $("meanings").hidden = false;
      // A form of another word says so first: the article and its meanings are that word's.
      $("meanings").append(...article.form
        ? [el("div", { className: "field-label" }, ...withLink(T.nodes("Meaning (from {word} in Wiktionary)", { word: word() }), articleLink(article))),
          el("p", {}, ...T.nodes(article.form[0].toUpperCase() + article.form.slice(1) + " {word} ({reading}).", { word: word(), reading: el("span", { lang: "km-Latn", textContent: R.lineFor(R.romanize(article.title), "wiktionary") }) }))]
        : [el("div", { className: "field-label" }, ...withLink([T("Meaning (from Wiktionary)")], articleLink(article)))]);
      for (const [p, list] of article.senses) $("meanings").append(el("p", { lang: "en" }, el("i", { textContent: p }), el("span", { textContent: list.join("; ") })));
    }
    else if (G.LETTERS[t.text]) {
      // What the page itself says of a letter, in full: the card cuts it short.
      $("meanings").hidden = false;
      $("meanings").append(el("div", { className: "field-label", textContent: T("About this letter") }), el("p", { textContent: T(G.LETTERS[t.text]) }));
    }

    const pieces = R.splitClusters(t.text), next = i >= 0 ? tokens[i + 1] : null;
    // Splitting and joining belong to a text: a lemma of the list stands alone.
    $("splitBtn").hidden = $("joinBtn").hidden = i < 0;
    $("splitBtn").disabled = pieces.length < 2;
    $("splitBtn").addEventListener("click", e => {
      // Two pieces can be split in one place only.
      if (pieces.length === 2) return change(f => split(f, t, pieces[0], pieces[1]), nearest);
      const open = $("splitPanel").hidden;
      $("splitPanel").hidden = !open;
      e.currentTarget.setAttribute("aria-expanded", open);
      if (open) $("splitRow").querySelector("button").focus({ preventScroll: true });
      showEditor();
    });
    pieces.forEach((p, k) => {
      if (k) {
        const a = pieces.slice(0, k).join(""), b = pieces.slice(k).join("");
        const cut = el("button", { type: "button", className: "btn btn-sm btn-ghost", "aria-label": T("Split into {a} and {b}", { a, b }) }, ICONS.cut());
        cut.addEventListener("click", () => change(f => split(f, t, a, b), nearest));
        $("splitRow").append(cut);
      }
      $("splitRow").append(el("span", { lang: "km", textContent: p }));
    });
    $("joinBtn").disabled = !(next && next.type === "word");
    // The lemma made by a join takes the place of the first of the two, and the editor stays on it.
    // After a join, a saved reading, or a removed one, the editor stays open on the lemma, so that the result can be seen.
    // A saved reading can change how the text is cut, so the lemma is found again by its letters, the nearest to where
    // it was; if it is gone, the focus goes to the card nearest that place.
    const row = i < 0 ? [...$("correctionsList").querySelectorAll(".correction-row")].indexOf(penOf(t.text)?.closest("li")) : -1;
    const start = k => tokens.slice(0, k).reduce((n, x) => n + x.text.length, 0), was = i >= 0 ? start(i) : 0;
    // Nearest by its place in the text, in letters: cards before it may have been cut in two.
    const near = ok => tokens.reduce((best, x, k) => ok(x) && (best < 0 || Math.abs(start(k) - was) < Math.abs(start(best) - was)) ? k : best, -1);
    const nearest = () => openerOf(near(x => x.type === "word"));
    const stay = () => {
      if (i < 0) {
        if (fixes.words[t.text] !== undefined) { openAside(t.text); if (aside !== null) return null; }
        // The row is gone, as when it is removed by its own trash can.
        return binAt(row);
      }
      const same = near(x => x.type === "word" && x.text === t.text);
      if (same >= 0) { openEditor(same); return null; }
      return nearest();
    };
    // The lemma made by a join takes the place of the first of the two.
    $("joinBtn").addEventListener("click", () => {
      const word = t.text + next.text;
      currentJoin = { start: was, word, prefix: tokens.slice(0, i + 2).map(x => x.text).join("") };
      change(f => join(f, t, next), () => {
        // Earlier occurrences can also have merged. Follow the offset, not the old index.
        let offset = 0;
        const joined = tokens.findIndex(x => {
          const match = offset === was && x.text === word;
          offset += x.text.length;
          return match;
        });
        if (joined >= 0) openEditor(joined);
        else if (tokens[i]?.type === "word") openEditor(i);
        return null;
      });
    });
    $("closeEditorBtn").addEventListener("click", () => closeEditor());
    // A row that leaves the list is announced there, with the arrow that brings it back.
    $("resetBtn").addEventListener("click", () => { $("editLive").textContent = change(f => { delete f.words[t.text]; }, stay, i < 0) ? "" : T("Saved reading removed."); });
    reading.addEventListener("input", preview);
    $("editorForm").addEventListener("submit", e => {
      e.preventDefault();
      const r = tidy(reading.value);
      if ((goodReading(r) || listed(t, r)) && !adds(t, r)) {
        const had = !!fixes.words[t.text];
        const lost = change(f => { f.words[t.text] = r; }, stay, i < 0);
        $("editLive").textContent = lost ? "" : fixes.words[t.text] === r ? T("Reading saved.") : had ? T("Saved reading removed.") : T("Nothing to save: this is the reading of the dictionaries.");
      }
    });
    preview();
    placeEditor();
    keyboard.sync();
    syncPens();
    if (focus) {
      // A touch keyboard would cover the editor, so the field takes the focus only where there is a pointer.
      (matchMedia("(hover: hover)").matches ? reading : $("closeEditorBtn")).focus({ preventScroll: true });
      if (enter) $("lemmaEditor").scrollIntoView({ block: "nearest" });
    }
  }
  // Whether a reading would add nothing: it is not one of the lemma's readings, and every system writes it as one of
  // them, as a hyphen typed after the last syllable does.
  function adds(t, r) {
    const key = x => JSON.stringify(R.SYSTEMS.map(s => R.readWord(t.text, x)[s.id]));
    return !listed(t, r) && t.readings.some(x => key(x) === key(r));
  }
  function preview() {
    const r = tidy($("editReading").value), bad = !!r && !goodReading(r) && !listed(editing, r);
    const out = r && !bad ? R.readWord(editing.text, r) : r ? {} : editing.out;
    $("editReading").setAttribute("aria-invalid", bad);
    $("editError").hidden = !bad;
    // Saving a guess confirms it; saving what a dictionary already gives would change nothing.
    const t = editing;
    $("saveBtn").disabled = !r || bad || adds(t, r) || (r === R.normalize(t.readings[0] || "") && t.source !== "rules");
    for (const b of $("alternatives").querySelectorAll("button")) b.setAttribute("aria-pressed", b.dataset.r === r || tidy(b.dataset.r) === r);
    // The trash can removes the saved reading, so it shows only while that reading is the one in the field: beside a
    // reading of the dictionaries it would seem to remove that one.
    const own = fixes.words[t.text];
    $("resetBtn").hidden = !own || r !== tidy(own);
    $("editorFields").replaceChildren(...R.SYSTEMS.map(s => el("div", { className: "field-group" }, el("span", { className: "field-label", textContent: nameOf(s) }), el("span", { className: "field-value", lang: "km-Latn", textContent: wrapped(s, out[s.id]) }))));
  }
  // Releasing a selection outside the editor can click a common ancestor.
  // Remember only the originating press. Never cancel native text selection.
  let editorPress = null;
  document.addEventListener("pointerdown", e => {
    editorPress = e.button === 0 && e.target.closest?.("#lemmaEditor") ? e.pointerId : null;
  }, true);
  document.addEventListener("pointercancel", e => {
    if (editorPress === e.pointerId) editorPress = null;
  }, true);
  // Dismiss on a completed outside click, after the target has handled it.
  // The editor may already have been rebuilt by the click, so use its event path.
  document.addEventListener("click", e => {
    const inside = editorPress !== null && e.detail > 0 && (e.pointerId == null || e.pointerId === editorPress);
    editorPress = null;
    if (inside) return;
    if (selected < 0 && aside === null) return;
    if (e.composedPath().some(n => n.matches?.("#lemmaEditor, .lemma-open, .corr-edit, #keyboardPanel, .kb-fab, [data-khmer-keyboard], #languageToggle"))) return;
    if (!e.detail && e.target.closest?.(".systems-bar")) return; // Keyboard toggles retain the reading being edited.
    closeEditor(false);
    keyboard.sync();
    if (behind) catchUp();
    else showFound();
  });
  grid.addEventListener("keydown", e => { if (e.key === "Escape" && selected >= 0) { e.preventDefault(); closeEditor(); } });
  $("correctionsList").addEventListener("keydown", e => { if (e.key === "Escape" && aside !== null) { e.preventDefault(); closeEditor(); } });
  addEventListener("resize", placeEditor);

  // ---- Changing corrections ----
  function split(f, t, a, b) {
    if (f.words[t.text] === "") delete f.words[t.text];
    const p = t.cut && f.splits[t.cut.whole];
    if (p) p.splice(t.cut.k, 1, a, b); else f.splits[t.text] = [a, b];
  }
  // The new join replaces the joins and splits it grew out of; a reading typed by hand for one of the parts is kept.
  function join(f, a, b) {
    const left = a.cut && f.splits[a.cut.whole], right = b.cut && f.splits[b.cut.whole], whole = a.text + b.text;
    for (const x of [a, b]) if (f.words[x.text] === "") delete f.words[x.text];
    if (left && left === right && b.cut.k === a.cut.k + 1) {
      left.splice(a.cut.k, 2, whole);
      if (left.length === 1) { delete f.splits[a.cut.whole]; f.words[a.cut.whole] ||= ""; }
    } else if (left || right) {
      const p = [...(left || [a.text]), ...(right || [b.text])];
      p.splice(left ? left.length - 1 : 0, 2, whole);
      if (left) delete f.splits[a.cut.whole];
      if (right) delete f.splits[b.cut.whole];
      if (p.length === 1) f.words[whole] ||= ""; else f.splits[p.join("")] = p;
    } else { delete f.splits[whole]; f.words[whole] ||= ""; }
  }
  // A join, split, or reading that comes out the same without it is no correction.
  // A correction that changes nothing is not kept. "alone" is a change made in the list of corrections, where the lemma
  // stands by itself and no text is asked.
  function dropIdle(f, before, alone) {
    for (const w of Object.keys(f.words)) {
      if (f.words[w] === before.words[w]) continue;
      const { [w]: r, ...rest } = f.words;
      R.setCorrections({ words: rest, splits: f.splits });
      // One lemma by itself and in this text: what stands around a word can decide how it is cut.
      // A correction also keeps its lemma apart from its neighbors, so a text that holds its letters is always asked.
      const apart = alone && !R.normalize(input.value).includes(w);
      const whole = R.segment(w).length === 1 && (apart || R.romanize(input.value).some(t => t.text === w));
      // Over a join, the reading of the dictionaries says nothing new, and the join stays.
      if (r === "" ? whole : r === R.readingsOf(w)?.[0] && whole) f.words = apart && before.words[w] === "" ? { ...rest, [w]: "" } : rest;
    }
    for (const w of Object.keys(f.splits)) {
      if (String(f.splits[w]) === String(before.splits[w])) continue;
      const { [w]: p, ...rest } = f.splits;
      R.setCorrections({ words: f.words, splits: rest });
      if (String(R.segment(w).map(x => x.text)) === String(p)) f.splits = rest;
    }
  }
  let saved = true;
  // The message under the list, kept as what makes it, so that another language can say it again.
  let message = () => "";
  const tell = says => { message = says; $("correctionsMessage").textContent = says(); };
  // The correction that an action in the list took off it: its kind, its letters, what it said, and its place. It can be
  // brought back until another one is removed, its letters are corrected anew, a file is imported, or the list is closed.
  // What is done in a card leaves the offer where it is, so that nothing below the card goes and moves the page.
  let removed = null;
  const replaced = () => removed && (fixes.words[removed.w] !== undefined || fixes.splits[removed.w] !== undefined);
  function forget() {
    if (!removed) return;
    removed = null;
    $("undoRemove").hidden = true;
    if (saved) tell(() => "");
  }
  // The trash can of a row, or of the last one. With none left, the arrow that brings the last row back.
  function binAt(k) {
    const bins = $("correctionsList").querySelectorAll(".corr-remove:not(.corr-edit)");
    return bins[Math.min(k, bins.length - 1)] || (removed ? $("undoRemove") : $("correctionsDetails").querySelector("summary"));
  }
  const binOf = (kind, w) => [...$("correctionsList").querySelectorAll(".corr-remove:not(.corr-edit)")].find(b => b.dataset.kind === kind && b.dataset.w === w);
  // The frame of the open card, brought into view if a part of it is out of sight.
  const showEditor = () => $("lemmaEditor")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  // What an action must not move on the screen: the open card, the row of the open correction, or what has the focus.
  const anchor = () => cardOf(selected) || (aside !== null ? penOf(aside)?.closest("li") : document.activeElement?.closest(".lemma-card, .correction-row"));
  // Changes go onto a fresh copy, so that corrections made in another tab are not lost. "exact" keeps what is put back even
  // where the dictionaries would now give the same. Returns what an action in the list took off it.
  function change(edit, focus, alone = false, exact = false) {
    const at = selected, top = anchor()?.getBoundingClientRect().top, shell = document.querySelector(".app-shell");
    // The page keeps its height while it is rebuilt, or it could scroll.
    shell.style.minHeight = shell.offsetHeight + "px";
    // What this browser refused to save is in this page alone, and is built upon.
    fixes = cleanFixes(saved ? store.get("corrections", fixes) : fixes);
    const before = JSON.parse(JSON.stringify(fixes));
    edit(fixes);
    if (!exact) dropIdle(fixes, before, alone);
    let lost = null;
    if (alone) for (const kind of ["words", "splits"]) Object.keys(before[kind]).forEach((w, k) => { if (fixes[kind][w] === undefined) lost = { kind, w, was: before[kind][w], k }; });
    if (lost) removed = lost; else if (replaced()) removed = null;
    behind = false;
    saved = store.set("corrections", fixes);
    R.setCorrections(fixes);
    update();
    const says = () => !saved ? T("The correction applies now, but this browser refused to save it.") : removed ? T("Correction removed.") : "";
    // A line that only stays is not written again: a screen reader would say it again.
    if (lost || says() !== $("correctionsMessage").textContent) tell(says); else message = says;
    $("undoRemove").hidden = !removed;
    if (!saved) $("correctionsDetails").open = true;
    (focus ? focus() : openerOf(at) || grid.querySelector(".lemma-open"))?.focus({ preventScroll: true });
    shell.style.minHeight = "";
    const now = anchor();
    const moved = now && top !== undefined ? now.getBoundingClientRect().top - top : 0;
    // A smaller difference is none, and would cut short the glide of an action just before.
    if (Math.abs(moved) >= 0.5) scrollBy({ top: moved, behavior: "instant" });
    if (selected < 0 && aside === null) (now || removed && $("undoRemove"))?.scrollIntoView({ block: "nearest", behavior: "instant" });
    else if ($("lemmaEditor")?.contains(document.activeElement)) showEditor();   // and not for a row removed further down the list
    return lost;
  }
  addEventListener("storage", e => {
    if (e.key !== "khmeroman.corrections") return;
    // With an editor open the page would be rebuilt under the hands: the news waits until it closes.
    if (selected >= 0 || aside !== null) { behind = true; return; }
    catchUp();
  });
  function catchUp() {
    behind = false;
    fixes = cleanFixes(store.get("corrections", {}));
    R.setCorrections(fixes);
    if (replaced()) forget();
    update();
  }

  function renderFixes() {
    const all = [...Object.keys(fixes.words).map(w => ["words", w]), ...Object.keys(fixes.splits).map(w => ["splits", w])];
    $("correctionsCount").textContent = `(${figure(all.length)})`;
    $("exportBtn").disabled = !all.length;
    if (!$("correctionsDetails").open) return;
    // The list is made anew, so an editor open in it is put back, with what was being typed.
    const kept = aside, typing = kept !== null ? $("editReading")?.value : null;
    // Lemmas are set apart here, since a join or a split changes nothing else.
    const romanized = () => new Map(all.map(([, w]) => [w, R.partsFor(R.romanize(w), "wiktionary").map(p => p.gap ? " | " : p.s).join("")]));
    const now = romanized();
    R.setCorrections({});
    const was = romanized();
    R.setCorrections(fixes);
    $("correctionsList").replaceChildren(...all.map(([kind, w], k) => {
      const what = kind === "splits" ? fixes.splits[w].join(" | ") : w;
      const remove = el("button", { type: "button", className: "corr-remove", title: T("Remove"), "aria-label": T("Remove the correction for {word}", { word: w }) }, ICONS.trash());
      Object.assign(remove.dataset, { kind, w });
      remove.addEventListener("click", () => change(f => { delete f[kind][w]; }, () => binAt(k), true));
      const actions = el("span", { className: "corr-actions" }, remove);
      // A reading or a join can be edited where it is listed; a split names several lemmas, which the breakdown edits.
      if (kind === "words") {
        const pen = el("button", { type: "button", className: "corr-remove corr-edit", title: T("Edit reading"), "aria-label": T("Edit the reading of {word}", { word: w }), "aria-expanded": "false" }, ICONS.pen());
        pen.dataset.w = w;
        if (asLemma(w)) pen.dataset.ok = "1";
        pen.addEventListener("click", () => aside === w ? closeEditor() : openAside(w, true, true));
        actions.prepend(pen);
      }
      return el("li", { className: "correction-row" }, el("span", { className: "corr-khmer", lang: "km", textContent: what }),
        el("s", { className: "corr-from", lang: "km-Latn", textContent: was.get(w) }), el("span", { className: "corr-to", lang: "km-Latn", textContent: now.get(w) }), actions);
    }));
    syncPens();
    if (kept !== null) {
      aside = editing = null;
      if (fixes.words[kept] !== undefined) openAside(kept, false);
      if (aside !== null && typing != null) { $("editReading").value = typing; preview(); }
    }
    if (!all.length) $("correctionsList").append(el("li", { className: "folded-note", textContent: T("No corrections yet.") }));
  }
  $("correctionsDetails").addEventListener("toggle", () => { if (!$("correctionsDetails").open) forget(); renderFixes(); });
  // A key held down presses a button once: the focus goes on to the trash can of another row.
  $("correctionsDetails").addEventListener("keydown", e => { if (e.repeat && e.key === "Enter" && e.target.closest("button")) e.preventDefault(); });
  $("undoRemove").addEventListener("click", () => {
    const { kind, w, was, k } = removed;
    // A click outside an open editor closes it. Here it goes first, so that the page can go to the row that comes back, and
    // so that the news from another tab that waited for it is known.
    if (selected >= 0 || aside !== null) { closeEditor(false); keyboard.sync(); if (behind) catchUp(); else showFound(); }
    // The other tab had corrected the same letters anew: that stands.
    if (!removed) { (binOf("words", w) || binOf("splits", w))?.focus(); return; }
    removed = null;
    // Back to its own place in the list.
    change(f => { const all = Object.entries(f[kind]).filter(([x]) => x !== w); all.splice(k, 0, [w, was]); f[kind] = Object.fromEntries(all); },
      () => binOf(kind, w), true, true);
    $("editLive").textContent = T("Correction restored.");
  });
  $("exportBtn").addEventListener("click", () => {
    const a = el("a", { download: "khmeroman-corrections.json", href: URL.createObjectURL(new Blob([JSON.stringify(fixes, null, 2)], { type: "application/json" })) });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $("importBtn").addEventListener("click", () => $("importFile").click());
  $("importFile").addEventListener("change", async e => {
    const f = e.target.files[0];
    if (!f) return;
    forget();
    try {
      const raw = JSON.parse(await f.text()), c = cleanFixes(raw), n = size(c), lost = size(raw) - n;
      let over = 0;
      const put = (mine, theirs) => { for (const w of Object.keys(theirs)) { if (mine[w] !== undefined && String(mine[w]) !== String(theirs[w])) over++; mine[w] = theirs[w]; } };
      if (n) change(x => { put(x.words, c.words); put(x.splits, c.splits); }, () => $("importBtn"));
      const refused = !saved;
      tell(() => !n ? T("This file holds no usable corrections.") : [
        over ? T.count(n, "{n} correction imported, {m} in place of yours.", "{n} corrections imported, {m} in place of yours.", { n: figure(n), m: figure(over) })
          : T.count(n, "{n} correction imported.", "{n} corrections imported.", { n: figure(n) }),
        lost > 0 && T.count(lost, "{n} entry was not valid and left out.", "{n} entries were not valid and left out.", { n: figure(lost) }),
        refused && T.count(n, "This browser refused to save it: it applies until the page is closed.", "This browser refused to save them: they apply until the page is closed.")
      ].filter(Boolean).join(" "));
    } catch { tell(() => T("This file could not be read. Choose one exported from this page.")); }
    e.target.value = "";
  });

  // ---- Newer entries, online and only when turned on ----
  const toText = html => new DOMParser().parseFromString(html, "text/html").body.textContent;
  online.checked = store.get("online", false) === true;
  const since = R.sources.find(s => s.id === "wiktionary")?.date || "";
  // The look-up follows the network. Without a connection the tick is grayed, its choice kept for when the connection
  // is back, and nothing is tried. With one, a look-up can still fail (the site is down, or a firewall or an extension
  // stops the request, which a page cannot tell apart): the line under the tick then says so, and the page goes on with
  // its built-in copy. The browser knows for certain only when there is no connection at all.
  const onlineHint = $("onlineHelp").parentElement;
  onlineHint.addEventListener("keydown", e => {
    if (e.key === "Escape") onlineHint.classList.add("dismissed");
  });
  for (const event of ["pointerenter", "focusin"]) onlineHint.addEventListener(event, () => onlineHint.classList.remove("dismissed"));
  let unreached = false;
  const connected = () => navigator.onLine !== false;
  // On a small screen, only the word for "Online" shows. Where it does not open the phrase, it stands beside it.
  function onlineLabel() {
    const all = T("Online look-up enabled"), short = T("Online"), rest = text => el("span", { className: "pill-rest", textContent: text });
    return all.startsWith(short) ? el("span", {}, short, rest(all.slice(short.length))) : el("span", {}, el("span", { className: "pill-short", textContent: short }), rest(all));
  }
  function showNetwork() {
    const on = online.checked && connected();
    online.disabled = !connected();
    // A control grayed because of the network says so where the pointer rests: on its label, since a disabled box
    // shows no tooltip of its own in every browser.
    online.closest("label").title = connected() ? "" : T("Unavailable: no network connection");
    $("network").replaceChildren(on ? ICONS.globe() : ICONS.globeOff(), on ? onlineLabel() : T("Offline"));
    // A small screen has no room for the label, but always says that words are sent.
    $("network").classList.toggle("is-on", on);
    $("network").title = on ? T("Components of your text are looked up on wiktionary.org") : connected() ? T("No online look-up") : T("No network connection: nothing can leave this page");
    const failed = unreached && online.checked, help = !connected() ? T("No network connection. The built-in copy is used, which is refreshed monthly.")
      : failed ? T("wiktionary.org could not be reached. The built-in copy is used, which is refreshed monthly.")
      : T("Sends components of your text to wiktionary.org. Without it, the built-in copy is used, which is refreshed monthly.");
    $("onlineHelp").classList.toggle("is-warning", !connected() || failed);
    if ($("onlineHelp").textContent !== help) $("onlineHelp").textContent = help;
  }
  showNetwork();
  online.addEventListener("change", () => { store.set("online", online.checked); unreached = false; showNetwork(); lookLater(); });
  for (const e of ["online", "offline"]) addEventListener(e, () => { unreached = false; showNetwork(); lookLater(); });
  // Waits for a pause in the typing.
  function lookLater() {
    clearTimeout(waiting);
    if (online.checked && connected()) waiting = setTimeout(look, 900);
  }
  async function look() {
    const ask = [...new Set(tokens.filter(t => t.type === "word" && !asked.has(t.text)).map(t => t.text))].slice(0, 50);
    if (!ask.length) return;
    ask.forEach(w => asked.add(w));
    try { found.push(...await window.KhmerOnline.lookup(ask, toText, w => !!R.articleOf(w, { stored: true }), since)); } catch { ask.forEach(w => asked.delete(w)); unreached = true; showNetwork(); return; }
    if (unreached) { unreached = false; showNetwork(); }
    showFound();
    lookLater();
  }
  // New readings can change the text, so they wait until the editor is closed.
  function showFound() {
    if (!found.length || selected >= 0) return;
    found.splice(0).forEach(R.learn);
    const at = document.activeElement?.closest?.("[data-i]")?.dataset.i;
    update();
    if (at !== undefined) openerOf(at)?.focus({ preventScroll: true });
  }

  // A file dropped by mistake must not take the place of the page and its text.
  for (const type of ["dragover", "drop"]) addEventListener(type, e => {
    if (![...(e.dataTransfer?.types || [])].includes("Files")) return;
    e.preventDefault(); e.dataTransfer.dropEffect = "none";
  });

  // ---- Start ----
  let timer;
  input.addEventListener("input", () => {
    // Keep the selected pair when the user continues typing after it.
    if (currentJoin && !R.normalize(input.value).replaceAll("\u200B", "").startsWith(currentJoin.prefix)) currentJoin = null;
    // A click during the rendering delay must never open an earlier draft.
    if (!note.hidden) showLegacy();
    clearTimeout(timer);
    timer = setTimeout(update, 80);
  });
  $("clearBtn").addEventListener("click", () => {
    clearTimeout(timer);
    currentJoin = null;
    // Emptied as by typing, so that Undo brings the text back.
    input.focus(); input.select();
    try { document.execCommand("delete"); } catch { /* Not offered here. */ }
    clearTimeout(timer);
    input.value = "";
    update();
  });
  // Another language: what this script has drawn is drawn again. The text, an open editor, and what is typed in it stay.
  window.KhmerTexts.onChange(() => {
    showTheme(root.getAttribute("data-theme"));
    for (const draw of ticks) draw();
    showSources();
    showNetwork();
    if (!note.hidden) $("legacyLive").textContent = $("legacyText").textContent + " " + link.textContent;
    // What was read aloud is not read again. The count of the lemmas follows.
    $("editLive").textContent = $("status").textContent = "";
    $("correctionsMessage").textContent = message();
    render();
  });
  update();
})();
