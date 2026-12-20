import { missesOf } from "@fluency-arcade/core/game/duel";
import { hasListeningSentences } from "@fluency-arcade/core/game/minigames/listening/listeningRounds";
import { duelDirection } from "@fluency-arcade/core/game/minigames/shared/ids";
import type { Difficulty, Direction } from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "use-intl";

import { Screen } from "@/components/Screen";
import { ListeningChips } from "@/features/arcade/GameChips";
import { usePlayedTopic } from "@/features/arcade/useChips";
import { LevelNudge } from "@/features/level-check/LevelNudge";
import { useSettings } from "@/features/settings/SettingsProvider";
import { minigameName } from "@/game/minigames/minigameName";
import {
  MINIGAME_RULES,
  type MobileRoundMinigameId,
  phonePromptKinds,
} from "@/game/minigames/mobileMinigames";
import { useSoloDuel } from "@/game/useSoloDuel";

import { bestQuery } from "./accountSaves";
import { DuelBoard } from "./DuelBoard";
import { DuelFrame } from "./DuelFrame";
import { dueQuery, missedQuery } from "./duelReads";
import { GameOverPanel } from "./GameOverPanel";
import { Hud } from "./Hud";
import { HurtFlash } from "./HurtFlash";
import { useSaveDuel } from "./useSaveGame";

/**
 * One duel: the ready screen, the rounds and game over, in the duel frame.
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
  const t = useTranslations();
  const packId = pack.meta.id;
  // A practice duel has no best, and deals only its items, already counted as missed.
  const enabled = !practice;
  const { data: best = null } = useQuery({
    ...bestQuery(packId, minigameId),
    enabled,
  });
  const { text, arcade, topic } = useListeningPlay(minigameId, pack, practice);
  const kinds = phonePromptKinds(minigameId, direction, text);
  const { data: due } = useQuery({ ...dueQuery(packId, kinds), enabled });
  const { data: missed } = useQuery({ ...missedQuery(packId, kinds), enabled });
  const { state, fuseLit, start, submit, spoken } = useSoloDuel(
    pack,
    MINIGAME_RULES[minigameId],
    { direction, difficulty, text, topic },
    best,
    { practice, account: { due, missed } },
  );

  useSaveDuel(
    { packId, minigameId, direction: duelDirection(minigameId, direction) },
    state,
  );

  return (
    <Screen>
      <DuelFrame
        name={minigameName(t, minigameId)}
        onBack={onBack}
        jolt={state.hurtKey}
      >
        <Hud state={state} />
        {state.phase === "gameOver" ? (
          <GameOverPanel
            state={state}
            pack={pack}
            onStart={start}
            nudge={
              // Only Listening is an arcade game here; a practice duel has no difficulty of its own.
              arcade && (
                <LevelNudge
                  game="listening"
                  rounds={state.rounds.length}
                  right={state.rounds.length - missesOf(state.rounds).length}
                />
              )
            }
          />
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
