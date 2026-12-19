// Compares Google's readings and the rules' guesses with Wiktionary's, on the words they share. Run after build-data.js.
const fs = require("node:fs"), path = require("node:path"), D = path.join(__dirname, "..");
for (const f of ["phonetic", "spelling"]) require(`${D}/js/${f}.js`);
const P = globalThis.KhmerPhonetic, S = globalThis.KhmerSpelling, lists = {};
// Whatever else the data files call is of no use here.
globalThis.KhmerRomanizer = new Proxy({}, { get: (t, k) => k === "addDictionary" ? add : () => {} });
const add = (i, t) => { lists[i.id] = new Map(t.split("\n").map(l => { const [w, r = ""] = l.split("\t"); return [w, r.split("|").map(x => x === "=" ? w : x === "*" ? S.respell(w) : x).filter(Boolean)]; })); };
for (const f of fs.readdirSync(D + "/data")) (0, eval)(fs.readFileSync(`${D}/data/${f}`, "utf8"));
// Stress, syllable marks, and spaces are not compared; "loose" also ignores the length of a reduced ɑ or ɔ.
const bare = r => (P.convert(r, "ipa") || "").replace(/[.ˈ ]/gu, ""), loose = s => s.replace(/([ɑɔ])ː/gu, "$1").replace(/ʔ/gu, "");
function score(name, get, skip = () => false) {
  let n = 0, a = 0, b = 0;
  for (const [w, rs] of lists.wiktionary) { const g = get(w); if (!g || skip(w)) continue; n++; const x = bare(g), y = rs.map(bare); if (y.includes(x)) a++; if (y.map(loose).includes(loose(x))) b++; }
  console.log(`${name}: ${n} words, same reading ${(100 * a / n).toFixed(1)} %, same apart from reduced vowels and glottal stops ${(100 * b / n).toFixed(1)} %`);
}
score("Google", w => lists.google.get(w)?.[0]);
score("Chuon Nath", w => lists["chuon-nath"].get(w)?.[0]);
score("Chuon Nath, words not in Google", w => lists["chuon-nath"].get(w)?.[0], w => lists.google.get(w)?.length);
score("Rules, words with a Chuon Nath reading", w => S.respell(w), w => !lists["chuon-nath"].get(w)?.length);
score("Rules, all words", w => S.respell(w));
score("Rules, words in no other dictionary", w => S.respell(w), w => lists.google.get(w)?.length);
