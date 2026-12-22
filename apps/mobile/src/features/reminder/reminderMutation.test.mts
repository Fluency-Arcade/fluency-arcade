/**
 * Unit tests for the order the daily reminders are replaced in: one change
 * at a time, so a switch turned off while they are being scheduled leaves
 * none. A fake phone answers each call after a moment, as the real one does.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { setTimeout as wait } from "node:timers/promises";

import { onlineManager, QueryClient } from "@tanstack/react-query";

import { reminderMutation, type Reminders } from "./reminderMutation.ts";

const SEVEN_PM = new Date("2026-12-22T19:00Z");
const ON: Reminders = { times: [SEVEN_PM], body: "Play" };
const OFF: Reminders = { times: [], body: "Play" };

/** A phone whose cancel and schedule calls each take a moment to land. */
function fakePhone() {
  const steps: string[] = [];
  let scheduled = 0;
  const client = new QueryClient();
  const options = reminderMutation(async ({ times }) => {
    await wait(5);
    scheduled = 0;
    steps.push("cancel");
    await wait(5);
    scheduled += times.length;
    steps.push(`schedule ${times.length}`);
  });

  return {
    client,
    steps,
    scheduled: () => scheduled,
    replace: (reminders: Reminders) =>
      client.getMutationCache().build(client, options).execute(reminders),
  };
}

describe("reminderMutation", () => {
  afterEach(() => onlineManager.setOnline(true));

  it("leaves none when turned off while they are being scheduled", async () => {
    const phone = fakePhone();

    await Promise.all([phone.replace(ON), phone.replace(OFF)]);

    assert.deepEqual(phone.steps, [
      "cancel",
      "schedule 1",
      "cancel",
      "schedule 0",
    ]);
    assert.equal(phone.scheduled(), 0);
  });

  it("keeps the last change's when turned off and on again", async () => {
    const phone = fakePhone();

    await Promise.all([
      phone.replace(ON),
      phone.replace(OFF),
      phone.replace(ON),
    ]);

    assert.equal(phone.scheduled(), 1);
  });

  it("runs offline too", async () => {
    const phone = fakePhone();

    onlineManager.setOnline(false);
    void phone.replace(ON);
    void phone.replace(OFF);
    await wait(100);

    assert.equal(phone.steps.length, 4);
    assert.equal(phone.scheduled(), 0);
  });

  it("still cancels when signing out forgets the account's reads", async () => {
    const phone = fakePhone();

    void phone.replace(ON);
    void phone.replace(OFF);
    phone.client.removeQueries();
    await wait(100);

    assert.equal(phone.steps.length, 4);
    assert.equal(phone.scheduled(), 0);
  });
});
