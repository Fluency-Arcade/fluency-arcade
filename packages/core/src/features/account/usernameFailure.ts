/**
 * Why a username wasn't saved: a rule it breaks (`short`, `long`,
 * `characters`, `spaces`, `blocked`), `taken` by another account, or
 * `failed` (signed out, or the save itself). Each has its line in
 * `account.username.problems`.
 */
const USERNAME_FAILURES = [
  "short",
  "long",
  "characters",
  "spaces",
  "blocked",
  "taken",
  "failed",
] as const;

export type UsernameFailure = (typeof USERNAME_FAILURES)[number];

/**
 * The username route's answer (`{ failure }`): null once the username is
 * saved, else why not; `failed` for an answer it can't read.
 */
export function usernameAnswerOf(body: unknown): UsernameFailure | null {
  if (body && typeof body === "object" && "failure" in body) {
    const { failure } = body;

    if (failure === null) {
      return null;
    }

    return USERNAME_FAILURES.find((f) => f === failure) ?? "failed";
  }

  return "failed";
}
