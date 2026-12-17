// Examples printed in the two published tables. docs/SYSTEMS.md lists the few printed forms that contradict their own table.
require("../js/phonetic.js"); require("../js/spelling.js");
const { test } = require("node:test"); const assert = require("node:assert/strict");
const S = globalThis.KhmerSpelling;
const UN = { // UNGEGN status report, version 4.0 (2013), notes 1–9.
  "ក": "kâ", "ក្រ": "krâ", "គ": "kô", "គ្រ": "krô", "កក": "kâk", "អង្គ": "ângk", "ពង្រ": "pôngrô", "ពង្រហ": "pôngrôh", "ហ៊ាង": "héang", "ញ៉ង": "nhâng",
  "ហ៊ី": "hi", "ដំរ៉ី": "dâmrei", "ខ្នង": "khnâng", "ក្តី": "kdei", "កន្ធាយ": "kânthéay", "កន្ត្រប់": "kântráb", "ខ្ពង": "khpông", "ល្អ": "l’â", "ថ្ម": "thmâ",
  "ស្វាយ": "svay", "ទាំង": "teăng", "បា": "ba", "ប៉ង": "pâng", "ប៉ាតៅ": "patau", "ប៉ី": "pei", "ប្លែង": "plêng", "ប្អ": "p’â", "ប្រាប់": "prăb",
  "ក្អែក": "k’êk", "អ្វី": "’vei", "អាង": "ang", "បត់": "bát", "ខ្ពស់": "khpós", "ចាក់": "chăk", "ច័ក": "chăk", "រពាក់": "rôpeăk", "មាត់": "moăt",
  "វ័ង្ក": "veăngk", "ភ័ព្វ": "phoăpv", "ធម៌": "thôrm", "ស៏": "sâ", "ស៏សស": "sâsâs", "តំណ៏": "tâmnâ", "ពម៏": "pômô", "បុណ្យ៍": "bŏny", "ពោធិ៍": "poŭthĭ", "ភូមិ៍": "phumĭ"
};
const LC = { // ALA-LC table (2013), notes 1–5 and page 4
  "ក្រខ្វាក់": "krakhvâk", "កញ្ញា": "kaññā", "ប៉ី": "pʺī", "ស៊ី": "sʹī", "មុន": "mun", "ចា៎ះ": "cāḥʼ", "ដ៏": "ṭaʻ", "អាត្ម័ន៑": "ʻātmăn˙",
  "កក": "kak", "មក": "mak", "សក": "sak", "កក់": "kák", "សក់": "sák", "កាក់": "kâk", "សាក់": "sâk", "ក្សត្រិយ៍": "ksatriy˚"
};
for (const [w, r] of Object.entries(UN)) test("UNGEGN " + w, () => assert.equal(S.ungegn(S.analyzeWord(w)), r.normalize("NFC")));
for (const [w, r] of Object.entries(LC)) test("ALA-LC " + w, () => assert.equal(S.alalc(S.analyzeWord(w)), r.normalize("NFC")));
// Geographic Department: the example words of Wikipedia's "Romanization of Khmer", with the readings the dictionaries give.
const GD = { "ខ្មែរ": "khmaer", "កម្ពុជា": "kampuchea", "ពន្លឺ": "ponlueu", "ជំនឿ": "chumnoea", "ទៅ": "tov", "បាត់": "bat", "កំពង់": "kampong", "សៀម": "siem" };
for (const [w, r] of Object.entries(GD)) test("Geographic Department " + w, () => assert.equal(S.geographic(S.analyzeWord(w)), r));
test("Geographic Department, with a reading", () => {
  assert.equal(S.geographic(S.analyzeWord("មណ្ឌល", "មណ់-ឌល")), "mondol");
  assert.equal(S.geographic(S.analyzeWord("សន្តិភាព", "សន់-តិ-ភាព")), "santepheap");
});
test("Geographic Department, habits of the official place names", () => {
  for (const [w, r, want] of [["ពោធិ៍", "ពោ", "pou"], ["សាន្ត", "សាន", "san"], ["ជាតិ", "ជាត", "cheat"], ["រត្ន", "រ័ត", "roat"], ["ជ័យ", "ជ័យ", "chey"], ["អ្នក", "នាក់", "neak"]])
    assert.equal(S.geographic(S.analyzeWord(w, r)), want, w);
});
