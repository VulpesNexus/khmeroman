// Word-boundary accuracy against the khPOS test sentences (CC BY-NC-SA 4.0: measured only, never shipped).
// Usage: node tools/measure-segmentation.js <khPOS OPEN-TEST.word> [dictionary to leave out]...
const fs = require("node:fs"), path = require("node:path"), D = path.join(__dirname, "..");
for (const f of ["phonetic", "spelling", "signs", "engine"]) require(D + "/js/" + f + ".js");
for (const f of fs.readdirSync(D + "/data")) if (!process.argv.slice(3).some(x => f.startsWith(x))) (0, eval)(fs.readFileSync(D + "/data/" + f, "utf8"));
const R = globalThis.KhmerRomanizer;
let tp = 0, got = 0, want = 0, wg = 0, wt = 0, wok = 0; const miss = new Map();
for (const line of fs.readFileSync(process.argv[2], "utf8").split("\n")) {
  // "_" and "~" join compounds and affixes; a boundary there is neither required nor wrong.
  for (const chunk of line.trim().split(/\s+(?=[^\u1780-\u17DD])|(?<=[^\u1780-\u17DD_~])\s+/u)) {
    const ws = chunk.split(/\s+/).filter(Boolean);
    if (!ws.length || !ws.every(w => /^[\u1780-\u17D3\u17DD_~^]+$/u.test(w))) continue;
    const gold = new Set(), soft = new Set(); let p = 0;
    for (const w of ws) { for (const part of w.split(/([_~^])/u)) { if (/[_~^]/u.test(part)) soft.add(p); else p += R.normalize(part).length; } gold.add(p); }
    gold.delete(p); let q = 0; const mine = new Set();
    for (const t of R.segment(R.normalize(ws.join("").replace(/[_~^]/gu, "")))) { q += t.text.length; mine.add(q); }
    mine.delete(q);
    for (const x of mine) if (!soft.has(x)) { got++; if (gold.has(x)) tp++; }
    want += gold.size;
  }
}
const pr = tp / got, rc = tp / want;
console.log(`boundaries: precision ${(100 * pr).toFixed(1)} %, recall ${(100 * rc).toFixed(1)} %, F1 ${(200 * pr * rc / (pr + rc)).toFixed(1)} %`);
