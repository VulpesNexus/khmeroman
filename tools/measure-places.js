// Compares the Geographic Department system with the official names of places, spaces and capitals aside.
// Usage: node tools/measure-places.js <public/data/gazetteer-normalized.json of Manethpak/cambo-gazetteer> [differences to list]
const fs = require("node:fs"), path = require("node:path"), D = path.join(__dirname, "..");
for (const f of ["phonetic", "spelling", "signs", "engine"]) require(`${D}/js/${f}.js`);
for (const f of fs.readdirSync(D + "/data")) (0, eval)(fs.readFileSync(`${D}/data/${f}`, "utf8"));
const R = globalThis.KhmerRomanizer, plain = s => s.toLowerCase().replace(/[^a-z]/g, "");
function distance(a, b) {
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
    p = c;
  }
  return p[b.length];
}
const seen = new Set(), off = [];
let same = 0, wrong = 0, letters = 0;
for (const x of JSON.parse(fs.readFileSync(process.argv[2], "utf8"))) {
  const key = x.name_km + x.name_en;
  if (!x.name_km || !x.name_en || /[0-9០-៩]/u.test(key) || seen.has(key)) continue;
  seen.add(key);
  const a = plain(R.lineFor(R.romanize(x.name_km), "geographic")), b = plain(x.name_en), d = distance(a, b);
  wrong += d; letters += b.length;
  if (d) off.push(`${x.name_km}  ${a}  ${x.name_en}`); else same++;
}
console.log(`${seen.size} names, identical ${(100 * same / seen.size).toFixed(1)} %, letters right ${(100 * (1 - wrong / letters)).toFixed(1)} %`);
const n = +process.argv[3] || 0;
for (let i = 0; n && i < off.length; i += Math.ceil(off.length / n)) console.log(off[i]);
