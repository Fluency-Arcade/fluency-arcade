import {
  startSession,
  type StudyAction,
  type StudyCard,
  studyReducer,
  type StudySession,
} from "@fluency-arcade/core/features/study/flashcards";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import type { Direction } from "@fluency-arcade/core/game/types";
import { findItem } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { BackHandler } from "react-native";

import { useSaveGame } from "@/features/duel/useSaveGame";
import { useSettings } from "@/features/settings/SettingsProvider";

import type { LinkedSet } from "./Decks";
import { type AppExercise, drillRoute } from "./studyDrill";
import { type Deal, dealStudy, saveStudy } from "./studyQueries";

/** A session dealt: what it was dealt from, its cards, its state, and whether it is on screen (false once BACK left it for the shelf). */
export type StudyRun = {
  deal: Deal;
  cards: StudyCard[];
  session: StudySession;
  open: boolean;
};

/**
 * Study mode's sessions in one pack (#780): STUDY deals one from a study
 * set (`deal`; the linked deck's, a scene's or a game over's missed words,
 * with its `linked` scene or items). A drill (#883) plays its
 * practice round on the dealt words, pushed over the shelf so BACK returns
 * to it; Flashcards, or a drill with too few words, deals a flashcard
 * session, whose cards are flipped and rated
 * (`act`), and BACK leaves it for the shelf (`close`), Android's back
 * included. A session is sent once, as one duel, when it ends or is left
 * (`useSaveGame`); `busy` holds STUDY back until it is in, so a card just
 * rated isn't dealt again. `failed` when the last deal couldn't be read.
 */
export function useStudyRun(pack: LanguagePack, linked: LinkedSet | null) {
  const packId = pack.meta.id;
  const router = useRouter();
  const { studyDirection, difficulty } = useSettings();
  const [run, setRun] = useState<StudyRun | null>(null);
  const dealing = useMutation({
    mutationFn: (deal: Deal) => dealStudy(packId, deal),
  });

  /**
   * A deal that came back: a drill's practice round pushed over the shelf,
   * else the flashcard session. Nothing left to deal (all studied
   * meanwhile): the shelf stays.
   */
  const dealt = (cards: StudyCard[], deal: Deal, exercise: AppExercise) => {
    const drill = drillRoute(
      exercise,
      pack,
      cards.map((c) => c.itemId),
      deal.direction,
    );

    if (drill) {
      router.push(drill);

      return;
    }

    // Only cards with a face: an item the pack no longer has as a word or
    // phrase (a retired id, a pack update since the deal) is left out.
    const faced = cards.filter((c) => {
      const kind = findItem(pack, c.itemId)?.kind;

      return kind === "word" || kind === "phrase";
    });

    setRun(
      faced.length > 0
        ? {
            deal,
            cards: faced,
            session: startSession(
              faced.map((c) => c.itemId),
              Date.now(),
            ),
            open: true,
          }
        : null,
    );
  };

  const played = (run?.session.ratings.length ?? 0) > 0;
  const over = run != null && (run.session.queue.length === 0 || !run.open);
  const kept = useSaveGame(
    { startedAt: run?.session.startedAt ?? 0, played, over },
    (queryClient) =>
      run
        ? saveStudy(
            queryClient,
            { packId, direction: run.deal.direction },
            run.session,
            Date.now(),
          )
        : Promise.resolve(false),
  );
  const open = run?.open ?? false;
  const close = () => setRun((r) => r && { ...r, open: false });

  useEffect(() => {
    if (!open) {
      return;
    }

    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      setRun((r) => r && { ...r, open: false });

      return true;
    });

    return () => sub.remove();
  }, [open]);

  return {
    run,
    busy: dealing.isPending || (played && over && kept === undefined),
    failed: dealing.isError,
    deal: (
      set: StudySet,
      exercise: AppExercise = "flashcards",
      direction: Direction = studyDirection,
    ) => {
      const deal: Deal = {
        set,
        direction,
        difficulty,
        ...(linked?.set === set &&
          (linked.set === "scene"
            ? { sceneId: linked.id }
            : { missedIds: linked.itemIds })),
      };

      // The call's own callback: TanStack drops it once the shelf is left,
      // so a slow deal never pushes a drill over another screen.
      dealing.mutate(deal, {
        onSuccess: (cards) => dealt(cards, deal, exercise),
      });
    },
    act: (action: StudyAction) => {
      setRun((r) => r && { ...r, session: studyReducer(r.session, action) });
    },
    close,
  };
}
