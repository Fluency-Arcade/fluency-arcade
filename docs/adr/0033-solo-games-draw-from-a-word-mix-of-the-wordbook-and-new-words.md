# Solo games draw from a word mix of the Wordbook and new words

#771, 2026-12-14.

Every solo game took its words from the pack, up to the difficulty's tier, and never looked at the player's Wordbook. A new player kept meeting the same few words they had already answered, and a long-time player had no way to drill their own. **Words from**, a setting under DIFFICULTY in the Single player area, now sets how much of a game comes from the account's Wordbook and how much from new words at the player's level.

**The word mix.** At START a signed-in player's game draws from a **word mix** of up to 40 words instead of the difficulty's tier list. The Wordbook share (0, 25, 50, 75 or 100% of 40) is the Wordbook's words of any tier, lowest recall chance first: DUE items by their recall chance (ADR 0028), then the rest by when FSRS schedules their soonest card, since a card due sooner has the lower chance now. The new share is words the account never answered, from the difficulty's tiers, shuffled. A side that runs short is filled from the other. Because the mix then takes every Wordbook word and every new word, it never has fewer words than the tier list it replaces, so it needs no separate fallback. The mix is a plain function in `packages/core` (`wordMix`), unit-tested; each game draws its rounds from it as it drew from the tier list.

**Where the Wordbook comes from.** The web reads the account's whole Wordbook from the existing Wordbook route (`/api/packs/[packId]/wordbook`, the mobile app's) through TanStack Query when the Single player area opens, and a recorded duel invalidates it. PLAY waits while it loads; if the read fails, the game draws the tier list. Nothing new is stored: no table, no column, and the setting is kept in this browser (ADR 0011).

**Which games.** Typing race and Listening, with WORDS: the Single player area's games that draw pack words by difficulty. The spec named Word Strike, Multiple choice and Matching pairs too, but the games reshape (ADR 0031) took them off the area while it was being built, and practice duels, the daily, story mode, study mode and gap sentences keep their own draws. A game that comes back to the area picks up the mix in its own ticket. Wordbies follows in #785; the mobile app later.

**Typing race answers don't count.** The spec drew the line at words answered in any prompt kind, but the Wordbook read the mix uses leaves out Typing race answers, as the Wordbook page itself does: a typed word has no FSRS card, so no recall chance to sort by. A word only ever typed in Typing race is a new word for the mix. Counting it would need a second read of the round log for one game; it can follow if players notice.

**Default.** Until the player first moves it, ALL NEW while the Wordbook in the pack has fewer than 30 words, HALF from then, so a new player keeps meeting new words and a regular one gets a mix.
