import type { StudyChoice } from "@fluency-arcade/core/features/study/studyBoard";
import { drillPractice } from "@fluency-arcade/core/features/study/studyExercises";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { useMenuScreen } from "../../components/MenuScreen";
import { useSoloSettings } from "../arcade/soloSettings";
import { newDuelId } from "../duel/history";
import { practiceHref, startPractice } from "./practiceLink";
import { dealOrOffline, type LinkedSet, type StudyRun } from "./studyDealing";

/**
 * START (#1090): deals the choice, then opens a flashcard session (`run`),
 * or a drill's practice duel on the game page, on the same words (#786).
 * A session's `id` keys it, so STUDY MORE deals the same choice again
 * fresh. `failed` when the last deal didn't load.
 */
export function useStudyDeal(linked: LinkedSet | null) {
  const router = useRouter();
  const { pack } = useMenuScreen();
  const { difficulty } = useSoloSettings();
  const [run, setRun] = useState<(StudyRun & { id: string }) | null>(null);
  const [failed, setFailed] = useState(false);
  const [dealing, startDeal] = useTransition();

  const deal = ({ set, topic, direction, type, size }: StudyChoice) => {
    const ownLinked = linked?.set === set ? linked : null;

    startDeal(async () => {
      const dealt = await dealOrOffline(
        pack.meta.id,
        set,
        topic,
        direction,
        difficulty,
        ownLinked,
        type,
        size,
      );
      const drill =
        dealt &&
        direction !== "both" &&
        drillPractice(
          type,
          dealt.pack,
          dealt.cards.map((c) => c.itemId),
          direction,
        );

      setFailed(!dealt);

      // A drill: its practice duel on the game page, on the words dealt.
      if (drill) {
        startPractice(
          drill.kind,
          drill.itemIds,
          ownLinked?.href ?? "/study/session",
        );
        router.push(practiceHref(drill.kind));

        return;
      }

      // Flashcards, or a drill with too few words it can ask. Nothing left
      // to deal (all studied meanwhile): back to the board.
      setRun(
        dealt && dealt.cards.length > 0 ? { ...dealt, id: newDuelId() } : null,
      );
    });
  };

  return { run, failed, dealing, deal, close: () => setRun(null) };
}
