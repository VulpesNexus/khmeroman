# Data

| File | Source | License | What is kept |
| --- | --- | --- | --- |
| *data/wiktionary.js* | Khmer entries of the English Wiktionary | CC BY-SA 4.0 | Headwords and respellings |
| *data/meanings.js* | The same entries | CC BY-SA 4.0 | Titles, and English senses by part of speech |
| *data/google.js* | [Google's Khmer lexicon](https://github.com/google/language-resources/tree/master/km/data) | CC BY 4.0 | Headwords, with phonemes converted to respellings |
| *data/names.js* | [khmer-name-romanizer](https://github.com/hangsopheak/khmer-name-romanizer) | MIT | Parts of personal names and their usual spellings |
| *data/chuon-nath.js* | [Chuon Nath dictionary](https://github.com/ericvida/khmer-dictionary-spice), digitized by the Open Institute | LGPL 2.1 | Headwords and word counts; no definition and no reading |

When both have a word, Wiktionary's reading wins over Google's. Chuon Nath's word counts help find the word breaks. Its "read as" notes are not used: many give the form found in compounds (លោកៈ for លោក), and on the 187 words shared with Wiktionary they agreed with it 67 times, against 132 for the spelling rules alone.

## The Chuon Nath data

It is used under the LGPL 2.1, the license [the repository it comes from](https://github.com/ericvida/khmer-dictionary-spice) states, citing the Open Institute, which digitized the dictionary. The Open Institute's own release was not checked. The page works without the file: delete it and its line in *index.html*, and fewer word breaks are found (see below).

## Personal names

*data/names.js* holds 1,459 parts of names with their usual spellings, from [khmer-name-romanizer](https://github.com/hangsopheak/khmer-name-romanizer) (MIT), which mined them from Wikidata, Wikipedia, and lists checked by readers of Khmer. They are single surnames and given names; nobody's full name is stored. Spellings whose consonants do not fit the Khmer are dropped by the build, since some pairs were misaligned, and so are spellings of two words.

## The keyboard layout

*js/keyboard.js* holds the three layers of the NiDA layout (plain, Shift, and AltGr), copied from *keyboards/windows/km-t-k0-windows-extended.xml*, "Khmer (NIDA)", in [Unicode CLDR](https://github.com/unicode-org/cldr) 42, under the Unicode License. The space bar gives the invisible space that Khmer puts between words, and Shift with it a visible one.

## Rebuild

1. `python -I tools/fetch-wiktionary.py <folder>/wikt.json`. Wiktionary limits the rate, so it takes a while.
2. `node tools/fetch-meanings.js <folder>` gets the meanings of entries that are new or were edited since *data/meanings.js* was built. The file names the newest revision it was built from.
3. To rebuild the other two dictionaries as well, save *km/data/lexicon.tsv* as *google.tsv* and *kh_dictionary.csv* as *chuon-nath.csv* in the same folder.
4. `node tools/build-data.js <folder>`. A file whose source is absent is left as it is.

On GitHub, *.github/workflows/refresh-data.yml* does steps 1, 2, and 4 on the fourth of each month, and commits the result if the tests pass. New entries, edited readings, and edited meanings are all taken over. The first set came from [kaikki.org](https://kaikki.org/dictionary/Khmer/), extracted on 2026-10-30 from the dump of 2026-10-01; kaikki.org marks that file as deprecated, so the refresh does not use it. The entries edited between that dump and 2026-12-17 were fetched again.

## New and updated entries, online

When the visitor turns it on, *js/online.js* asks Wiktionary about the lemmas of the text, at most 50 at a time, after a pause in the typing. A lemma that is new, or was edited since the copy was made, gets its link, meaning, and reading for the visit. Failures are silent. A new compound of known words is still split into them until the next refresh, since its parts are what the page asks about.

## Accuracy

Measured on 2026-12-18.

| What | Result |
| --- | --- |
| Word breaks, khPOS open test (1,000 lines) | 96.8 % precision, 96.6 % recall |
| The same without *chuon-nath.js* | 96.9 % precision, 92.8 % recall |
| Word breaks, khPOS closed test (1,000 lines) | 96.0 % precision, 96.1 % recall |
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
