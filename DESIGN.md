# Design

A working tool: paste Khmer, compare the systems, copy one. The layout, type, colors, and components come from a design direction generated with Juice on 2026-12-18, chosen as the look of the page. New parts are drawn from it, not added to it.

- **Order:** one column of 960 px: the text, the transcription with the systems to show under it, the breakdown, then two folded sections and the credits. *Corrections* and *About* start folded.
- **Wordmark:** *Khmeroman* in the style of Khmer shop signs (*aksar muol*), drawn from letters of the font Moul that already read as Latin: ៣ is *m*, ០ *o*, ១ *a* and, mirrored, *e*, and the head of រ *r*. *K*, *h*, and *n* are assembled from the strokes of ៣ and រ. It is an outline in the page, so no font is loaded for it. Its letters are spaced by eye, from a spacing drawn by hand: *K* sits close to *h*, and *o*, *m*, *a*, and *n* are pulled in. The icon is its *K* and *r* in white on a simplified flag of Cambodia: red (#e00025) between two blue bands (#032ea1), in the flag's colors and 1:2:1 proportions. It ships as *icon.svg*, and as *favicon.ico*, *icon-192.png*, and *apple-touch-icon.png* for browsers that do not read an SVG icon, such as in-app ones.
- **Khmer name:** ខ្មែរ៉ូម៉ាំង, from ខ្មែរ and រ៉ូម៉ាំង at their shared រ, as in Latin. It is given in *About* only. It is a coinage and has not been checked by a native speaker.
- **Edges:** what stands below the panels, from the cards of the breakdown to the folded sections, starts at the left edge of the frame inside the panel. Rules and panels keep the outer edge, and the credits are centered.
- **Headings:** every section title is in Cambo at 22 px; bold Arimo is for labels within a section.
- **Type:** Arimo for the interface and the transcriptions, Cambo for the tagline, section titles, and prose, as a nod: its Latin letters were drawn after Khmer ones. It has one weight and no italic, so titles are regular and italics are slanted by the browser. Its license reserves the name, so the file is shipped unmodified. Tinos stands in for the letters Cambo lacks, and Noto Serif Khmer writes Khmer. All are served from *fonts/*.
- **Color:** near-black on warm white, or the reverse. The accent is kept for focus, the lemma pointed at, and hovered links. It is the blue of the flag of Cambodia (#032ea1) on the light theme and its red (#e00025) on the dark one, so each theme carries one of the flag's colors. The theme follows the system until the button is used.
- **Lemmas and words:** a wide gap with a thin line separates lemmas; a compound's inner words get a plain gap. Both are drawn by CSS on ordinary spaces, so selecting or copying gives clean text.
- **Meanings:** a card ends with the first sense of up to two parts of speech, in Cambo, and a small link to the article. The editor gives them all. A lemma without an article shows neither. The results carry no links: beside a transcription, a link named Wiktionary reads as the article of the text.
- **Words used:** *Breakdown* is the section of cards. A *lemma* is what a dictionary lists, and can be edited. A *sign* is punctuation, a digit, or a mark, and can only be explained. *Component* covers both.
- **Signs:** punctuation, digits, and marks stand among the lemmas grayed out and frameless. Pointed at, focused, or tapped, they all take the accent as their color, with nothing drawn behind them, and give their name in bold, in Latin and in Khmer, and then their use. One rule covers them all: letters make lemmas, and every other sign stands alone. A sign with a sound of its own, such as a vowel sign, lists its readings in the same explanation and not in a card. Marks that sit on a consonant are shown on a dotted circle. The first three signs after a lemma stay beside its card, and a longer string wraps like the cards do. Nothing may be wider than the page or than its card: a long word breaks.
- **Pointing at a lemma** tints it with the accent in every row, without a spread that would cover the slashes of IPA.
- **Ticks:** the size of the text beside them on a desktop, larger for fingers on a phone.
- **Paragraphs:** the prose of *About* is worded so that, at the full width of the page, no paragraph ends on a word by itself; `text-wrap: pretty` guards other widths where the browser has it. Measure again after changing that prose.
- **Legacy text:** when the text is Latin letters that a legacy (pre-Unicode) font drew as Khmer, one quiet line appears under the text box, in the type of the hints: what it looks like, a menu of layouts with the likeliest first, an icon button as tall as the menu, and below them the first words as they would become, marked as a preview. Nothing is converted unasked, since a guess that rewrites what was typed cannot be undone by eye. The line is gone as soon as the text is Khmer. After an independent review on 2026-12-19: the notice is a labeled group, not a live region, and is spoken once when it comes up and once after replacing; the menu keeps a layout chosen by hand; the replacement is typed in so that undo works, and leaves addresses alone; the menu is as tall as the button on a phone and has the rule color for its border; the Khmer line says it is a preview. On a phone the notice takes several lines: "one quiet line" holds on a desktop only.
- **Keyboard:** a button beside *Clear* opens a Khmer keyboard as a small panel over the page, at the bottom until moved by its bar. It is built from the cards and buttons already there. Its keys never take the focus from the text box, *Shift* and *AltGr* hold for one key, and marks are shown on a dotted circle as in the breakdown. *Type with my own keys* is off until ticked, since it changes what the keys of the computer do; shortcuts keep their meaning. Let go near an edge, a corner, or the middle, the panel snaps there and keeps that place when the window changes size. It has no shortcut of its own beyond *Esc*, which closes it. Touch devices do not get the button: they have keyboards of their own, and a page cannot switch them.
- **Relevant projects:** *About* ends with a short list of other sites and projects, titled *Relevant* and not *Related* so that it claims no tie to them, set like the sources: the name as a link and one small line on what it does. Each was opened before being listed; none is endorsed or affiliated.
- **Buttons:** *Copy* and *Clear* are icons that blend in until pointed at, with names for screen readers and tooltips.
- **Network:** the label at the top says *Offline*, or *Online look-up* once that is on. Nothing is sent unless the visitor turns the online look-up on, and the text under it says what is sent.
- **Notation:** IPA stands between slashes, one pair for each run of lemmas, in the copied text too. Digits stay outside, and punctuation is left out of that row, since it has no sound; it is kept inside what is not Khmer, such as 3.5. The panel is titled *Transcription*, not *Romanized text*, because IPA is no romanization.
- **Doubt is visible:** a dotted underline marks a reading guessed by rule, with a legend and a hidden label for screen readers.
- **Editor:** it opens under the row of the selected lemma, so it never covers it. One field, the Khmer respelling, drives all five systems, with *Save reading* beside it, a diskette, and *Remove correction*, a trash can, when there is one; field and buttons span the frame. *Split lemma*, *Join with next*, and *Close* are icons in its corner, named in tooltips, and they stay there: a long lemma wraps beside them, as long readings wrap in their columns, the same way as in the cards and with nothing hidden. A lemma of two pieces splits at once, since there is one place only. A join leaves the editor open on the lemma it made. The badge says *Joined by you* or *Split by you* when the limits of the lemma are a correction, even if its reading is a guess.
- **Corrections:** lemma, former reading struck out, new reading, and a small trash can: a cross closes or clears, and this removes. A join or split replaces the ones it grew out of, and a join the dictionaries give anyway is not kept.

## Asked for on 2026-12-20

- The button of the legacy notice is an icon button, as the others are, with *Replace with Khmer script* as its tooltip.
- The systems are listed with UNGEGN first, as the one most people expect, then the Geographic Department's and ALA-LC; Wiktionary's, a community's system, and IPA come last. The order is that of `SYSTEMS` in *js/engine.js*, which the lines, the ticks, the cards, and *About* all follow.
- The row of systems does not fold: folding it gained no room. In place of the arrow, a circled question mark opens *About* and goes to *The Five Systems*.
- *Corrections*, not *Your corrections*: the list need not be one's own.
- A sign under the pointer, or lit from the rows above, takes a color instead of a tinted square, whose shape sat awkwardly around tall or low signs: the flag blue in the light theme, and a lighter red (#ff6b7d) in the dark one, since the flag red is too dim for a glyph of that size on the dark surface.
- The footer gives the version and links to *CHANGELOG.md*; a test keeps the two in step.

## Checked on

- Edge, driven by the page tests at desktop and phone widths.
- Safari on an iPhone, by hand on 2026-12-19: the page looks right.
- Firefox and Android browsers have not been tried.

## Departures from the direction

- The *KM* badge is gone: it read as a language setting.
- The two lightest text colors are darkened to reach a contrast of 4.5:1.
- The editor shows the five results instead of five free fields, since they all derive from one reading.
- The text box starts empty, with three examples.
