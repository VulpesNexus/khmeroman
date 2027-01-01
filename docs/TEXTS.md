# The page in another language

Khmeroman, Khmercode, and Khmersing share one scheme, and one file of code, *js/texts.js*. Change it on the three together.

- **English is the source.** It stands in *index.html* and in the scripts, and each English text is its own key. There is no list of identifiers to keep in step, and a text without a translation stays in English.
- **One file for a language:** *data/texts/km.js* holds `KhmerTexts.add("km", { "Keep word spaces": "…" })`. It is fetched only when that language is chosen.
- **Turning a language on:** name it in `<html lang="en" data-texts="km">`. The button beside *Dark* then appears, with the name of the other language. Until then, it is hidden and nothing else changes.
- **The choice is shared** by the three sites, which share an address. Before any choice, the page follows the language of the browser.

## How a text is written

| In the key | What it is |
| --- | --- |
| `*x*` | italics |
| `[x]` | a link |
| `<x>` | a sample of what it names, such as the dotted word of the legend |
| ` / ` | a line break |
| `{n}` | a part that the page fills in |

The signs, the links, and the parts can move within the sentence. Where a text has two links with words of their own, they keep their order, so check it.

In the page, `data-slot="n"` marks a part that a script fills in, `data-apart` a text of its own inside another one, and `translate="no"` what stays as it is.

In a script, `T("{n} to check", { n })` gives a text, `T.count(n, "{n} star set.", "{n} stars set.")` one with an English singular, `T.as(key, english, values)` one whose English is made by the script, `T.nodes(…)` one with italics or links, and `T.said(text, general)` a sentence made elsewhere, with a general one to fall back on. What a script has drawn, it draws again in `KhmerTexts.onChange(…)`.

The texts test puts « » around every text and fails on any that is left without.
