# Multiplayer removed: Fluency Arcade is for studying alone

#766, 2026-12-14. Supersedes ADR 0012 (Versus on Ably), ADR 0022 (Ably only on the live site) and ADR 0026 (Arena), and the Arena part of ADR 0024.

Versus and Arena cost more trouble than they gave. A live game needs two players online at once, a referee on the server, a live connection service (Ably, whose free plan the tests and demos kept pushing over its limit) and its own browser tests, and every change to a minigame had to work in a room too. Few games were played. The app is for practising vocabulary, which a player does alone, so multiplayer goes, all of it, in two PRs: the mobile app first (#773), then the web app and the database.

**What goes.** The Multiplayer page, Versus (rooms, room codes, the versus record and rating) and Arena (its matches, rating, charge and attacks), the hub's MULTIPLAYER card and its M key, the `/api/versus`, `/api/arena`, `/api/realtime` and versus-record routes, Ably and the local realtime stand-in, and the multiplayer-only rules in `packages/core`: the duel reducer's versus and Arena kinds, a round with no heart broken, the server-sent fuse, and the sound cues only a room played. Old `/multiplayer`, `/versus` and `/arena` links redirect to the hub (`redirects()` in `next.config.ts`).

**The records go too.** One migration (`0021_remove_multiplayer`) deletes every Versus and Arena duel, and their rounds with them; rebuilds the item stats those rounds touched from the rounds left in the round log (item stats are rebuildable from it), so streaks and last-seen dates stay right rather than being subtracted; and drops the seven multiplayer tables. Unlike other migrations (ADR 0014), it drops tables the live code used, in the same PR, as Matt approved for this one: the phone app stopped using them first (#773), and only the minutes between the migration and the new build see the old web code without its tables (Versus, Arena, the Progress page's breakdown and deleting an account).

**What stays.** Challenge ratings (ADR 0024) belong to no account and only measure how hard each word is, so they stay; every round now moves them against a player rated 1200. Rows with mode `bot` still read (ADR 0021). Solo pieces that lived in versus folders (the minigame card icons, challenge ratings) moved out.

**Later.** Leagues-style progress against other players may come back, without live games: nothing here rules out comparing players who studied alone.
