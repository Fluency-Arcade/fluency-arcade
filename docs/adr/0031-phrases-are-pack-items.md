# Phrases are pack items

#768, 2026-12-14. Extends ADR 0007.

The daily challenge teaches 5 practical things a day: 3 phrases (계산서 주세요, "The bill, please") and 2 everyday words (receipt, exit). A phrase is learned and missed like a word, so it is an **item**, the third kind beside words and grammar points: its own `phrases.json` in each pack, with the shared envelope (`id` such as `phrase.bill-please`, `kind: "phrase"`, optional `retired`) and a payload like a word's (`target`, `base` with the main meaning first, `tier`). `pnpm check:packs` validates it with the rest, and a pack with no phrases yet has `[]`.

Everyday words stay words: a word item gains an optional `everyday: true`, so their ids, history and every minigame that asks them are unchanged.

**What follows.** Word history keeps phrases under their item ids, with no database change; a phrase round is counted under the to-base prompt kind, as a word asked target to base is. The registry's `packItems` lists all three kinds, so the Wordbook, the Progress page, the Anki export and flashcards see phrases wherever they see words. Phrases are only asked in the daily challenge for now, as a pick-the-meaning round whose wrong options are other phrases' meanings; Word Strike, Listening and the rest still draw from words. Notes (`notes.json`) may name a phrase.

## Considered options

- **Phrases as words.** Rejected. A whole sentence in `words.json` would be dealt into Word Strike, Matching and the rest, which ask for one word typed or matched, and their wrong options would mix words with sentences.
- **Phrases as prompts that test a word.** Rejected. A phrase is something to learn whole, not one more way of asking about a word, and most phrases name no single word worth tracking.
- **A separate everyday list.** Rejected. A flag on the word keeps one entry per word, so marking a word everyday never splits its history.
