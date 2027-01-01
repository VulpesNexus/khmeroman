/*
 * Every Khmer sign that is not a letter of a word: punctuation, marks, and vowel signs standing alone, digits, symbols,
 * and the letters no longer used in Khmer. Names and uses from the Unicode names list and from Wikipedia's "Khmer script".
 */
(function (root) {
  "use strict";
  // In the language of the page. The tools and the engine's tests have none, and take the English.
  const T = (key, values = {}) => root.KhmerTexts ? root.KhmerTexts.T(key, values) : key.replace(/\{(\w+)\}/g, (all, k) => values[k] ?? all);
  const ATTACHED = "It belongs on a consonant.";
  // sign: [name, name in Khmer, description, what it becomes in running text]. In a description, *x* is set in italics.
  const SIGNS = {
    "។": ["Khan", "ខណ្ឌ", "The Khmer period. It ends a sentence.", "."],
    "៕": ["Bariyoosan", "បរិយោសាន", "It ends a chapter or a whole text.", "."],
    "៖": ["Camnoc pii kuuh", "ចំណុចពីរគូស", "The Khmer colon. It comes before a list or a quotation.", ":"],
    "ៗ": ["Lek too", "លេខទោ", "“Figure two.” It repeats the word or phrase before it.", ""],
    "។ល។": ["La", "ល៉ៈ", "And so on, like “etc.”", ".l."],
    "។បេ។": ["Beyyal", "បេយ្យាល", "And so on, like “etc.”", ".p."],
    "៘": ["Beyyal", "បេយ្យាល", "Obsolete. And so on, like “etc.” It is now written ។ល។.", "etc."],
    "៙": ["Phnek moan", "ភ្នែកមាន់", "“Cock’s eye.” It opens a poem or a religious text. It has no Latin counterpart, so it is left out.", ""],
    "៚": ["Koomoot", "គោមូត្រ", "“Cow urine.” It closes a poem or a religious text. It has no Latin counterpart, so it is left out.", ""],
    "៛": ["Riel", "រៀល", "The currency of Cambodia.", "riel"],
    "ៜ": ["Avakraha sannya", "អវគ្រហសញ្ញា", "Rare. It stands for a vowel left out in Sanskrit, like an apostrophe.", "’"],
    "៉": ["Muusekatoan", "មូសិកទន្ត", "“Mouse teeth.” It moves a consonant of the second series to the first. " + ATTACHED],
    "៊": ["Treisap", "ត្រីស័ព្ទ", "It moves a consonant of the first series to the second. " + ATTACHED],
    "់": ["Bantak", "បន្តក់", "It shortens the vowel before it. " + ATTACHED],
    "៌": ["Robat", "របាទ", "The trace of an *r* in words from Sanskrit, now mostly silent. " + ATTACHED],
    "៍": ["Toandakhiat", "ទណ្ឌឃាដ", "It marks a letter as silent. " + ATTACHED],
    "៎": ["Kakabat", "កាកបាទ", "“Crow’s foot.” It marks the rising tone of an exclamation. " + ATTACHED],
    "៏": ["Ahsda", "អស្តា", "“Number eight.” It keeps the vowel of a consonant that would close a syllable. " + ATTACHED],
    "័": ["Samyok sannya", "សំយោគសញ្ញា", "It marks a short vowel, mostly in words from Sanskrit and Pali. " + ATTACHED],
    "៑": ["Viriam", "វិរាម", "Mostly obsolete. It removes the vowel of a consonant. " + ATTACHED],
    "្": ["Coeng", "ជើង", "“Foot.” It puts the next consonant below the line, so it is never seen by itself."],
    "៓": ["Bathamasat", "បឋមាសាឍ", "Meant for dates of the lunar calendar, and replaced by the lunar date symbols."],
    "៝": ["Atthacan", "អឌ្ឍចន្ទ", "“Half moon.” Mostly obsolete. It keeps the vowel of a final consonant. " + ATTACHED],
    "ំ": ["Nikahit", "និគ្គហិត", "It adds a final *m*. " + ATTACHED],
    "ះ": ["Reahmuk", "រះមុខ", "“Shining face.” It adds a final *h*. " + ATTACHED],
    "ៈ": ["Yukaleakpintu", "យុគលពិន្ទុ", "“Pair of dots.” It gives a short vowel, cut off at the end. " + ATTACHED],
    "᧠": ["Pathamasat", "បឋមាសាឍ", "Lunar calendar: the first of two eighth months.", "pathamasat"],
    "᧰": ["Tuteyasat", "ទុតិយាសាឍ", "Lunar calendar: the second of two eighth months.", "tuteyasat"]
  };
  const VOWEL = "Vowel sign. It belongs on a consonant, whose series decides between the two readings.";
  const VOWEL_ONE = "Vowel sign. It belongs on a consonant, and reads the same in both series.";
  // Letters with something to say about them when they stand alone and no article does.
  const LETTERS = {
    "ឝ": "Used only to write Sanskrit and Pali. Khmer has ស in its place.", "ឞ": "Used only to write Sanskrit and Pali. Khmer has ស in its place.",
    "ឣ": "Not used: Unicode advises against it. Write អ.", "ឤ": "Not used: Unicode advises against it. Write អា.",
    "ឨ": "Obsolete. It is now written ឧក.", "ឲ": "A variant of ឱ, used in only two words, such as ឲ្យ (“to give”)."
  };

  function describe(text) {
    if (SIGNS[text]) { const [name, khmer, note] = SIGNS[text]; return { name, khmer, note: T(note) }; }
    const c = text.codePointAt(0);
    if (c > 0x19E0 && c < 0x19F0) return { name: `${c - 0x19E0} koet`, khmer: "កើត", note: T("Lunar calendar: day {n} of the waxing moon.", { n: c - 0x19E0 }) };
    if (c > 0x19F0 && c < 0x1A00) return { name: `${c - 0x19F0} roc`, khmer: "រោច", note: T("Lunar calendar: day {n} of the waning moon.", { n: c - 0x19F0 }) };
    const one = text.length === 1;
    if (/^[\u17F0-\u17F9]+$/u.test(text)) return { name: "Lek attak", khmer: "លេខអត្តៈ", note: one
      ? T("A digit of *atta*, a way of telling fortunes by numbers, not used for counting. It is converted like any digit.")
      : T("Digits of *atta*, a way of telling fortunes by numbers, not used for counting. They are converted like any number.") };
    if (/^[\u17E0-\u17E9]+$/u.test(text)) return { name: one ? T("Digit") : T("Number"), khmer: "លេខ", note: one ? T("It is converted.") : T("Its digits are converted.") };
    if (/[\p{L}\p{N}]/u.test(text)) return { name: "", khmer: "", note: T("Not Khmer. It is left as it is.") };
    return { name: "", khmer: "", note: T("Punctuation. It is left as it is.") };
  }
  // A date of the lunar calendar is written out: "5 koet" is the fifth day of the waxing moon.
  function become(text) {
    if (SIGNS[text]) return SIGNS[text][3] ?? "";
    const c = text.codePointAt(0);
    return c >= 0x19E0 && c <= 0x19FF ? describe(text).name.toLowerCase() : undefined;
  }

  root.KhmerSigns = { SIGNS, LETTERS, VOWEL, VOWEL_ONE, describe, become };
})(typeof globalThis !== "undefined" ? globalThis : this);
