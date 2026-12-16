import type { DailyStatus } from "@fluency-arcade/core/features/daily/daily";
import { dailyItems } from "@fluency-arcade/core/features/daily/dailySet";
import { loadPack } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useQuery } from "@tanstack/react-query";
import { Redirect, useRouter } from "expo-router";
import { Suspense, use, useState } from "react";

import { Screen } from "@/components/Screen";
import { DailyLearn } from "@/features/daily/DailyLearn";
import { DailyQuiz } from "@/features/daily/DailyQuiz";
import { dailyQuery } from "@/features/daily/dailyStatus";
import { dailyStep } from "@/features/daily/dailySteps";
import { useSettings } from "@/features/settings/SettingsProvider";
import { goBack } from "@/lib/goBack";

/** The daily challenge in the chosen language. */
export default function Daily() {
  const { packId } = useSettings();

  // No language chosen yet: back to the first screen, which asks for one.
  if (packId == null) {
    return <Redirect href="/" />;
  }

  return (
    <Suspense fallback={<Screen>{null}</Screen>}>
      <DailyGate packId={packId} />
    </Suspense>
  );
}

/** Waits for the pack's words and the account's daily status, read on arrival: a status kept from before may be out of date (a daily finished on the web). */
function DailyGate({ packId }: { packId: string }) {
  const pack = use(loadPack(packId));
  const { data, isError, isFetchedAfterMount } = useQuery(dailyQuery(packId));

  if (!data || !isFetchedAfterMount) {
    // Offline: no day to play, so back to the hub.
    return isError ? <Redirect href="/" /> : <Screen>{null}</Screen>;
  }

  return <DailyRun pack={pack} arrival={data.status} />;
}

/**
 * Only an account that hasn't completed today's challenge comes in; a
 * finished one, or a pack with no set today, goes back to the hub. It opens
 * on the learn screen, TODAY'S 5, and START QUIZ starts the quiz. The gate
 * is for arriving: once the run's own recording has the status read again,
 * the finished run stays on DAILY DONE.
 */
function DailyRun({
  pack,
  arrival,
}: {
  pack: LanguagePack;
  arrival: DailyStatus;
}) {
  const router = useRouter();
  // The status as it stood on arrival, whatever is read after.
  const [status] = useState(arrival);
  const [started, setStarted] = useState(false);
  const items = dailyItems(pack, status.day);
  const back = () => goBack(router, "/");

  switch (dailyStep(status, items.length, started)) {
    case "hub":
      return <Redirect href="/" />;
    case "learn":
      return (
        <DailyLearn
          pack={pack}
          items={items}
          streak={status.streak}
          onBack={back}
          onStart={() => setStarted(true)}
        />
      );
    case "quiz":
      return (
        <DailyQuiz
          pack={pack}
          day={status.day}
          onBack={back}
          onDone={() => router.dismissTo("/")}
        />
      );
  }
}
