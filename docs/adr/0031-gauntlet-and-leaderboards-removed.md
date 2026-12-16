# Gauntlet and the leaderboards removed: Single player holds only real games

#767, 2026-12-14.

The Single player list had grown into a list of exercises. Gauntlet strung the practice games together into one run with a ladder, two modes and weekly and all-time leaderboards, and the practice games (Word Strike, Gap Guard, Multiple choice, Sentence building, Matching pairs) each had a card of their own beside the games. They are drills, not games, and a leaderboard for drills compared players who weren't playing the same thing. The app rework (#762) keeps Single player for real games and brings the drills back as study exercises later (#786). As with multiplayer (ADR 0030), the phone app went first (#787), then the web app and the database.

**What goes.** Gauntlet (its card, run, HUD, round start band, game over, coach tip, NORMAL and ULTRA setting and its stored browser setting), the leaderboards (`/leaderboard`, the account menu's LEADERBOARD row), the `/api/gauntlet`, `/api/packs/[packId]/gauntlet` and `/api/packs/[packId]/leaderboards` routes, and their rules in `packages/core`: the duel reducer's Gauntlet kind, Gauntlet's fuse ladder and modes, best runs and the leaderboard week. Old `/leaderboard` links redirect to `/play` (`redirects()` in `next.config.ts`).

**The runs go too.** One migration (`0023_remove_gauntlet`) drops the `gauntlet_run` table and every saved run with it, in the same PR as the code, as Matt approved (ADR 0014's exception, as in ADR 0030): the phone app stopped using it first. The rounds a run sent to word history stay: they were ordinary solo duels, one per minigame it dealt (ADR 0008), so the Wordbook, missed items and due cards don't change.

**What stays.** The five practice games stay in the minigame registry and keep playing where they are used: Wordbook practice (PRACTISE N DUE and missed-word practice), the hub tip's practice chooser, the daily challenge (Word Strike) and story mode. Only their cards leave Single player, which now lists Typing race, Listening and Numbers (Listening and Numbers while a voice for the pack is known); Wordbies keeps its own door. A link or remembered choice naming a removed card (the last card played, a hub tip) opens the list at its first card. Old solo best scores for the practice games stay in `best_score`, unshown.

**Later.** The word drills (Word Strike, Multiple choice, Matching pairs) returned as study exercises (#786); Gap Guard and Sentence building follow (#882). New arcade games join the Single player list in their own tickets.
