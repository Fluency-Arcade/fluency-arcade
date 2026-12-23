import {
  type BoardRow,
  boardTopic,
  openingSet,
  stepBoard,
  studyBoard,
  typeOpeningSet,
} from "@fluency-arcade/core/features/study/studyBoard";
import type {
  StudyDeck,
  StudyExercise,
} from "@fluency-arcade/core/features/study/studyExercises";
import {
  directionOpen,
  type StudyDirection,
} from "@fluency-arcade/core/features/study/studyOptions";
import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import type { StudyShelf } from "@fluency-arcade/core/features/study/studyShelf";
import { offeredTopics } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useState } from "react";

import { useSettings } from "@/features/settings/SettingsProvider";

import { useAskedChoices } from "./useAskedChoices";

/**
 * The deck a link opened study mode on, as on the web: SCENE, a story mode
 * scene's words (its STUDY step), or a game over's missed words (STUDY
 * MISSED, #966), LAST GAME's in place of the shelf's. Its name (the
 * scene's, or where the words were missed) and what it deals as each
 * exercise.
 */
export type LinkedSet = { name: string; deck: StudyDeck } & (
  { set: "scene"; id: string } | { set: "missed"; itemIds: readonly string[] }
);

/**
 * The options board's choices (#1094, as the web's #1090): DECK opens on
 * the deck a link asks for (`opening`), else DUE when anything is due
 * either way, else NEW WORDS, moved to the first deck that plays a TYPE a
 * link asks for (`type`, #1211), and only DECK's own arrows change it after;
 * SIZE opens at `STUDY.size` (all of a game over's missed words); DIRECTION
 * and TYPE are remembered on the device, TOPIC per pack (#1245, and a
 * link's `topic` opens on it), LEVEL is the shared difficulty.
 * Each row steps past the values it can't take now (`studyBoard`). `row`
 * is the ▶ cursor's, the row last touched. `shelf` is null when it
 * couldn't be read: the counts are unknown and START still deals.
 */
export function useStudyBoard(
  pack: LanguagePack,
  shelf: StudyShelf | null,
  linked: LinkedSet | null,
  opening: StudySet | null,
) {
  const settings = useSettings();

  const pickType = (e: StudyExercise) => {
    settings.setStudyType(e);

    if (!directionOpen("both", e)) {
      settings.setStudyBoth("one");
    }
  };

  const packId = pack.meta.id;
  const topics = offeredTopics(pack, "words");
  const pickTopic = (topic: Topic | "all") => {
    settings.setStudyTopic(packId, topic);
    setChosenSize(null);
  };
  const asked = useAskedChoices(topics, {
    type: pickType,
    topic: pickTopic,
  });
  // A link's topic shows from the first render, before it is saved.
  const storedTopic = asked.topic ?? settings.studyTopic[packId] ?? "all";
  // Fixed as the screen opens, from the shelf, the topic and a link's TYPE,
  // so no other row's step changes it.
  const [{ openedOn, openedTopic }] = useState(() => {
    const topic = boardTopic(topics, storedTopic);
    const opened = openingSet(opening, shelf, topic);

    return {
      openedTopic: storedTopic,
      openedOn: asked.type
        ? typeOpeningSet(opened, asked.type, {
            shelf,
            link: linked,
            direction: settings.studyDirection,
            difficulty: settings.difficulty,
            topic,
          })
        : opened,
    };
  });
  const [set, setSet] = useState(openedOn);
  // Until the player steps DIRECTION, a DUE opening takes the way with
  // cards due when the remembered one has none.
  const [wayPicked, setWayPicked] = useState(false);
  const [chosenSize, setChosenSize] = useState<number | null>(null);
  const [row, setRow] = useState<BoardRow>("deck");
  const board = studyBoard({
    shelf,
    link: linked,
    set,
    openedOn,
    wayPicked,
    remembered: settings.studyDirection,
    both: settings.studyBoth === "both",
    storedType: settings.studyType,
    chosenSize,
    difficulty: settings.difficulty,
    topics,
    storedTopic,
    openedTopic,
  });

  const pickDirection = (d: StudyDirection) => {
    setWayPicked(true);

    if (d === "both") {
      // The way shown (perhaps the one cards are due in) is the last single
      // way, where a drill later puts DIRECTION back.
      settings.setStudyDirection(board.single);
      settings.setStudyType("flashcards");
      settings.setStudyBoth("both");
    } else {
      settings.setStudyDirection(d);
      settings.setStudyBoth("one");
    }
  };

  return {
    ...board,
    row,
    step: (r: BoardRow, delta: 1 | -1) => {
      const picked = stepBoard(board, r, delta);

      setRow(r);

      switch (picked?.row) {
        case "deck":
          setSet(picked.set);
          setChosenSize(null);
          break;
        case "topic":
          pickTopic(picked.topic);
          break;
        case "level":
          settings.setDifficulty(picked.difficulty);
          break;
        case "direction":
          pickDirection(picked.direction);
          break;
        case "size":
          setChosenSize(picked.size);
          break;
        case "type":
          pickType(picked.type);
          break;
      }
    },
    setSize: (n: number) => {
      setRow("size");
      setChosenSize(n);
    },
  };
}

export type Board = ReturnType<typeof useStudyBoard>;
