import {
  askedScript,
  type Band,
  firstStep,
  levelCheck,
  type LevelCheckAction,
  type LevelCheckState,
  SCRIPT_ANSWERS,
  type ScriptAnswer,
  WHERE_ANSWERS,
} from "@fluency-arcade/core/features/level-check/levelCheck";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import { loadPack } from "@fluency-arcade/core/packs/index";
import { useSuspenseQuery } from "@tanstack/react-query";
import { use, useReducer } from "react";
import { ScrollView, StyleSheet } from "react-native";

import { Screen } from "@/components/Screen";
import { useSettings } from "@/features/settings/SettingsProvider";

import { BandStep } from "./BandStep";
import { LevelBar, type LevelPlace } from "./LevelBar";
import { madeUpQuery } from "./levelQueries";
import { QuickStep } from "./QuickStep";
import { ResultStep } from "./ResultStep";
import { ScriptStep } from "./ScriptStep";
import { WhereStep } from "./WhereStep";

/**
 * The level check (#792, board Lv59BPhone; the web's #769 and #790): CAN
 * YOU READ …? on a pack not written in latin letters, WHERE ARE YOU?, the
 * word bands, the quick check and the result, which sets every
 * game's difficulty on this device and starts the game over nudges. SKIP
 * or the end remember the device has had it; `onDone` then leaves (the
 * first screen shows the hub by itself). Suspends until the pack's words
 * and made-up words have loaded.
 */
export function LevelCheck({
  packId,
  place,
  onDone,
}: {
  packId: string;
  place: LevelPlace;
  /** After BACK or the end of a retake; the first screen needs none. */
  onDone?: () => void;
}) {
  const { finishLevelCheck } = useSettings();
  // One promise per pack (`loadPack` shares it), so `use` waits once.
  const pack = use(loadPack(packId));
  const { data: madeUp } = useSuspenseQuery(madeUpQuery(packId));
  const deck = { pack, madeUp };
  const [state, dispatch] = useReducer(
    (s: LevelCheckState, a: LevelCheckAction) => levelCheck(deck, s, a),
    pack,
    firstStep,
  );
  const script = askedScript(pack);

  /** Sets the difficulty found (none on SKIP) and leaves the check. */
  const finish = (difficulty: Difficulty | null) => {
    finishLevelCheck(difficulty);
    onDone?.();
  };

  const begin = (band: Band | null) => {
    if (band === null) {
      finish("easy");

      return;
    }

    dispatch({ type: "begin", band, seed: String(Math.random()) });
  };

  /** YES goes on to WHERE ARE YOU?; NOT YET is BRAND NEW: Easy and done. */
  const readScript = (answer: ScriptAnswer) => {
    const where = SCRIPT_ANSWERS[answer];

    if (where === null) {
      dispatch({ type: "readsScript" });
    } else {
      begin(WHERE_ANSWERS[where]);
    }
  };

  return (
    <Screen>
      <LevelBar
        step={state.step}
        scriptAsked={script !== null}
        place={place}
        // BACK on a retake leaves as it is; SKIP also marks the check had.
        onBack={() => (place === "retake" ? onDone?.() : finish(null))}
      />
      <ScrollView
        key={state.step === "band" ? state.band : state.step}
        contentContainerStyle={styles.main}
      >
        {state.step === "script" && script !== null && (
          <ScriptStep pack={pack} script={script} onContinue={readScript} />
        )}
        {state.step === "where" && <WhereStep pack={pack} onContinue={begin} />}
        {state.step === "band" && (
          <BandStep
            pack={pack}
            state={state}
            onToggle={(id) => dispatch({ type: "toggle", id })}
            onNext={() => dispatch({ type: "next" })}
          />
        )}
        {state.step === "quick" && (
          <QuickStep
            pack={pack}
            state={state}
            onAnswer={(option) => dispatch({ type: "answer", option })}
          />
        )}
        {state.step === "result" && (
          <ResultStep state={state} onStart={finish} />
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  main: { gap: 14, paddingTop: 22, paddingBottom: 16 },
});
