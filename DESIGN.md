# Design

A working tool: paste Khmer, compare the systems, copy one. The layout, type, colors, and components come from a design direction generated with Juice on 2026-12-18, chosen as the look of the page. New parts are drawn from it, not added to it.

- **Order:** one column of 960 px: the text, the romanized text with the systems to show under it, the breakdown, then two folded sections and the credits. *Your corrections* and *About* start folded.
- **Wordmark:** *Khmeroman* in the style of Khmer shop signs (*aksar muol*), drawn from letters of the font Moul that already read as Latin: ៣ is *m*, ០ *o*, ១ *a* and, mirrored, *e*, and the head of រ *r*. *K*, *h*, and *n* are assembled from the strokes of ៣ and រ. It is an outline in the page, so no font is loaded for it. The icon is its *K*.
- **Khmer name:** ខ្មែរ៉ូម៉ាំង, from ខ្មែរ and រ៉ូម៉ាំង at their shared រ, as in Latin. It is given in *About* only. It is a coinage and has not been checked by a native speaker.
- **Edges:** what stands below the panels, from the cards of the breakdown to the folded sections, starts at the left edge of the frame inside the panel. Rules and panels keep the outer edge, and the credits are centered.
- **Headings:** every section title is in Cambo at 22 px; bold Arimo is for labels within a section.
- **Type:** Arimo for the interface and the romanized text, Cambo for the tagline, section titles, and prose, as a nod: its Latin letters were drawn after Khmer ones. It has one weight and no italic, so titles are regular and italics are slanted by the browser. Its license reserves the name, so the file is shipped unmodified. Tinos stands in for the letters Cambo lacks, and Noto Serif Khmer writes Khmer. All are served from *fonts/*.
- **Color:** near-black on warm white, or the reverse. Red is kept for focus, the lemma pointed at, and hovered links. The theme follows the system until the button is used.
- **Lemmas and words:** a wide gap with a thin line separates lemmas; a compound's inner words get a plain gap. Both are drawn by CSS on ordinary spaces, so selecting or copying gives clean text.
- **Meanings:** a card ends with the first sense of up to two parts of speech, in Cambo, and a small link to the article. The editor gives them all. A lemma without an article shows neither. The results carry no links: beside a romanization, a link named Wiktionary reads as the article of the text.
- **Words used:** *Breakdown* is the section of cards. A *lemma* is what a dictionary lists, and can be edited. A *sign* is punctuation, a digit, or a mark, and can only be explained. *Component* covers both.
- **Signs:** punctuation, digits, and marks stand among the lemmas grayed out and frameless. Pointed at, focused, or tapped, they give their name in bold, in Latin and in Khmer, and then their use. A vowel sign by itself has readings, so it gets a card, with nothing to edit. Marks that sit on a consonant are shown on a dotted circle.
- **Pointing at a lemma** tints it red in every row, without a spread that would cover the slashes of IPA.
- **Ticks:** the size of the text beside them on a desktop, larger for fingers on a phone.
- **Paragraphs:** the prose of *About* is worded so that, at the full width of the page, no paragraph ends on a word by itself; `text-wrap: pretty` guards other widths where the browser has it. Measure again after changing that prose.
- **Buttons:** *Copy* and *Clear* are icons that blend in until pointed at, with names for screen readers and tooltips.
- **Network:** the label at the top says *Offline*, or *Online look-up* once that is on. Nothing is sent unless the visitor turns the online look-up on, and the text under it says what is sent.
- **Notation:** IPA stands between slashes, one pair for each run of lemmas, in the copied text too. Digits and punctuation stay outside.
- **Doubt is visible:** a dotted underline marks a reading guessed by rule, with a legend and a hidden label for screen readers.
- **Editor:** it opens under the row of the selected lemma, so it never covers it. One field, the Khmer respelling, drives all five systems.
- **Corrections:** lemma, former reading struck out, new reading, and a small cross. A join or split replaces the ones it grew out of, and a join the dictionaries give anyway is not kept.

## Departures from the direction

- The *KM* badge is gone: it read as a language setting.
- The two lightest text colors are darkened to reach a contrast of 4.5:1.
- The editor shows the five results instead of five free fields, since they all derive from one reading.
- *Systems* folds its list, which its arrow implies.
- The text box starts empty, with three examples.
