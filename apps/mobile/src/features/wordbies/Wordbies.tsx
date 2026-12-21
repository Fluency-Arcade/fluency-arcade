import {
  answerLang,
  type Difficulty,
  type Direction,
} from "@fluency-arcade/core/game/types";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "use-intl";

import { Screen } from "@/components/Screen";
import { WordbiesChips } from "@/features/arcade/GameChips";
import { ReadyLayer } from "@/features/arcade/ReadyLayer";
import { usePlayedTopic } from "@/features/arcade/useChips";
import { saveWordbies } from "@/features/duel/accountSaves";
import { DuelFrame } from "@/features/duel/DuelFrame";
import { missedQuery } from "@/features/duel/duelReads";
import { HurtFlash } from "@/features/duel/HurtFlash";
import { useGameBack } from "@/features/duel/useGameBack";
import { useSaveGame } from "@/features/duel/useSaveGame";

import { useWordbies } from "./useWordbies";
import { WordbiesGameOver } from "./WordbiesGameOver";
import { WordbiesHud } from "./WordbiesHud";
import { WordbiesInput } from "./WordbiesInput";
import { WordbiesOverlay } from "./WordbiesOverlay";
import { WordbiesScene } from "./WordbiesScene";

/**
 * A Wordbies run in the duel frame (round 53, `Wd53AApp`; round 74's
 * frame): the HUD row with BACK and sound at its ends and the wave bar, the
 * graveyard and the answer input on the board, or game over in their place.
 * The run keeps the account's best score and word history, and its missed
 * items this way come in early (read again once a run is saved). `best` is
 * the account's best in this pack, read before the run mounts; null when
 * that read failed.
 */
export function Wordbies({
  pack,
  difficulty,
  direction,
  best,
  onBack,
}: {
  pack: LanguagePack;
  difficulty: Difficulty;
  direction: Direction;
  best: number | null;
  onBack: () => void;
}) {
  const t = useTranslations();
  const packId = pack.meta.id;
  const { data: missed } = useQuery(missedQuery(packId, [direction]));
  const { state, start, ready, answer, room } = useWordbies(
    pack,
    difficulty,
    direction,
    usePlayedTopic("wordbies", pack, "words"),
    best,
    missed,
  );
  const { phase, hurtKey } = state;
  const lang = answerLang(
    direction === "toTarget" ? pack.meta.target : pack.meta.base,
  );

  const { leave } = useSaveGame(
    {
      startedAt: state.startedAt,
      played: state.rounds.length > 0,
      over: phase === "gameOver",
    },
    (queryClient, endedAt) =>
      saveWordbies(queryClient, packId, direction, state, endedAt),
  );
  const back = useGameBack(phase, true, onBack, () => {
    leave();
    ready();
  });

  return (
    <Screen game>
      <DuelFrame
        jolt={hurtKey}
        onBack={back}
        backLabel={phase === "idle" ? t("wordbies.backAria") : undefined}
      >
        <WordbiesHud state={state} />
        {phase === "gameOver" ? (
          <WordbiesGameOver state={state} pack={pack} onStart={start} />
        ) : (
          <>
            <WordbiesScene
              state={state}
              overlay={<WordbiesOverlay state={state} />}
              onRoom={room}
            />
            <WordbiesInput
              phase={phase}
              answerLang={lang}
              wrongKey={state.wrongKey}
              answered={state.score + state.wrongKey}
              onAnswer={answer}
            />
            {phase === "idle" && (
              <ReadyLayer
                onStart={start}
                settings={<WordbiesChips pack={pack} />}
              />
            )}
          </>
        )}
      </DuelFrame>
      {hurtKey > 0 && <HurtFlash key={hurtKey} />}
    </Screen>
  );
}
