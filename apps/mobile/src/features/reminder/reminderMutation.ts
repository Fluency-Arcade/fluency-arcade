import { mutationOptions } from "@tanstack/react-query";

/** The reminders to have scheduled, in place of any there: none turns them off. */
export type Reminders = { times: Date[]; body: string };

/**
 * How a change to the reminders runs: one at a time, in the order asked, so
 * a later cancel runs after an earlier change's schedules and the last
 * change is the one that stays. It never uses the network, so it doesn't
 * wait for it.
 */
export const reminderMutation = (
  replace: (reminders: Reminders) => Promise<void>,
) =>
  mutationOptions({
    mutationFn: replace,
    scope: { id: "daily-reminder" },
    networkMode: "always",
  });
