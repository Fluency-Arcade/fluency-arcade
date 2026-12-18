"use client";
import {
  drillPractice,
  type StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import type { StudyShelf } from "@fluency-arcade/core/features/study/studyShelf";
import type { Direction } from "@fluency-arcade/core/game/types";
import { useRouter } from "next/navigation";
import { type ReactNode, useState, useTransition } from "react";

import { useMenuScreen } from "../../components/MenuScreen";
import { useSoloSettings } from "../arcade/soloSettings";
import { newDuelId } from "../duel/history";
import { FlashcardSession } from "./FlashcardSession";
import { practiceHref, startPractice } from "./practiceLink";
import { Shelf } from "./Shelf";
import { dealOrOffline, type LinkedSet, type StudyRun } from "./studyDealing";
import { studyDirection } from "./studyDirection";

import s from "./study.module.css";

/**
 * Study mode's screen: the deck shelf under `bar`, or a flashcard session
 * once STUDY deals one; a deck's drill opens its practice duel on the game
 * page instead, on the same words (#786). The difficulty is the shared one; the
 * direction is study mode's own. A session's `id` keys it, so STUDY MORE
 * starts the next one fresh.
 */
export function Study({
  shelf,
  linked,
  dueOpen,
  bar,
}: {
  shelf: StudyShelf | null;
  /** The deck a link opened study mode on (`/study?scene=`, `/study?missed=`); null for none. */
  linked: LinkedSet | null;
  /** Opened from the Wordbook's PRACTISE N DUE (`/study?deck=due`): DUE's exercise list opens at once. */
  dueOpen: boolean;
  bar: ReactNode;
}) {
  const router = useRouter();
  const { pack } = useMenuScreen();
  const direction = studyDirection.useValue();
  const { difficulty } = useSoloSettings();
  const [run, setRun] = useState<(StudyRun & { id: string }) | null>(null);
  const [failed, setFailed] = useState(false);
  const [dealing, startDeal] = useTransition();

  const deal = (set: StudySet, way: Direction, exercise: StudyExercise) => {
    const ownLinked = linked?.set === set ? linked : null;

    startDeal(async () => {
      const dealt = await dealOrOffline(
        pack.meta.id,
        set,
        way,
        difficulty,
        ownLinked,
        exercise,
      );
      const drill =
        dealt &&
        drillPractice(
          exercise,
          dealt.pack,
          dealt.cards.map((c) => c.itemId),
          way,
        );

      setFailed(!dealt);

      // A drill: its practice duel on the game page, on the words dealt.
      if (drill) {
        startPractice(drill.kind, drill.itemIds, ownLinked?.href ?? "/study");
        router.push(practiceHref(drill.kind));

        return;
      }

      // Flashcards, or a drill with too few words it can ask. Nothing left
      // to deal (all studied meanwhile): back to the shelf.
      setRun(
        dealt && dealt.cards.length > 0 ? { ...dealt, id: newDuelId() } : null,
      );
    });
  };

  if (run) {
    return (
      <FlashcardSession
        key={run.id}
        id={run.id}
        run={run}
        tomorrow={shelf?.due[run.direction].tomorrow ?? 0}
        dealing={dealing}
        onMore={() => deal(run.set, run.direction, "flashcards")}
        onBack={() => setRun(null)}
      />
    );
  }

  return (
    <>
      {bar}
      <main className={s.body}>
        <Shelf
          shelf={shelf}
          linked={linked}
          direction={direction}
          dealing={dealing}
          failed={failed}
          dueOpen={dueOpen}
          onStudy={(set, exercise) => deal(set, direction, exercise)}
        />
      </main>
    </>
  );
}
