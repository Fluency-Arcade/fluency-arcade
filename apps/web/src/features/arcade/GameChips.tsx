"use client";

import { hasListeningSentences } from "@fluency-arcade/core/game/minigames/listening/listeningRounds";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { getMinigame } from "@/game/minigames";
import {
  listeningTextSetting,
  useListeningText,
} from "@/game/minigames/listening/useListeningText";
import { useChosenGrammar } from "@/game/minigames/typing-race/useChosenGrammar";

import { MinigameHowTo, WordbiesHowTo } from "./GameHowTo";
import { GrammarChip } from "./GrammarChip";
import { ReadyChips } from "./ReadyChips";
import {
  type GameSetting,
  textSetting,
  useAnswerBySetting,
  useAnswerInSetting,
  useDifficultyChip,
  useDirectionSetting,
} from "./useChips";

/** What every game's chips read: the pack with its words, and whether an account plays (FIND MY LEVEL is an account's). */
interface ChipsProps {
  pack: LanguagePack;
  signedIn: boolean;
}

/** The settings a game's pop-up shows: Dance-off's text is left out (null) for a pack without its sentences. */
const shown = (settings: readonly (GameSetting | null)[]): GameSetting[] =>
  settings.filter((setting) => setting != null);

/**
 * Avalanche run's row: difficulty and no SETTINGS; it plays sentences only
 * (#1218), from the arcade's words (#1247). With a Learn page's grammar
 * point (#1031) its chip ends the row.
 */
export function RaceChips({ pack, signedIn }: ChipsProps) {
  const difficulty = useDifficultyChip("typing-race");
  const grammar = useChosenGrammar(pack);

  return (
    <ReadyChips
      game="typing-race"
      difficulty={difficulty.chip}
      settings={[]}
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
 * SENTENCES where the pack has its sentences, ANSWER BY and ANSWER IN (#839).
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

  return (
    <ReadyChips
      game="listening"
      difficulty={difficulty.chip}
      settings={shown([
        hasListeningSentences(pack) ? text : null,
        answerBy,
        answerIn,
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

/** Ticket office's row: difficulty (#867), which sets how it is answered (#1248), then ? for HOW TO PLAY; no SETTINGS. */
export function TicketChips({ pack, signedIn }: ChipsProps) {
  const difficulty = useDifficultyChip("numbers");

  return (
    <ReadyChips
      game="numbers"
      difficulty={difficulty.chip}
      settings={[]}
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

/** Wordbies' row: difficulty, then SETTINGS with direction and ANSWER BY (#839). */
export function WordbiesChips({ pack, signedIn }: ChipsProps) {
  const difficulty = useDifficultyChip("wordbies");
  const direction = useDirectionSetting(pack);
  const answerBy = useAnswerBySetting("wordbies", "words");

  return (
    <ReadyChips
      game="wordbies"
      difficulty={difficulty.chip}
      settings={[direction, answerBy]}
      howTo={<WordbiesHowTo pack={pack} signedIn={signedIn} />}
    />
  );
}
