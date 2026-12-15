"use client";

import { hasListeningSentences } from "@fluency-arcade/core/game/minigames/listening/listeningRounds";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { getMinigame } from "@/game/minigames";
import { listeningTextSetting } from "@/game/minigames/listening/useListeningText";
import { raceTextSetting } from "@/game/minigames/typing-race/raceTextSetting";

import { MinigameHowTo, WordbiesHowTo } from "./GameHowTo";
import { ReadyChips } from "./ReadyChips";
import {
  type Chip,
  textChip,
  useDifficultyChip,
  useDirectionChip,
  useWordsFromChip,
} from "./useChips";

/** What every game's chips read: the pack with its words, and whether an account plays (WORDS FROM and FIND MY LEVEL are an account's). */
interface ChipsProps {
  pack: LanguagePack;
  signedIn: boolean;
}

/** The chips a game shows: WORDS FROM is left out (null) for a guest, and Dance-off's text for a pack without its sentences. */
const shown = (chips: readonly (Chip | null)[]): Chip[] =>
  chips.filter((chip) => chip != null);

/** Avalanche run's chips (`Ar64EAvalancheDesk`): difficulty, WORDS or SENTENCES, WORDS FROM. */
export function RaceChips({ pack, signedIn }: ChipsProps) {
  const t = useTranslations();
  const difficulty = useDifficultyChip("typing-race");
  const text = textChip(
    t,
    t("race.textLabel"),
    raceTextSetting.useValue(),
    raceTextSetting.set,
  );
  const wordsFrom = useWordsFromChip("typing-race", pack, signedIn);

  return (
    <ReadyChips
      chips={shown([difficulty.chip, text, wordsFrom])}
      howTo={
        <MinigameHowTo
          minigame={getMinigame("typing-race")}
          pack={pack}
          difficulty={difficulty.value}
          signedIn={signedIn}
        />
      }
    />
  );
}

/** Dance-off's chips (`Ar64EDanceDesk`): difficulty, WORDS or SENTENCES where the pack has its sentences, WORDS FROM. */
export function DanceChips({ pack, signedIn }: ChipsProps) {
  const t = useTranslations();
  const difficulty = useDifficultyChip("listening");
  const text = textChip(
    t,
    t("listening.textLabel"),
    listeningTextSetting.useValue(),
    listeningTextSetting.set,
  );
  const wordsFrom = useWordsFromChip("listening", pack, signedIn);

  return (
    <ReadyChips
      chips={shown([
        difficulty.chip,
        hasListeningSentences(pack) ? text : null,
        wordsFrom,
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

/** Ticket office has nothing to set: only ? for HOW TO PLAY. */
export function TicketChips({ pack, signedIn }: ChipsProps) {
  return (
    <ReadyChips
      chips={[]}
      howTo={
        <MinigameHowTo
          minigame={getMinigame("numbers")}
          pack={pack}
          difficulty="normal"
          signedIn={signedIn}
        />
      }
    />
  );
}

/** Wordbies' chips (`Ar64EWordbiesDesk`): difficulty, direction, and WORDS FROM, which it draws a word mix by too. */
export function WordbiesChips({ pack, signedIn }: ChipsProps) {
  const difficulty = useDifficultyChip("wordbies");
  const direction = useDirectionChip(pack);
  const wordsFrom = useWordsFromChip("wordbies", pack, signedIn);

  return (
    <ReadyChips
      chips={shown([difficulty.chip, direction, wordsFrom])}
      howTo={<WordbiesHowTo packId={pack.meta.id} signedIn={signedIn} />}
    />
  );
}
