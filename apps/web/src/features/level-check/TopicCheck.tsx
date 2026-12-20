"use client";

import type { LevelDeck } from "@fluency-arcade/core/features/level-check/levelCheck";
import {
  FIRST_TOPIC_STATE,
  topicCheck,
  type TopicCheckAction,
  type TopicCheckState,
  type TopicDeck,
} from "@fluency-arcade/core/features/level-check/topicCheck";
import { offeredTopics } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";
import { useReducer } from "react";

import { BandStep } from "./BandStep";
import { QuickStep } from "./QuickStep";
import { TopicResultStep } from "./TopicResultStep";
import { TopicsStep } from "./TopicsStep";

/**
 * TOPICS YOU KNOW? and what follows it (#996): a topic band of each topic
 * picked, at the `difficulty` the result set, the topic quick check, and its
 * result. `onLeave` leaves the check, keeping the words saved (none on SKIP).
 */
export function TopicCheck({
  deck,
  difficulty,
  busy,
  onLeave,
}: {
  deck: LevelDeck;
  difficulty: Difficulty;
  busy: boolean;
  onLeave: (saved: readonly string[]) => void;
}) {
  const t = useTranslations();

  const topicDeck: TopicDeck = { ...deck, difficulty };
  const [state, dispatch] = useReducer(
    (s: TopicCheckState, a: TopicCheckAction) => topicCheck(topicDeck, s, a),
    FIRST_TOPIC_STATE,
  );
  const { pack } = deck;

  switch (state.step) {
    case "pick":
      return (
        <TopicsStep
          offered={offeredTopics(pack, "words")}
          picked={state.picked}
          busy={busy}
          onPick={(topic) => dispatch({ type: "pick", topic })}
          onCheck={() =>
            dispatch({ type: "check", seed: String(Math.random()) })
          }
          onSkip={() => onLeave([])}
        />
      );

    case "band": {
      const name = t(`topics.names.${state.topic}`);

      return (
        <BandStep
          key={state.topic}
          pack={pack}
          name={name}
          wordsLabel={t("levelCheck.topicWords", { topic: name })}
          tiles={state.tiles}
          tapped={state.tapped}
          onToggle={(id) => dispatch({ type: "toggle", id })}
          onNext={() => dispatch({ type: "next" })}
        />
      );
    }

    case "quick":
      return (
        <QuickStep
          pack={pack}
          state={state}
          onAnswer={(option) => dispatch({ type: "answer", option })}
        />
      );
    case "result":
      return (
        <TopicResultStep
          state={state}
          busy={busy}
          onStart={() => onLeave(state.saved)}
        />
      );
  }
}
