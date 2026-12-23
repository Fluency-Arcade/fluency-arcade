# Word types and grammar groups are shared lists, tagged as pack data

#1204, 2026-12-23.

The Progress page is getting a SKILL breakdown (nouns, verbs, particles and so on, #604), but nothing in a pack said what kind of word an item is, or which grammar points belong together. Each word now has a **word type** and each grammar point a **grammar group**.

**Tagged by hand, as pack data** (ADR 0007), like topics (ADR 0035). It can't be worked out from the meanings: Korean 젊다 is glossed "young" and nouns carry no marker. No database change.

**One list each, shared by every pack**, so a skill means the same in each language. The word types live in `packages/core/src/packs/wordTypes.ts`: `noun`, `verb`, `adjective` and `other`. Four only; adverbs, pronouns, numbers, question words, prepositions, conjunctions and interjections are all `other`. The grammar groups live in `packages/core/src/packs/grammarGroups.ts`, in this order: `particles`, `verb-forms`, `noun-forms`, `pronouns`, `prepositions`, `counters` and `patterns`. A pack simply has no points in a group it doesn't need. Per-pack lists were rejected, as for topics: nothing could be compared across packs.

**A word's type is its class in the target language**, in the meaning its `base` names: a Korean descriptive verb (젊다 "young") is `adjective`, an action verb `verb`, and a noun stays `noun` where 하다 can follow it. 있다 "to be (there)" is a `verb`.

**What is checked.** A word item's `wordType` is optional until every pack is tagged; #604 makes it required. A grammar item's `group` is required. The schemas take only the shared ids, and `pnpm check:packs` prints each pack's askable word count per word type, with how many have none, and its grammar point count per group. Korean words and every pack's grammar points were tagged first (#1204); the other packs' words follow in their own content PRs (#1205, #1206). Phrases, gap sentences and scenes have neither.
