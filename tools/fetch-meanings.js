// Fetches the English meanings of the Wiktionary entries that are new or were edited since data/meanings.js was built.
// The file names the newest revision it was built from; an entry with a later one has changed.
// Usage: node tools/fetch-meanings.js <folder with wikt.json>; writes new-meanings.json there.
const fs = require("node:fs"), path = require("node:path");
for (const f of ["phonetic", "spelling", "online"]) require(`../js/${f}.js`);
const O = globalThis.KhmerOnline, S = globalThis.KhmerSpelling, dir = process.argv[2];
const known = new Set();
globalThis.KhmerRomanizer = { addMeanings: t => t.split("\n").forEach(l => known.add(l.split("\t")[0])) };
const built = fs.readFileSync(path.join(__dirname, "..", "data", "meanings.js"), "utf8");
(0, eval)(built);
const newest = +(process.argv[3] || /Newest revision: (\d+)/u.exec(built)?.[1] || 0);
const plain = html => html.replace(/<[^>]*>/gu, "").replace(/&(amp|lt|gt|quot|#39|nbsp);/gu, (m, n) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " })[n]);
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const pages = JSON.parse(fs.readFileSync(path.join(dir, "wikt.json"), "utf8")), titles = Object.keys(pages)
    .filter(t => { const w = S.normalize(t.replace(/[\s\u200B-]/gu, "")); return /^[\u1780-\u17B3][\u1780-\u17D3\u17DD]*$/u.test(w) && (!known.has(w) || pages[t].rev > newest); });
  console.log("to fetch:", titles.length);
  const out = {};
  for (const t of titles) {
    for (let k = 0; k < 6; k++) {
      const r = await fetch(O.definitionUrl(t), { headers: { "User-Agent": "Khmeroman/1.0 (data build script)" } });
      if (r.status === 429 || r.status >= 500) { await sleep(1000 * (+r.headers.get("retry-after") || 20 * (k + 1))); continue; }
      // 404 is an entry without a definition. Anything else must not pass for one: the entry would never be asked for again.
      if (!r.ok && r.status !== 404) throw new Error(`HTTP ${r.status} for ${t}`);
      out[t] = r.ok ? O.sensesIn(await r.json(), plain) : [];
      break;
    }
    if (!out[t]) throw new Error("gave up on " + t);
    await sleep(1000);
  }
  fs.writeFileSync(path.join(dir, "new-meanings.json"), JSON.stringify(out));
  console.log("new or edited entries:", Object.keys(out).length);
})();
