"use client";

import { hasListeningSentences } from "@fluency-arcade/core/game/minigames/listening/listeningRounds";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { getMinigame } from "@/game/minigames";
import {
  listeningTextSetting,
  useListeningText,
} from "@/game/minigames/listening/useListeningText";
import { raceTextSetting } from "@/game/minigames/typing-race/raceTextSetting";
import { useChosenGrammar } from "@/game/minigames/typing-race/useChosenGrammar";

import { MinigameHowTo, WordbiesHowTo } from "./GameHowTo";
import { GrammarChip } from "./GrammarChip";
import { ReadyChips } from "./ReadyChips";
import {
  type GameSetting,
  greyed,
  textSetting,
  useAnswerBySetting,
  useAnswerInSetting,
  useDifficultyChip,
  useDirectionSetting,
  useTopicSetting,
  useWordsFromSetting,
} from "./useChips";

/** What every game's chips read: the pack with its words, and whether an account plays (WORDS FROM and FIND MY LEVEL are an account's). */
interface ChipsProps {
  pack: LanguagePack;
  signedIn: boolean;
}

/** The settings a game's pop-up shows: WORDS FROM is left out (null) for a guest, Dance-off's text for a pack without its sentences, and TOPIC for a pack with no topics. */
const shown = (settings: readonly (GameSetting | null)[]): GameSetting[] =>
  settings.filter((setting) => setting != null);

/**
 * Avalanche run's row: difficulty, then SETTINGS with WORDS or SENTENCES,
 * WORDS FROM and TOPIC. With a Learn page's grammar point (#1031) its chip
 * ends the row, and WORDS or SENTENCES and TOPIC are greyed at what
 * plays, SENTENCES and ALL, their stored choices kept.
 */
export function RaceChips({ pack, signedIn }: ChipsProps) {
  const t = useTranslations();
  const difficulty = useDifficultyChip("typing-race");
  const grammar = useChosenGrammar(pack);
  const stored = raceTextSetting.useValue();
  const played = grammar.point ? "sentences" : stored;
  const text = textSetting(t, t("race.textLabel"), stored, raceTextSetting.set);
  const wordsFrom = useWordsFromSetting("typing-race", pack, signedIn);
  const topic = useTopicSetting("typing-race", pack, played);
  const settings = grammar.point
    ? [greyed(text, "sentences"), wordsFrom, topic && greyed(topic, "all")]
    : [text, wordsFrom, topic];

  return (
    <ReadyChips
      game="typing-race"
      difficulty={difficulty.chip}
      settings={shown(settings)}
      howTo={
        <MinigameHowTo
          minigame={getMinigame("typing-race")}
          pack={pack}
          difficulty={difficulty.value}
          signedIn={signedIn}
        />
      }
      chosen={
        grammar.point && (
          <GrammarChip
            pack={pack}
            point={grammar.point}
            onClear={grammar.clear}
          />
        )
      }
    />
  );
}

/**
 * Dance-off's row (`Rd65AUDesk`): difficulty, then SETTINGS with WORDS or
 * SENTENCES where the pack has its sentences, ANSWER BY, ANSWER IN (#839),
 * WORDS FROM and TOPIC.
 */
export function DanceChips({ pack, signedIn }: ChipsProps) {
  const t = useTranslations();
  const difficulty = useDifficultyChip("listening");
  const played = useListeningText("listening", pack);
  const text = textSetting(
    t,
    t("listening.textLabel"),
    listeningTextSetting.useValue(),
    listeningTextSetting.set,
  );
  const answerBy = useAnswerBySetting("listening", played);
  const answerIn = useAnswerInSetting(pack, played);
  const wordsFrom = useWordsFromSetting("listening", pack, signedIn);
  const topic = useTopicSetting("listening", pack, played);

  return (
    <ReadyChips
      game="listening"
      difficulty={difficulty.chip}
      settings={shown([
        hasListeningSentences(pack) ? text : null,
        answerBy,
        answerIn,
        wordsFrom,
        topic,
      ])}
      howTo={
        <MinigameHowTo
          minigame={getMinigame("listening")}
          pack={pack}
          difficulty={difficulty.value}
          signedIn={signedIn}
        />
      }
    />
  );
}

/** Ticket office's row (`Rd65ATicketPhone`): difficulty (#867), SETTINGS with ANSWER BY (#839), then ? for HOW TO PLAY. */
export function TicketChips({ pack, signedIn }: ChipsProps) {
  const difficulty = useDifficultyChip("numbers");
  const answerBy = useAnswerBySetting("numbers", "words");

  return (
    <ReadyChips
      game="numbers"
      difficulty={difficulty.chip}
      settings={[answerBy]}
      howTo={
        <MinigameHowTo
          minigame={getMinigame("numbers")}
          pack={pack}
          difficulty={difficulty.value}
          signedIn={signedIn}
        />
      }
    />
  );
}

/** Wordbies' row: difficulty, then SETTINGS with direction, ANSWER BY (#839), WORDS FROM, which it draws a word mix by too, and TOPIC. */
export function WordbiesChips({ pack, signedIn }: ChipsProps) {
  const difficulty = useDifficultyChip("wordbies");
  const direction = useDirectionSetting(pack);
  const answerBy = useAnswerBySetting("wordbies", "words");
  const wordsFrom = useWordsFromSetting("wordbies", pack, signedIn);
  const topic = useTopicSetting("wordbies", pack, "words");

  return (
    <ReadyChips
      game="wordbies"
      difficulty={difficulty.chip}
      settings={shown([direction, answerBy, wordsFrom, topic])}
      howTo={<WordbiesHowTo pack={pack} signedIn={signedIn} />}
    />
  );
}
