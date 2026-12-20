import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useQuery } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useTranslations } from "use-intl";

import { Screen } from "@/components/Screen";

import type { LinkedSet } from "./Decks";
import { FlashcardSession } from "./FlashcardSession";
import { Shelf } from "./Shelf";
import { studyShelfQuery } from "./studyQueries";
import { useStudyRun } from "./useStudyRun";

/**
 * Study mode (#780): the deck shelf, or a flashcard session once STUDY
 * deals one (`useStudyRun`); a drill opens its practice round over it. The edge swipe is off while a session is
 * shown, so it is left only by BACK, to the shelf.
 */
export function Study({
  pack,
  linked,
  dueOpen,
}: {
  pack: LanguagePack;
  linked: LinkedSet | null;
  /** Opened from the Wordbook's PRACTISE N DUE (`/study?deck=due`): DUE's exercise list opens at once. */
  dueOpen: boolean;
}) {
  const t = useTranslations();
  const { data: shelf } = useQuery(studyShelfQuery(pack.meta.id));
  const { run, busy, failed, deal, act, close } = useStudyRun(pack, linked);

  return (
    <Screen>
      <Stack.Screen options={{ gestureEnabled: !run?.open }} />
      {run?.open ? (
        <FlashcardSession
          pack={pack}
          cards={run.cards}
          session={run.session}
          setName={
            run.deal.set === linked?.set
              ? linked.name.toUpperCase()
              : t(`study.sets.${run.deal.set}`)
          }
          direction={run.deal.direction}
          tomorrow={shelf?.due[run.deal.direction].tomorrow ?? 0}
          busy={busy}
          onAction={act}
          onMore={() => deal(run.deal.set, "flashcards", run.deal.direction)}
          onBack={close}
        />
      ) : (
        <Shelf
          pack={pack}
          linked={linked}
          dueOpen={dueOpen}
          busy={busy}
          failed={failed}
          onStudy={deal}
        />
      )}
    </Screen>
  );
}
