-- Multiplayer is removed (#766, ADR 0030): Versus and Arena games go, with what their rounds added.
-- 1. The item stats those rounds touched are rebuilt from the solo rounds left in the round log
--    (item_stat is rebuildable from it), counted as `totalsByItem` counts them, in the order played.
--    A key with no rounds left is deleted.
DELETE FROM "item_stat" s
USING (
	SELECT DISTINCT r."user_id", r."pack_id", r."item_id", r."prompt_kind"
	FROM "round_result" r
	JOIN "duel" d ON d."id" = r."duel_id"
	WHERE d."mode" IN ('versus', 'arena')
) k
WHERE s."user_id" = k."user_id" AND s."pack_id" = k."pack_id"
	AND s."item_id" = k."item_id" AND s."prompt_kind" = k."prompt_kind";--> statement-breakpoint
INSERT INTO "item_stat" (
	"user_id", "pack_id", "item_id", "prompt_kind", "right", "wrong", "timeouts", "streak",
	"last_outcome", "first_seen_at", "last_seen_at", "last_missed_at"
)
SELECT
	"user_id", "pack_id", "item_id", "prompt_kind",
	count(*) FILTER (WHERE "outcome" = 'correct'),
	count(*) FILTER (WHERE "outcome" = 'wrong'),
	count(*) FILTER (WHERE "outcome" = 'timeout'),
	-- Right answers since the last miss, or all of them if none.
	count(*) FILTER (WHERE "outcome" = 'correct' AND "n" > "last_miss_n"),
	(array_agg("outcome" ORDER BY "n" DESC))[1],
	(array_agg("at" ORDER BY "n"))[1],
	(array_agg("at" ORDER BY "n" DESC))[1],
	(array_agg("at" ORDER BY "n" DESC) FILTER (WHERE "outcome" <> 'correct'))[1]
FROM (
	SELECT *, coalesce(max("n") FILTER (WHERE "outcome" <> 'correct') OVER "key", 0) AS "last_miss_n"
	FROM (
		SELECT r."user_id", r."pack_id", r."item_id", r."prompt_kind", r."outcome", r."at",
			row_number() OVER (
				PARTITION BY r."user_id", r."pack_id", r."item_id", r."prompt_kind"
				ORDER BY r."at", r."id"
			) AS "n"
		FROM "round_result" r
		JOIN "duel" d ON d."id" = r."duel_id"
		WHERE d."mode" NOT IN ('versus', 'arena')
			AND EXISTS (
				SELECT 1 FROM "round_result" vr
				JOIN "duel" vd ON vd."id" = vr."duel_id"
				WHERE vd."mode" IN ('versus', 'arena')
					AND vr."user_id" = r."user_id" AND vr."pack_id" = r."pack_id"
					AND vr."item_id" = r."item_id" AND vr."prompt_kind" = r."prompt_kind"
			)
	) "numbered"
	WINDOW "key" AS (PARTITION BY "user_id", "pack_id", "item_id", "prompt_kind")
) "kept"
GROUP BY "user_id", "pack_id", "item_id", "prompt_kind";--> statement-breakpoint
-- 2. The Versus and Arena duels; their rounds go with them (cascade).
DELETE FROM "duel" WHERE "mode" IN ('versus', 'arena');--> statement-breakpoint
-- 3. The multiplayer tables.
DROP TABLE "arena_match" CASCADE;--> statement-breakpoint
DROP TABLE "arena_rating" CASCADE;--> statement-breakpoint
DROP TABLE "arena_round" CASCADE;--> statement-breakpoint
DROP TABLE "versus_match" CASCADE;--> statement-breakpoint
DROP TABLE "versus_rating" CASCADE;--> statement-breakpoint
DROP TABLE "versus_room" CASCADE;--> statement-breakpoint
DROP TABLE "versus_round" CASCADE;
