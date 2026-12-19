# The five systems

## UNGEGN, Geographic Department, and ALA-LC

*js/spelling.js* writes all three from the spelling. The reading, when one is known, decides which unwritten vowels are pronounced and, for the first two, the series of each syllable.

The examples printed in both tables are in *tests/published.test.js*. These printed forms contradict their own table, and the table is followed:

| Word | Printed | Written here | Reason |
| --- | --- | --- | --- |
| ចង្អៀត | *châng’iet* | *châng’iĕt* | Table IV gives *iĕ* |
| រអិល | *rô’el* | *rô’ĕl* | Table IV gives *ĕ* |
| ក្រខ្វាក់ | *krakhvák* | *krakhvâk* | The table gives *â* for ា់ |

Choices where the sources leave room:

- UNGEGN lets the apostrophe for អ drop at the start of a word before a vowel. It is dropped.
- ឧ is *ŏ* or *ŭ* in UNGEGN, "a reference source should be consulted". It is always *ŏ*.
- The subscript ្ត is *d* when the reading says so and, without a reading, in the first cluster of a word unless ្រ follows.
- A compound is written apart where its dictionary reading is: ភ្នំពេញ is *phnum pénh*. ALA-LC allows this for any word (note 8), and UNGEGN does not say.
- The UNGEGN table does not give ឩ, ឨ, ិះ, or ឹះ. They are written *u*, *ŏk*, and the vowel followed by *h*.

