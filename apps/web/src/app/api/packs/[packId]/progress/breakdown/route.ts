import { readAppBreakdown } from "@/features/progress-page/server/breakdownRead";
import { breakdownGet } from "@/features/progress-page/server/progressGet";
import { currentUserId } from "@/server/auth";

/**
 * The signed-in account's BREAKDOWN rows in one pack, for the mobile app
 * (#1055): every game, difficulty, prompt kind or offered topic
 * (`?by=game|difficulty|prompt|topic`) over the window (`?window=4w|3m|all`), read as the web's table reads them.
 */
export const GET = breakdownGet({ currentUserId, readAppBreakdown });
