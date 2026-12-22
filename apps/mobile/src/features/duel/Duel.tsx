import { danceOffSounds } from "@fluency-arcade/core/features/sound/arcadeDuelSounds";
import {
  type DuelState,
  missesOf,
  padScore,
} from "@fluency-arcade/core/game/duel";
import {
  beatsPerMinute,
  bestCombo,
} from "@fluency-arcade/core/game/minigames/listening/danceOff";
import { hasListeningSentences } from "@fluency-arcade/core/game/minigames/listening/listeningRounds";
import {
  duelDirection,
  promptKindsOf,
} from "@fluency-arcade/core/game/minigames/shared/ids";
import type { Difficulty, Direction } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "use-intl";

import { Screen } from "@/components/Screen";
import { ListeningChips } from "@/features/arcade/GameChips";
import { usePlayedTopic } from "@/features/arcade/useChips";
import { LevelNudge } from "@/features/level-check/LevelNudge";
import { useSettings } from "@/features/settings/SettingsProvider";
import { DanceScene } from "@/game/minigames/listening/DanceScene";
import {
  MINIGAME_RULES,
  type MobileRoundMinigameId,
} from "@/game/minigames/mobileMinigames";
import { useSoloDuel } from "@/game/useSoloDuel";

import { bestQuery } from "./accountSaves";
import { DuelBoard } from "./DuelBoard";
import { DuelFrame } from "./DuelFrame";
import { dueQuery, missedQuery } from "./duelReads";
import { GameOverPanel } from "./GameOverPanel";
import { Hud } from "./Hud";
import { HurtFlash } from "./HurtFlash";
import { useGameBack } from "./useGameBack";
import { useSaveDuel } from "./useSaveGame";

/**
 * One duel: the ready screen, the rounds and game over, in the duel frame.
 * Listening plays as Dance-off (#1118): an arcade game's HUD, its sounds,
 * and game over's floor over the panel with its result.
 * It counts in the account's word history and best scores. A practice duel (`practice`, FOCUS TODAY's items)
 * still counts in word history, but has no best score: PRACTICE takes its
 * place.
 */
export function Duel({
  pack,
  minigameId,
  difficulty,
  direction,
  onBack,
  practice = null,
}: {
  pack: LanguagePack;
  minigameId: MobileRoundMinigameId;
  difficulty: Difficulty;
  /** Word Strike's; the other minigames ask their own way round. */
  direction: Direction;
  onBack: () => void;
  /** The items a practice duel asks; null for a duel of the whole pool. */
  practice?: readonly string[] | null;
}) {
  const packId = pack.meta.id;
  // A practice duel has no best, and deals only its items, already counted as missed.
  const enabled = !practice;
  const { data: best = null } = useQuery({
    ...bestQuery(packId, minigameId),
    enabled,
  });
  const { text, arcade, topic } = useListeningPlay(minigameId, pack, practice);
  const dance = minigameId === "listening";
  const kinds = promptKindsOf(minigameId, direction, text);
  const { data: due } = useQuery({ ...dueQuery(packId, kinds), enabled });
  const { data: missed } = useQuery({ ...missedQuery(packId, kinds), enabled });
  const { state, fuseLit, start, ready, submit, spoken } = useSoloDuel(
    pack,
    MINIGAME_RULES[minigameId],
    { direction, difficulty, text, topic },
    best,
    {
      practice,
      account: { due, missed },
      sounds: dance ? danceOffSounds : undefined,
    },
  );

  const { leave } = useSaveDuel(
    { packId, minigameId, direction: duelDirection(minigameId, direction) },
    state,
  );
  // Dance-off on the ARCADE list steps back to its settings; a practice duel has none.
  const { back, label } = useGameBack(state.phase, arcade, onBack, () => {
    leave();
    ready();
  });

  return (
    <Screen game>
      <DuelFrame
        onBack={back}
        backLabel={label}
        jolt={state.hurtKey}
        scroll={
          dance ? (state.phase === "gameOver" ? "fixed" : "grow") : undefined
        }
      >
        <Hud state={state} arcade={dance} />
        {state.phase === "gameOver" ? (
          <DuelOver state={state} pack={pack} arcade={arcade} onStart={start} />
        ) : (
          <DuelBoard
            state={state}
            pack={pack}
            minigameId={minigameId}
            fuseLit={fuseLit}
            onStart={start}
            onSubmit={submit}
            onSpoken={spoken}
            ready={arcade && <ListeningChips pack={pack} />}
          />
        )}
      </DuelFrame>
      {state.hurtKey > 0 && <HurtFlash key={state.hurtKey} />}
    </Screen>
  );
}

/**
 * Game over: Dance-off's floor over the panel, with its score, stage, best
 * combo and beat in the score's place, and the level check's nudge for an
 * `arcade` game, not a practice duel.
 */
function DuelOver({
  state,
  pack,
  arcade,
  onStart,
}: {
  state: DuelState;
  pack: LanguagePack;
  arcade: boolean;
  onStart: () => void;
}) {
  const t = useTranslations();
  const dance = state.minigame === "listening";

  return (
    <>
      {dance && <DanceScene state={state} />}
      <GameOverPanel
        state={state}
        pack={pack}
        onStart={onStart}
        result={
          dance
            ? t("danceOff.result", {
                score: padScore(state.score),
                stage: state.stage,
              })
            : undefined
        }
        resultLine={
          dance
            ? t("danceOff.resultBeat", {
                combo: bestCombo(state.rounds),
                bpm: beatsPerMinute(state.fuseMs),
              })
            : undefined
        }
        nudge={
          // Only Dance-off is an arcade game here; a practice duel has no difficulty of its own.
          arcade && (
            <LevelNudge
              game="listening"
              rounds={state.rounds.length}
              right={state.rounds.length - missesOf(state.rounds).length}
            />
          )
        }
      />
    </>
  );
}

/**
 * What a duel plays: Listening its chosen text where the pack has sentences
 * for it, otherwise words. Listening as an arcade game, not a practice duel
 * (`arcade`), has its chips on the ready screen and plays its TOPIC.
 */
function useListeningPlay(
  minigameId: MobileRoundMinigameId,
  pack: LanguagePack,
  practice: readonly string[] | null,
) {
  const { listeningText } = useSettings();
  const offered = minigameId === "listening" && hasListeningSentences(pack);
  const text = offered ? listeningText : "words";
  const arcade = minigameId === "listening" && practice == null;
  const topic = usePlayedTopic("listening", pack, text);

  return { text, arcade, topic: arcade ? topic : undefined };
}
