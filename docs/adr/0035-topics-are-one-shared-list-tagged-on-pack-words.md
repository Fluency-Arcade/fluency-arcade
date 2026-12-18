# Topics are one shared list, tagged on pack words as pack data

#593, 2026-12-18.

An arcade game took its words from the whole pack, up to the difficulty's tier, so a player who wanted to practise food words or the words for a trip to the doctor had no way to. **Topics** let a word game (Wordbies, Avalanche run, Dance-off) play one subject's words only.

**One list for every pack.** Ten topic ids live in `packages/core/src/packs/topics.ts`, in the order the TOPIC menu lists them: `food`, `home`, `people`, `body`, `travel`, `town`, `work`, `shopping`, `nature`, `free-time`. Every pack uses the same ids, so a topic means the same thing in each language, a later Wordbook filter or topic stats can compare packs, and the names are interface text (`topics.names` in `en.ts`), not pack data, as ADR 0023 keeps all interface text. Per-pack topic lists were rejected: each pack would name and order its own, and nothing could be shared.

**Tags are pack data** (ADR 0007). A word item has an optional `topics` array of one or two ids; a word that fits none ("big", "to lose", "quickly") has none and plays only under ALL. `pnpm check:packs` checks every id is real, none is listed twice and none has more than two, and prints each pack's word count per topic. Phrases, gaps, scenes and grammar have no topics yet. Korean was tagged first; the other packs follow in their own content PRs (#997–#1001), and until then they show no TOPIC row.

**What a topic plays.** A topic is offered once the pack has at least 20 askable words in it (`TOPIC_MIN_WORDS`). The draw is filtered to the topic before anything else (`drawWords` and `wordMix` in `packages/core/src/game/minigames/shared/`): its words up to the difficulty's tier, and when that leaves fewer than the game needs, its next tiers whole, lowest first. A topic never pulls in words from outside it. With WORDS FROM, both sides of the word mix (ADR 0033) come from the topic. Wrong options in PICK still come from the whole pack, and bests, the round log and the Wordbook don't split by topic.

**Where it is kept.** The TOPIC row is remembered per game in this browser (ADR 0011), with no new storage; a stored topic the pack doesn't offer plays ALL. SENTENCES have no topics, so with SENTENCES the row is greyed at ALL.
