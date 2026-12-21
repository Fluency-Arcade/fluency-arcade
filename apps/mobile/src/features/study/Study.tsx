import type { StudyDirection } from "@fluency-arcade/core/features/study/studyOptions";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import type { StudyShelf } from "@fluency-arcade/core/features/study/studyShelf";
import type { LanguagePack, PackShell } from "@fluency-arcade/core/packs/types";
import { useQuery } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useWindowDimensions } from "react-native";
import { useTranslations } from "use-intl";

import { Screen } from "@/components/Screen";

import { BoardScreen } from "./BoardScreen";
import { FlashcardSession } from "./FlashcardSession";
import { OptionsBoard } from "./OptionsBoard";
import { SessionPanel } from "./SessionPanel";
import { studyShelfQuery } from "./studyQueries";
import { StudySkeleton } from "./StudySkeleton";
import { type LinkedSet, useStudyBoard } from "./useStudyBoard";
import { useStudyRun } from "./useStudyRun";

/** From this width the screen is a tablet's: the labels beside the rows, YOUR SESSION a panel. */
const TABLET_WIDTH = 600;

/**
 * Study mode (#780, #1094): the options board and YOUR SESSION, or a
 * flashcard session once START deals one (`useStudyRun`); a drill opens
 * its practice round over it. While the shelf is read the board's skeleton
 * stands in its place. The edge swipe is off while a session is shown, so
 * it is left only by BACK, to the board.
 */
export function Study({
  pack,
  linked,
  opening,
}: {
  pack: LanguagePack;
  linked: LinkedSet | null;
  /** The deck a link asks DECK to open on; null for DUE when anything is due, else NEW WORDS. */
  opening: StudySet | null;
}) {
  const { data, isPending, isError } = useQuery(studyShelfQuery(pack.meta.id));
  const layout = useLayout();

  return (
    <Screen>
      {isPending ? (
        <StudySkeleton {...layout} />
      ) : (
        <StudyBoard
          pack={pack}
          shelf={data ?? null}
          shelfFailed={isError}
          linked={linked}
          opening={opening}
          {...layout}
        />
      )}
    </Screen>
  );
}

/** The screen's layout: a tablet's (labels beside the rows, YOUR SESSION a panel) and, in landscape, the panel beside the board. */
function useLayout() {
  const { width, height } = useWindowDimensions();
  const wide = width >= TABLET_WIDTH;

  return { wide, beside: wide && width > height };
}

/** The board and a session once the shelf is read (null when it couldn't be): the board's choices outlast a session. */
function StudyBoard({
  pack,
  shelf,
  shelfFailed,
  linked,
  opening,
  wide,
  beside,
}: {
  pack: LanguagePack;
  shelf: StudyShelf | null;
  shelfFailed: boolean;
  linked: LinkedSet | null;
  opening: StudySet | null;
  wide: boolean;
  beside: boolean;
}) {
  const t = useTranslations();
  const board = useStudyBoard(shelf, linked, opening);
  const { run, busy, failed, deal, act, close } = useStudyRun(pack, linked);
  const { choice } = board;
  const direction = directionName(t, pack.meta, choice.direction);

  const swipe = <Stack.Screen options={{ gestureEnabled: !run?.open }} />;

  if (run?.open) {
    return (
      <>
        {swipe}
        <FlashcardSession
          pack={pack}
          cards={run.cards}
          session={run.session}
          setName={
            run.deal.set === linked?.set
              ? linked.name.toUpperCase()
              : t(`study.sets.${run.deal.set}`)
          }
          tomorrow={dueTomorrow(shelf, run.deal.direction)}
          busy={busy}
          onAction={act}
          onMore={() =>
            deal({
              set: run.deal.set,
              direction: run.deal.direction,
              type: "flashcards",
              size: run.deal.size,
            })
          }
          onBack={close}
        />
      </>
    );
  }

  const panel = (
    <SessionPanel
      pack={pack}
      choice={choice}
      deck={board.deck}
      direction={direction}
      answerMs={shelf?.answerMs ?? null}
      busy={busy}
      panel={wide}
      // START is disabled while the deck is empty.
      onStart={() => deal(choice)}
    />
  );

  return (
    <BoardScreen beside={beside} panel={wide && panel} pinned={!wide && panel}>
      {swipe}
      <OptionsBoard
        board={board}
        linked={linked}
        played={shelf?.lastGame != null}
        direction={direction}
        failed={failed || shelfFailed}
        wide={wide}
      />
    </BoardScreen>
  );
}

/** The cards due tomorrow in a session's direction (both of them under BOTH), for its session end. */
function dueTomorrow(shelf: StudyShelf | null, direction: StudyDirection) {
  if (!shelf) {
    return 0;
  }

  const { toTarget, toBase } = shelf.due;

  return direction === "both"
    ? toTarget.tomorrow + toBase.tomorrow
    : shelf.due[direction].tomorrow;
}

/** DIRECTION's value as shown: BOTH, or a single way's language codes (KO → EN). */
function directionName(
  t: ReturnType<typeof useTranslations<never>>,
  meta: PackShell["meta"],
  direction: StudyDirection,
) {
  if (direction === "both") {
    return t("study.board.both");
  }

  const [from, to] =
    direction === "toBase"
      ? [meta.target, meta.base]
      : [meta.base, meta.target];

  return t("study.board.way", {
    from: from.code.toUpperCase(),
    to: to.code.toUpperCase(),
  });
}
