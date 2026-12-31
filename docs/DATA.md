# Data

| File | Source | License | What is kept |
| --- | --- | --- | --- |
| *data/wiktionary.js* | Khmer entries of the English Wiktionary | CC BY-SA 4.0 | Headwords and respellings |
| *data/meanings.js* | The same entries | CC BY-SA 4.0 | Titles, and English senses by part of speech |
| *data/google.js* | [Google's Khmer lexicon](https://github.com/google/language-resources/tree/master/km/data), copyright 2018 Google Inc. | CC BY 4.0 | Headwords, with phonemes converted to respellings |
| *data/names.js* | [khmer-name-romanizer](https://github.com/hangsopheak/khmer-name-romanizer) | MIT | Parts of personal names and their usual spellings |
| *data/chuon-nath.js* | Chuon Nath dictionary, as the Buddhist Institute's *Khmer Dictionary v2.0* (2009) holds it | LGPL 2.1 | Headwords, word counts, and the dictionary's own respellings; no definition |
| *data/frequencies.js* | [SIL's Khmer line-breaking dictionary](https://github.com/silnrsi/khmerlbdict): a frequency list from SEAlang, two Bible versions, and three books | MIT | How often each word is used, for the words another dictionary has |
| *data/reviewed.js* | Kept by hand | MIT | Forms of other words, and notes no rule can read |

When several have a word, Wiktionary's reading wins over Google's, and Google's over Chuon Nath's. Chuon Nath's word counts help find the word breaks, and so do the counts over running text of *data/frequencies.js*, kept at a tenth to sit on the same scale. Only counts are taken from those lists, and only for words another dictionary has: their compounds and names, taken as words, lowered the score on the khPOS test (as did the word lists of SBBIC and of ICU, tried on 2026-12-19), while the counts alone raised it from 96.7 % to 96.9 %. Chuon Nath's respellings are converted from the dictionary's own way of writing them (a short first syllable marked with ៏, ឬ between two readings). Where it respells only part of a word, with `--` for the rest, the rest is read by the spelling rules, and the respelling is used only when exactly one part of the word has its consonants; notes that are no reading are left out. That gives 4,190 words a reading. On the 1,169 of them shared with Wiktionary they give the same reading 82.5 % of the time, against 45.1 % for the spelling rules on the same words and 87.3 % for Google on its own shared words.

## The Chuon Nath data

The entries come from the Buddhist Institute's *Khmer Dictionary v2.0* (program by Yoolk, 2009), as the KhmerOS project publishes it [on SourceForge](https://sourceforge.net/projects/khmer/files/Electronic%20Choun%20Nat%20Dic/Electro-Choun-Nat-Dic-V2.0/), where they are plain text among the program's resources; *tools/chuon-nath-v20.py* takes them out. The program states no license and says it is distributed for public benefit; the data is carried here under the LGPL 2.1, as chosen on 2026-12-19, the license under which the Open Institute's digitization of the same dictionary circulates. The page works without the file: delete it and its line in *index.html*, and fewer word breaks and readings are found.

## Subscript ត and ដ

្ត and ្ដ look the same in print and are typed for each other. A spelling that no list has is taken for the listed one: it has its sound in every system but ALA-LC, which writes the letters typed, and its article. Of the words for which Wiktionary has an entry under each spelling, 13 in the copy of 2026-12-18, all are one word written twice. Three limits apply:

- A listed spelling is never replaced. ស្តុក (*stock*) stays *stok*.
- A headword that only one list has lends its article but not its sound: many are foreign names spelled by ear. Words in ក្ត are the exception, since all 83 of Google's entries in ក្ដ have /k ɗ/.
- A reading that a dictionary spells out is used as it is.

Where no one says how a subscript ត sounds, it is read *d* under the first letter of a word and under ណ, but not in ស្ត, where loans have *t*. [Huffman, §154](https://upload.wikimedia.org/wikipedia/commons/9/99/Cambodian_system_of_writing_and_beginning_reader.pdf#page=127) gives the first rule; Google's lexicon has /ɗ/ in all 377 words with ណ្ដ that can be compared. Wiktionary's module reads a title letter by letter, so its editors respell such words with ដ, as in ក្តារ, ម្តាយ, and ផ្តល់. The rule stands in where one did not: អណ្តូង and ក្តួយ on 2026-12-31. *js/phonetic.js* stays identical to the module.

## Reviewed by hand

*data/reviewed.js* holds what no rule can say. An article or a name of its own takes the place of a line there without any edit, and the tests name the lines that have become useless.

**Forms of other words.** The page shows what the form is and links to the word's article. It never takes the word's reading: មើ stays *məə* beside មើល *məəl*.

| Form | Word | Grounds |
| --- | --- | --- |
| មើ, មើល៍ | មើល | Headley (1997) has មើ as a variant; the Khmer dictionary of 2022 gives មើល៍ under it |
| ង៉ៃ | ថ្ងៃ | Colloquial in the dictionary of 2022; under ថ្ងៃ in Headley |
| ឡូវ | ឥឡូវ | Common short form in writing |
| ឃ្វិច | ក្រូចឃ្វិច | The fruit's full name in Headley |
| ម្នឹស | មនុស្ស | “Represents the colloquial pronunciation” (Headley) |
| ហ្អែង, អ្ហែង | ឯង | Headley: spoken form of ឯង, “you”; [អ្ហែង is the spelling dictionaries have](https://thmeythmey.com/detail/95907). The article's other senses are left out |
| ឥញ្ចឹង | អ៊ីចឹង | [Khmer spelling advice](https://thmeythmey.com/detail/58912) |
| តៃហោង, ធ័ក, ហឹសា, យក្សី | តាយហោង, ធាក់, ហិង្សា, យក្ខិនី | Cross-references in Headley and the dictionary of 2022 |

ចឹង, អីចឹង, ម៉ង, ញុំ, and ញ៉ុំ stay out: each has more than one meaning, and the text around it seldom settles which.

**Notes of the Chuon Nath dictionary.** It writes the sign ៉ under ័ as it looks there, like a ុ: លុ័ប for ល័ព្ធ. All 77 notes with ុ័ are read with ៉័, which decides the reading of 16 words. Three need more:

- ឧបច្ឆេទ has two endings in [the fuller note](https://km.wiktionary.org/w/index.php?title=ឧបច្ឆេទ&oldid=29979), and the program kept the one of its compounds. The page uses the other, ឆែត.
- [សំសយត្ថវាចក](https://km.wiktionary.org/wiki/សំសយត្ថ%E2%80%8Bវាចក) shortens its second reading to its ending, *--ចក់*. The beginning is that of the first.
- រជ្ជប្បវេណី is left to the spelling rules: the sources disagree on its second syllable.

`readingsOf(word, { stored: true })` gives an entry as the data files have it, before all of this.

## Personal names

*data/names.js* holds 1,459 parts of names with their usual spellings, from [khmer-name-romanizer](https://github.com/hangsopheak/khmer-name-romanizer) (MIT), which mined them from Wikidata, Wikipedia, and lists checked by readers of Khmer. They are single surnames and given names; nobody's full name is stored. Spellings whose consonants do not fit the Khmer are dropped by the build, since some pairs were misaligned, and so are spellings of two words.

## Legacy fonts

*js/legacy.js* is the yes/no check generated by Khmercode’s *tools/pack.js*. Khmeroman offers a link when the input resembles legacy Khmer. Only following the link transfers the input, in a URL fragment of up to 65,536 encoded characters. Longer input stays in the editor for manual copying. All font tables, conversions, and document readers live in Khmercode.

## The keyboard layout

*js/keyboard.js* holds the three layers of the NiDA layout (plain, Shift, and AltGr), copied from *keyboards/windows/km-t-k0-windows-extended.xml*, "Khmer (NIDA)", in [Unicode CLDR](https://github.com/unicode-org/cldr) 42, under the Unicode License. The space bar gives the invisible space that Khmer puts between words, and Shift with it a visible one.

## Rebuild

1. `python -I tools/fetch-wiktionary.py <folder>/wikt.json`. Wiktionary limits the rate, so it takes a while.
2. `node tools/fetch-meanings.js <folder>` gets the meanings of entries that are new or were edited since *data/meanings.js* was built. The file names the newest revision it was built from.
3. To rebuild the other data as well, put in the same folder: *km/data/lexicon.tsv* of Google's lexicon as *google.tsv*; *src/token-data.ts* of khmer-name-romanizer as *names.ts*; the *src* folder of khmerlbdict as *khmerlbdict*; and *chuon-nath-v20.tsv*, made by `python -I tools/chuon-nath-v20.py <KhmerDictionary2.exe> <folder>/chuon-nath-v20.tsv`.
4. `node tools/build-data.js <folder>`. A file whose source is absent is left as it is. The monthly refresh rebuilds the Wiktionary files only: a word that comes in then has no count in *data/frequencies.js* until that file is rebuilt by hand.

On GitHub, *.github/workflows/refresh-data.yml* does steps 1, 2, and 4 on the 18th of each month, and commits the result if the tests pass. New entries, edited readings, and edited meanings are all taken over. The first set came from [kaikki.org](https://kaikki.org/dictionary/Khmer/), extracted on 2026-10-30 from the dump of 2026-10-01; kaikki.org marks that file as deprecated, so the refresh does not use it. The entries edited between that dump and 2026-12-17 were fetched again.

## New and updated entries, online

When the visitor turns it on, *js/online.js* asks Wiktionary about the lemmas of the text, at most 50 at a time, after a pause in the typing. A lemma that is new, or was edited since the copy was made, gets its link, meaning, and reading for the visit. When wiktionary.org cannot be reached, a line under the tick says so and the built-in copy is used. An entry whose meaning cannot be fetched keeps the one already here, if any. A new compound of known words is still split into them until the next refresh, since its parts are what the page asks about.

## Accuracy

Measured on 2026-12-19.

| What | Result |
| --- | --- |
| Word breaks, khPOS open test (1,000 lines) | 97.4 % precision, 96.4 % recall |
| The same without *chuon-nath.js* | 97.4 % precision, 96.1 % recall |
| The same without *frequencies.js* | 96.8 % precision, 96.6 % recall |
| Word breaks, khPOS closed test (1,000 lines) | 96.6 % precision, 95.8 % recall |
| Geographic Department, 9,488 official place names | 77.2 % identical, 96.3 % of letters right |
| Google's reading equals one of Wiktionary's, 6,755 shared words | 87.3 % |
| The rules' guess equals one of Wiktionary's, 9,451 words | 68.8 % |
| The same, words Google does not have, 2,696 words | 53.3 % |

Wiktionary is the yardstick for readings, so its own errors count against the others. Stress and syllable marks are not compared. Many words of the last row are long compounds, which the page would first split into known words.

The place names are those of the [Cambodia gazetteer](https://github.com/Manethpak/cambo-gazetteer) (data under the ODbL, used to measure only and not included). Spaces and capitals are not compared. The official spellings are not consistent among themselves (*Prek* and *Preaek*, *Ou* and *Our*), so no set of rules would match them all. No such set exists for UNGEGN or ALA-LC beyond published examples, so neither has an accuracy figure.

- `node tools/measure-readings.js`
- `node tools/measure-places.js <gazetteer-normalized.json>`
- `node tools/measure-segmentation.js <OPEN-TEST.word>`, with the test sentences of [khPOS](https://github.com/ye-kyaw-thu/khPOS) (CC BY-NC-SA 4.0, used to measure only and not included).

## Other projects looked at

Surveyed on 2026-12-18, starting from [awesome-khmer-language](https://github.com/seanghay/awesome-khmer-language).

| Project | What it offers | Outcome |
| --- | --- | --- |
| [khmerlang](https://github.com/khmerlang) | Keyboards (GPL 3.0), a number converter, an early romanizer from 2019 without its data | Nothing to take |
| [cambo-gazetteer](https://github.com/Manethpak/cambo-gazetteer) | Official place names in both scripts | Used to measure and correct the Geographic Department system |
| [khmerpronounce](https://github.com/seanghay/khmerpronounce) | 41,816 respellings from the 2022 dictionary of the Royal Academy of Cambodia | Not used. They agree with Wiktionary on 78.0 % of 8,308 shared words, against 87.3 % for Google's on its own shared words; adding the words made word breaks slightly worse; and the dictionary behind it is released for noncommercial use only |
| [khmer_segmenter](https://github.com/Sovichea/khmer_segmenter) | Word counts and lists from the same dictionary | Not used: noncommercial data |
| [khmer-name-romanizer](https://github.com/hangsopheak/khmer-name-romanizer) | How real people spell their names (MIT) | Used for the row of names |
| [Typer](https://github.com/Bayon-Labs/typer) | Sing Khmer spellings (MIT) | Source for the page's section on Sing Khmer |