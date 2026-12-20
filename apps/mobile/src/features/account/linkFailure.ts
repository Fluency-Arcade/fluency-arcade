/**
 * Why a LINK on the account page didn't work: the provider's sign-in
 * already has an account of its own (`taken`), or anything else.
 */
export type LinkFailure = "taken" | "failed";

/** The failure for Better Auth's error code; undefined when it gave none. */
export const linkFailureOf = (code: string | undefined): LinkFailure =>
  code === "SOCIAL_ACCOUNT_ALREADY_LINKED" ? "taken" : "failed";
