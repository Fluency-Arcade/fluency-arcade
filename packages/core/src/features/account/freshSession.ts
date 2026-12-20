/**
 * Why an account delete, or a sign-in method's unlink, didn't happen. Better
 * Auth refuses both from a session signed in more than a day ago, so the
 * player signs in again first; anything else is a plain failure.
 */
export type FreshSessionFailure = "signInAgain" | "failed";

/**
 * Better Auth's codes for a session too old: delete-user's own check answers
 * SESSION_EXPIRED, unlink-account's `freshSessionMiddleware` SESSION_NOT_FRESH.
 */
const STALE_SESSION_CODES: ReadonlySet<string> = new Set([
  "SESSION_EXPIRED",
  "SESSION_NOT_FRESH",
]);

/** The failure for Better Auth's error code; undefined when it gave none. */
export const freshSessionFailureOf = (
  code: string | undefined,
): FreshSessionFailure =>
  code !== undefined && STALE_SESSION_CODES.has(code)
    ? "signInAgain"
    : "failed";
