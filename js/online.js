/*
 * Reads entries of the English Wiktionary: from wikitext and its definition service. The page uses it, only when asked
 * to, for lemmas the built-in copy does not have; the build tools use it to bring that copy up to date.
 * Needs phonetic.js and spelling.js.
 */
(function (root) {
  "use strict";
  const P = root.KhmerPhonetic, S = root.KhmerSpelling;
  const SITE = "https://en.wiktionary.org";

  // The readings given by {{km-IPA}}, or null when the page has no Khmer section.
  function readingsIn(wikitext, title) {
    const m = /^==\s*Khmer\s*==[^\S\n]*$([^]*?)(?=^==[^=]|$(?![^]))/mu.exec(wikitext);
    if (!m) return null;
    const out = [];
    for (const t of m[1].matchAll(/\{\{km-IPA((?:\|[^{}]*)?)\}\}/gu)) {
      const plain = t[1].split("|").slice(1).map(x => x.trim()).filter(x => x && !/^[a-z]+\s*=/u.test(x)).map(x => x.replace(/^\d+\s*=\s*/u, ""));
      for (const r of plain.length ? plain : [title]) if (P.convert(r, "ipa") !== null && !out.includes(r)) out.push(r);
    }
    return out;
  }

  // Letters, names, and surnames come after the ordinary meanings.
  const late = p => p === "name" || p === "letter" ? 1 : 0;
  const ordered = senses => [...senses].sort((a, b) => late(a[0]) - late(b[0]));

  // toText turns a definition's HTML into text: a DOM parser in the page, a regular expression in the tools.
  function sensesIn(definitions, toText) {
    const senses = new Map();
    for (const d of definitions.km || []) {
      const p = { "proper noun": "name" }[d.partOfSpeech.toLowerCase()] || d.partOfSpeech.toLowerCase();
      for (const x of d.definitions || []) {
        // {{rfdef}} asks editors for a definition: it is none itself.
        if (/Requests_for_definitions|Template:rfdef/.test(x.definition || "")) continue;
        const g = toText(x.definition || "").replace(/\s+/gu, " ").trim();
        if (!g) continue;
        if (!senses.has(p)) senses.set(p, []);
        if (!senses.get(p).includes(g)) senses.get(p).push(g);
      }
    }
    return ordered(senses);
  }
  const definitionUrl = title => `${SITE}/api/rest_v1/page/definition/${encodeURIComponent(title)}`;

  // lemmas (at most 50) -> [{ lemma, title, readings, senses }], only those with a Khmer entry. Of the lemmas for which
  // isKnown holds, only those edited since the given day are returned.
  async function lookup(lemmas, toText, isKnown = () => false, since = "") {
    const q = new URLSearchParams({ action: "query", format: "json", formatversion: "2", prop: "revisions", rvprop: "content|timestamp", rvslots: "main", origin: "*", titles: lemmas.join("|") });
    const r = await fetch(`${SITE}/w/api.php?${q}`);
    if (!r.ok) throw new Error("HTTP " + r.status);
    const found = [];
    for (const p of (await r.json()).query?.pages || []) {
      const text = p.revisions?.[0]?.slots?.main?.content, readings = text ? readingsIn(text, p.title) : null;
      if (readings && !(isKnown(S.normalize(p.title)) && p.revisions[0].timestamp < since)) found.push({ lemma: S.normalize(p.title), title: p.title, readings, senses: [] });
    }
    for (const f of found) {
      try { const d = await fetch(definitionUrl(f.title)); if (d.ok) f.senses = sensesIn(await d.json(), toText); } catch { /* the link still works without a meaning */ }
    }
    return found;
  }

  root.KhmerOnline = { lookup, readingsIn, sensesIn, ordered, definitionUrl };
})(typeof globalThis !== "undefined" ? globalThis : this);
