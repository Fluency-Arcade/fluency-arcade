"use client";

import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import type { Direction } from "@fluency-arcade/core/game/types";
import { type ReactNode, useState, useTransition } from "react";

import { useMenuScreen } from "../../components/MenuScreen";
import { newDuelId } from "../duel/history";
import { useSoloSettings } from "../single-player/soloSettings";
import { FlashcardSession } from "./FlashcardSession";
import type { StudyShelf } from "./server/data/studyShelf";
import { Shelf } from "./Shelf";
import { dealOrOffline, type StudyRun, type StudyScene } from "./studyDealing";
import { studyDirection } from "./studyDirection";

import s from "./study.module.css";

/**
 * Study mode's screen: the deck shelf under `bar`, or a flashcard session
 * once STUDY deals one. The difficulty is the Single player area's; the
 * direction is study mode's own. A session's `id` keys it, so STUDY MORE
 * starts the next one fresh.
 */
export function Study({
  shelf,
  scene,
  bar,
}: {
  shelf: StudyShelf | null;
  /** The scene whose words SCENE's deck deals (`/study?scene=`); null for none. */
  scene: StudyScene | null;
  bar: ReactNode;
}) {
  const { pack } = useMenuScreen();
  const direction = studyDirection.useValue();
  const { difficulty } = useSoloSettings();
  const [run, setRun] = useState<(StudyRun & { id: string }) | null>(null);
  const [failed, setFailed] = useState(false);
  const [dealing, startDeal] = useTransition();

  const deal = (set: StudySet, way: Direction) => {
    startDeal(async () => {
      const dealt = await dealOrOffline(
        pack.meta.id,
        set,
        way,
        difficulty,
        set === "scene" ? scene : null,
      );

      setFailed(!dealt);
      // Nothing left to deal (all studied meanwhile): back to the shelf.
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
        onMore={() => deal(run.set, run.direction)}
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
          scene={scene}
          direction={direction}
          dealing={dealing}
          failed={failed}
          onStudy={(set) => deal(set, direction)}
        />
      </main>
    </>
  );
}
