// The texts of the page in another language. This file is the same on Khmeroman, Khmercode, and Khmersing: change it on the
// three together. The English stands in the page and in its scripts, and is the key. data/texts/<language>.js gives the rest:
//   KhmerTexts.add("km", { "Keep word spaces": "…", "{n} to check": "…" });
// In a key, *x* is in italics, [x] is a link, <x> a sample of what it names, " / " a line break, and {x} a part that the page
// fills in. A text without a translation stays in English. See docs/TEXTS.md.
(root => {
  "use strict";
  const KEY = "khmer.language";   // one choice for the three sites, which share an address
  const html = document.documentElement;
  const ready = (html.dataset.texts || "").split(/\s+/).filter(Boolean);   // the languages that have a file
  const tables = new Map(), redraws = new Set(), units = [];
  let language = "en";

  const clean = s => s.replace(/\s+/g, " ").trim();
  const has = key => language !== "en" && typeof find(key) === "string";
  function find(key) {
    const table = tables.get(language);
    return typeof table === "function" ? table(key) : table && Object.hasOwn(table, key) && table[key] || undefined;
  }
  const look = key => has(key) ? find(key) : key;
  const fill = (text, values) => values ? text.replace(/\{(\w+)\}/g, (all, k) => Object.hasOwn(values, k) ? values[k] : all) : text;

  // For a script: T("{n} to check", { n: 3 }).
  const T = (key, values) => fill(look(key), values);
  // English has a singular. The key is the plural, and a language with one form gives only that.
  T.count = (n, one, many, values) => fill(has(many) ? find(many) : n === 1 ? one : many, { n, ...values });
  // Where English needs more than that, such as two numbers in one sentence, the script gives it beside the key.
  T.as = (key, english, values) => fill(has(key) ? find(key) : english, values);
  // A sentence that is made elsewhere, with a general one to fall back on where nobody has translated it.
  T.said = (text, general) => language === "en" || has(text) || !general ? look(text) : look(general);
  // With italics and links: T.nodes("Meaning (from {word})", { word: element }) gives what append() takes.
  T.nodes = (key, values) => build(look(key), { slots: Object.fromEntries(Object.entries(values || {}).map(([k, v]) => [`{${k}}`, v])), marks: [], links: [], samples: [] });

  // What stands between two signs: text, a slot, or an element with its own content.
  function build(text, from) {
    const out = [], lists = { "*": [...from.marks], "[": [...from.links], "<": [...from.samples] };
    let at = 0, plain = "";
    const flush = () => { if (plain) out.push(plain); plain = ""; };
    // The element whose English is the same comes first, such as a name that stays as it is. Then the next one.
    const take = (list, inner) => list.splice(Math.max(0, list.findIndex(x => x.key === inner)), 1)[0];
    while (at < text.length) {
      const c = text[at];
      const slot = Object.keys(from.slots).find(token => text.startsWith(token, at));
      if (slot) { flush(); out.push(from.slots[slot]); at += slot.length; continue; }
      if (c === "*" || (c === "[" || c === "<") && lists[c].length) {
        const end = c === "[" ? closing(text, at) : text.indexOf(c === "*" ? "*" : ">", at + 1);
        if (end > at) {
          const inner = text.slice(at + 1, end), used = take(lists[c], inner);
          flush();
          const el = used ? used.el : document.createElement("i"), parts = build(inner, { ...from, marks: [], links: [], samples: [], ...used && { marks: used.marks, links: used.links } });
          el.replaceChildren(...parts);
          out.push(el);
          at = end + 1;
          continue;
        }
      }
      if (text.startsWith(" / ", at) && from.breaks) { flush(); out.push(document.createElement("br")); at += 3; continue; }
      plain += c; at++;
    }
    flush();
    return out;
  }
  function closing(text, at) {
    for (let i = at, deep = 0; i < text.length; i++) if (text[i] === "[") deep++; else if (text[i] === "]" && !--deep) return i;
    return -1;
  }

  // The page itself. A unit is an element with words of its own; the elements inside it are part of its text.
  const INLINE = new Set(["A", "I", "B", "EM", "STRONG", "CODE", "SPAN", "BR", "S", "SMALL"]);
  const SKIP = "svg, script, style, noscript, textarea, [translate=no], [lang=km], [lang|=km-Latn]";
  const APART = ".sr-only, .source-note, [aria-hidden=true], [data-apart]";   // a text of its own inside another
  const own = el => [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim());
  const slotOf = el => { const s = el.dataset?.slot || el.dataset?.figure || ""; return s && !s.includes("{") ? `{${s}}` : s; };
  // The text of an element as a key, and its parts to build from.
  function read(el) {
    const u = { el, key: "", marks: [], links: [], samples: [], slots: {}, breaks: false, kept: [] };
    for (const n of el.childNodes) {
      if (n.nodeType === 3) { u.key += n.data.replace(/\s+/g, " "); continue; }
      if (n.nodeType !== 1) continue;
      // A part that a script fills in: data-slot="n" is {n}, and data-slot="({n})" one that brings its parentheses.
      const slot = slotOf(n);
      if (slot) { u.slots[slot] = n; u.key += slot; continue; }
      if (n.tagName === "BR") { u.breaks = true; u.key = u.key.trimEnd() + " / "; continue; }
      // An icon, a box to tick, or a text of its own keeps its place before or after the words.
      if (!clean(n.textContent) || n.matches(APART)) { u.kept.push({ n, first: !clean(u.key), space: /\s$/.test(u.key) }); continue; }
      const inner = read(n);
      Object.assign(u.slots, inner.slots);
      if (n.tagName === "A") { u.links.push(inner); u.key += `[${inner.key}]`; }
      else if (n.tagName === "I" || n.tagName === "CODE") { u.marks.push(inner); u.key += `*${inner.key}*`; }
      else if (n.matches(".dotted-sample")) { u.samples.push(inner); u.key += `<${inner.key}>`; }
      else { u.key += inner.key; u.marks.push(...inner.marks); u.links.push(...inner.links); }
    }
    u.key = clean(u.key);
    return u;
  }
  // What an element holds, to put it back in English.
  const snapshot = el => ({ el, nodes: [...el.childNodes].map(n => n.nodeType === 1 && !n.matches("svg") && !slotOf(n) ? snapshot(n) : n) });
  const restore = s => { s.el.replaceChildren(...s.nodes.map(n => n.nodes ? restore(n) : n)); return s.el; };
  function gather(top) {
    for (const el of top.querySelectorAll("*")) {
      if (el.tagName === "TEMPLATE") { gather(el.content); continue; }
      if (el.closest("svg, [translate=no]")) continue;
      for (const name of ["title", "aria-label"]) if (el.getAttribute(name)) units.push({ el, name, key: clean(el.getAttribute(name)), last: el.getAttribute(name) });
      if (el.closest(SKIP) || !own(el) || slotOf(el)) continue;
      let up = el, inside = false;
      while (INLINE.has(up.tagName) && !up.matches(APART) && (up = up.parentElement)) if (own(up)) { inside = true; break; }
      if (inside) continue;
      const u = read(el);
      if (/\p{L}/u.test(u.key.replace(/\(?\{\w+\}\)?/g, ""))) units.push({ ...u, was: snapshot(el), last: [...el.childNodes] });
    }
  }
  // A unit that a script has written over since is the script's: it draws it again itself.
  const same = (a, b) => a.length === b.length && a.every((n, i) => n === b[i]);
  function show() {
    for (const u of units) {
      if (u.name) { if (u.el.getAttribute(u.name) === u.last) u.el.setAttribute(u.name, u.last = look(u.key)); continue; }
      if (!same(u.last, [...u.el.childNodes])) continue;
      restore(u.was);
      if (has(u.key)) {
        const parts = build(find(u.key), u), beside = first => u.kept.filter(k => k.first === first).flatMap(k => k.space ? [" ", k.n] : [k.n]);
        u.el.replaceChildren(...beside(true), ...parts, ...beside(false));
      }
      u.last = [...u.el.childNodes];
    }
  }

  const toggle = document.getElementById("languageToggle"), NAMES = { en: "English", km: "ខ្មែរ" };
  // The button names the other language, in that language.
  const other = () => language === "en" ? ready[0] : "en";
  function label() { if (toggle && ready.length) { toggle.textContent = NAMES[other()]; toggle.lang = other(); } }
  function use(next) {
    if (next !== "en" && !tables.has(next)) {
      // The file comes when it is asked for. Without it, the page stays in English.
      return new Promise(done => {
        const s = document.createElement("script");
        s.src = "data/texts/" + next + ".js";
        s.onload = s.onerror = () => done(tables.has(next) ? use(next) : undefined);
        document.head.append(s);
      });
    }
    language = next;
    html.lang = next;
    show();
    document.title = look(title);
    label();
    for (const redraw of redraws) redraw();
    return Promise.resolve();
  }
  const title = document.title;
  const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

  root.KhmerTexts = {
    T, use,
    add: (name, table) => { tables.set(name, table); },
    // What a script has drawn itself is drawn again by it after a change of language.
    onChange: redraw => { redraws.add(redraw); },
    get language() { return language; },
    // Every text of the page itself, for the tools.
    keys: () => [...new Set([title, ...units.map(u => u.key)])],
  };

  gather(document.body);
  if (toggle && ready.length) {
    toggle.hidden = false;
    label();
    toggle.addEventListener("click", () => {
      const next = other();
      try { localStorage.setItem(KEY, next); } catch { /* the choice then lasts until the page closes */ }
      use(next);
    });
  }
  const first = stored() || (navigator.languages || []).map(l => l.split("-")[0]).find(l => l === "en" || ready.includes(l));
  if (ready.includes(first)) use(first);
})(globalThis);
