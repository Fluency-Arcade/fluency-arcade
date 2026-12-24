"use client";

import type { LanguagePack } from "@fluency-arcade/core/packs/types";

import { getMinigame } from "@/game/minigames";
import { useChosenGrammar } from "@/game/minigames/typing-race/useChosenGrammar";

import { MinigameHowTo, SoupHowTo, WordbiesHowTo } from "./GameHowTo";
import { GrammarChip } from "./GrammarChip";
import { ReadyChips } from "./ReadyChips";
import {
  useAnswerBySetting,
  useDifficultyChip,
  useDirectionSetting,
} from "./useChips";

/** What every game's chips read: the pack with its words, and whether an account plays (FIND MY LEVEL is an account's). */
interface ChipsProps {
  pack: LanguagePack;
  signedIn: boolean;
}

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

/** Dance-off's row: difficulty, which sets how it is played (#1250), then ? for HOW TO PLAY; no SETTINGS. */
export function DanceChips({ pack, signedIn }: ChipsProps) {
  const difficulty = useDifficultyChip("listening");

  return (
    <ReadyChips
      game="listening"
      difficulty={difficulty.chip}
      settings={[]}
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
  const answerBy = useAnswerBySetting("wordbies");

  return (
    <ReadyChips
      game="wordbies"
      difficulty={difficulty.chip}
      settings={[direction, answerBy]}
      howTo={<WordbiesHowTo pack={pack} signedIn={signedIn} />}
    />
  );
}

/** Letter soup's row (#1290): difficulty, which sets its pot and what its clues show, then ? for HOW TO PLAY; no SETTINGS. */
export function SoupChips({ pack, signedIn }: ChipsProps) {
  const difficulty = useDifficultyChip("letter-soup");

  return (
    <ReadyChips
      game="letter-soup"
      difficulty={difficulty.chip}
      settings={[]}
      howTo={
        <SoupHowTo
          pack={pack}
          difficulty={difficulty.value}
          signedIn={signedIn}
        />
      }
    />
  );
}
