-- Gauntlet and the leaderboards are removed (#767, ADR 0031): every saved run goes with its table.
-- The rounds a run sent to word history stay: they are ordinary solo duels per minigame (ADR 0008).
DROP TABLE "gauntlet_run" CASCADE;
