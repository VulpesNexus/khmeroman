# Khmeroman

*the Khmer romanizer* · ខ្មែរ៉ូម៉ាំង

**[Open Khmeroman](https://vulpesnexus.github.io/khmeroman/)**

![Khmeroman transcribing a sentence in five systems](docs/preview.png)

A web page that transcribes Khmer text in five systems at once: four romanizations, which are Wiktionary's, UNGEGN, the Geographic Department of Cambodia's, and ALA-LC, and the International Phonetic Alphabet. It adds the usual spelling of personal names, and the English meaning of each lemma that the English Wiktionary has, with a link to its article. It runs entirely in the browser and works offline.

## Use

Go to [vulpesnexus.github.io/khmeroman](https://vulpesnexus.github.io/khmeroman/). For use without a connection, [download it](https://github.com/VulpesNexus/khmeroman/archive/refs/heads/main.zip) and open *index.html*. There is nothing to install or build.

Type or paste Khmer text. Each system gets a line with a *Copy* button, and each lemma can be selected to change its reading, split it, or join it with the next one. Thin lines show where the lemmas divide; they are not copied. Corrections are saved in the browser and can be exported.

On a computer, the keyboard button of the text box opens a Khmer keyboard on the screen, in the NiDA layout. With *Type with my own keys* ticked, the physical keys type the same letters while it is open.

Lemmas with a dotted underline are in no dictionary with a reading, so spelling rules guessed theirs. Check those first.

The built-in copy of Wiktionary is refreshed every month. *Look for new and updated Wiktionary entries online*, off by default, sends the lemmas of the text to wiktionary.org and shows what was added or edited since.

## Limits

- The breaks between lemmas are computed, and some will be wrong. A space or a correction fixes them.
- A lemma with several readings gets the first one. The others are listed when it is selected.
- IPA and Wiktionary's system describe standard Khmer, not the Phnom Penh dialect.
- Khmer script is also used for Pali and for minority languages of Cambodia. All of it is transcribed as Khmer.
- Letters in a row that happen to spell a word are taken for the word, and an unknown word made only of bare letters is read letter by letter. A space or a correction settles either.
- Personal names are recognized by their context, so some are missed. The spelling given is the usual one, not necessarily that of the person.

## Test

`node --test "tests/*.test.js"` needs Node.js 22 or later. The page test uses Edge or Chrome, without a window, and is skipped if neither is found.

## More

- [The five systems](docs/SYSTEMS.md) and where they depart from their sources
- [Data](docs/DATA.md): sources, licenses, accuracy, and how to rebuild it
- [Design](DESIGN.md)

## License

The project's own code is under the [MIT License](LICENSE). These parts keep their own:

- *js/phonetic.js*, ported from Wiktionary's [Module:km-pron](https://en.wiktionary.org/wiki/Module:km-pron) by its contributors, *data/wiktionary.js*, and *data/meanings.js*: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- *data/names.js*: [MIT](docs/licenses/khmer-name-romanizer-MIT.txt), copyright (c) 2026 Khmer Name Translit contributors, from [khmer-name-romanizer](https://github.com/hangsopheak/khmer-name-romanizer)
- The layout in *js/keyboard.js*: [Unicode License](docs/licenses/Unicode-License.txt), from the "Khmer (NIDA)" keyboard of [Unicode CLDR](https://github.com/unicode-org/cldr) 42
- *data/google.js*: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), converted from Google's Khmer lexicon
- *data/chuon-nath.js*: [LGPL 2.1](docs/licenses/LGPL-2.1.txt), derived from the Open Institute's digitization of the Chuon Nath dictionary
- *fonts/*: SIL Open Font License 1.1. The wordmark is drawn from the Khmer letters of [Moul](https://github.com/danhhong/Moul), under the same license