The Geographic Department system (1995, modified 1997) is UNGEGN's consonants with vowels written without accents. Its values come from the same UNGEGN report and from the table in Wikipedia's [Romanization of Khmer](https://en.wikipedia.org/wiki/Romanization_of_Khmer). It is the nearest published system to what Google Translate shows.

Three habits of the official spellings are in neither table. They were found by comparing with the place names of the [Cambodia gazetteer](https://github.com/Manethpak/cambo-gazetteer), and are followed in this system only: letters that are not read at the end of a word are left out (ពោធិ៍ *pou*, សាន្ត *san*, ជាតិ *cheat*), a short vowel of the second series is written as it sounds (រត្ន *roat*), and ័យ is *ey* in the second series (ជ័យ *chey*).

## Wiktionary and IPA

*js/phonetic.js* is a port of [Module:km-pron](https://en.wiktionary.org/wiki/Module:km-pron). It reads a *respelling*: Khmer letters written as the word sounds, such as សៈ-ម៉ុទ for សមុទ្រ. On 2026-12-18 it gave the same output as the live module, run locally in Lua, for all 9,563 Khmer headwords tried, in both systems (1,540 of those spellings cannot be read without a respelling, and both agree on which).

It also did for all 9,933 respellings taken from Wiktionary's entries. A few spellings the module has no rule for, such as ៀះ, are rewritten in *js/engine.js* before they reach it.

Twelve of the 195 expectations in Wiktionary's own test page differ from the live module, for example *phseing* against *phseeng* for ផ្សេង. The port follows the module.

## Google Translate

Google Translate's romanization follows none of these systems, and no description of it was found. Sampled on 2026-12-18 with 33 words, it looks like a letter-by-letter conversion without accents: it drops unwritten vowels (ចង់ *chng*, កំពង់ចាម *kampngcham*), writes silent letters (អ្នក *anak*, ភូមិ *phoumi*), and often gives the same letters to different vowels. Google's Khmer lexicon, used here for readings, is a separate work.

## Sing Khmer

The informal romanization of chats has no standard, so it is described in the page and not written by it. Sources: [Romanization of Khmer](https://en.wikipedia.org/wiki/Romanization_of_Khmer), which cites Joshua Wilwohl's research, and the spellings recorded by [Typer](https://github.com/Bayon-Labs/typer) (MIT). [Samdei Type](https://github.com/Samdei-Labs/samdei-type) and [AkaraAlpha](https://github.com/netra-ai-lab/Romanized-Khmer-to-Khmer-Transliteration) also convert it to Khmer script.

## Letters, signs, and what is no cluster

Letters make lemmas, and every other sign stands alone, with an explanation. Three rules follow from that:

- **A cluster** is a letter, at most two subscripts, a shifter, one vowel sign (two when one is ុ, typed for a shifter as in សុី), and at most two other signs, none twice. What is piled on a letter beyond that is shown as signs standing alone: the third subscript of ក្ខ្គ្ឃ leaves its ្ apart. A mark typed twice in a row counts once. Such a ុ is read as the shifter it stands for, ៊ on ស, ហ, and អ and ៉ on the consonants that take it, and as nothing on any other consonant.
- **Letters that spell no known word** and have no vowel sign or stack to belong to are letters being listed, as in an alphabet or an acronym read out, and each is a lemma: កខគ is three. Where they do spell a word, it is the word: ធន, "wealth", inside ទធនប. A space keeps letters apart.
- **An unknown word** is the run of unknown clusters written with a vowel sign or a stack, together with the one or two bare consonants that open, link, or close it. Three or more bare letters in a row are letters again.

Dates of the lunar calendar (U+19E0 to U+19FF) are written out: *5 koet* is the fifth day of the waxing moon, *5 roc* of the waning one.

## Signs by themselves, and rare characters

*js/signs.js* names and explains every sign of the two Khmer blocks of Unicode, from the [Unicode names list](https://www.unicode.org/Public/UNIDATA/NamesList.txt) and Wikipedia's [Khmer script](https://en.wikipedia.org/wiki/Khmer_script). A test checks that every character is either read or explained.

- **Vowel signs** alone are read as on the first consonant of each series, អ and អ៊: ិ is *ĕ ~ ĭ* in UNGEGN. ALA-LC has one value for both.
- **Marks** such as ៉ and ៍ have no sound of their own, so they are explained and leave nothing in the results.
- **ឝ** and **ឞ**, used for Sanskrit and Pali, are read as ស, and are *ś* and *ṣ* in ALA-LC. **ឣ** and **ឤ** are read as អ and អា, for which Unicode says to write them.
- **ៜ** is no punctuation: it stands for a vowel left out in Sanskrit, like the Devanagari avagraha. No table gives it a value, so it becomes an apostrophe in all systems.
- **្** without a consonant after it is ignored.
- The digits of divination (៰–៹) become digits. The lunar date symbols are explained and written out.

## Personal names

Names are spelled by habit, not by a system, and no source was found that says who settles the Latin spelling on Cambodian papers. That it is not always the bearer is documented only by cases: a student whose new identity card had his name misspelled ([Phnom Penh Post](https://www.phnompenhpost.com/national/hefty-fees-follow-national-id-card-foibles)), and people reporting an English spelling changed or mistaken by the issuing office ([forum thread, 2023](https://cambodiaexpatsonline.com/ask-the-expats-questions-answers/ministry-issues-for-khmer-t56057.html)). The page therefore says that this may happen, not how often.

So names get a row of their own with the usual spelling. *js/engine.js* takes a lemma for part of a name only from its context: it is in the list of name parts and is no ordinary word, or it follows a title (លោក, កញ្ញា, ឈ្មោះ) or stands next to another name. Very frequent words such as ជា, also the surname *Chea*, count only between a title and a name. A line that holds nothing but parts of names is taken for a name too, up to four of them. A part in no list is written by the Geographic Department system and underlined with dots. The spelling shown is the most frequent in the data; a given person may use another, and the editor lists the others.

No accuracy figure exists: the test sentences have no official spellings to compare with. The project the data comes from reports that the first guess is the official spelling for 83 % of names on curated lists.

## Other languages of Cambodia

Bunong, Tampuan, and other related languages are also written in Khmer script, each with its own spelling rules, so the Khmer rules cannot be applied to them. SIL publishes dictionaries for [Bunong](https://www.webonary.work/bunong/) (6,244 entries) and [Tampuan](https://www.webonary.work/tampuan/) (4,697 entries). Tampuan's reserves all rights and Bunong's states no open license, so either would need SIL's permission, plus a description of the spelling to write rules from.

## Words without a reading

The rules guess a respelling from the spelling, and the page marks the word. Silent letters, loanwords, and compounds written as one word are where they fail most.
