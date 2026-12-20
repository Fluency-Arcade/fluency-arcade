"use client";

import type { AskedScript } from "@fluency-arcade/core/features/level-check/levelCheck";
import type { PackShell, ScriptLetter } from "@fluency-arcade/core/packs/types";

import { packVars } from "../../components/packVars";
import { PortalRoot } from "../../components/ui/PortalRoot";
import { ChartStrip } from "./ChartStrip";
import { DoneStep } from "./DoneStep";
import { DrillStep } from "./DrillStep";
import { MeetStep } from "./MeetStep";
import { ScriptBar } from "./ScriptBar";
import { useScriptLesson } from "./useScriptLesson";

import n from "../../components/nav.module.css";
import styles from "../duel/game.module.css";
import l from "../level-check/level.module.css";
import s from "./script.module.css";

/**
 * The script lesson (#995, round 71 option D): the chart strip over each
 * group's MEET and drill, then the end. `leave` is where BACK, SKIP and
 * PLAY go: where the level check that opened it would have gone.
 */
export function ScriptLesson({
  pack,
  script,
  letters,
  leave,
}: {
  pack: PackShell;
  script: AskedScript;
  letters: ScriptLetter[];
  leave: "/" | "/arcade";
}) {
  const lesson = useScriptLesson(letters, pack.meta.target.code);
  const { state, groups } = lesson;
  const language = pack.meta.target;

  return (
    <PortalRoot
      className={`${styles.page} ${n.menuScale}`}
      style={packVars(pack)}
    >
      <div className={`${n.screen} ${l.frame}`}>
        <ScriptBar
          script={script}
          group={state.step === "done" ? groups.length - 1 : state.group}
          of={groups.length}
          leave={leave}
        />
        <main className={`${l.main} ${s.main}`}>
          {state.step !== "done" && (
            <ChartStrip letters={letters} state={state} language={language} />
          )}
          {state.step === "meet" && (
            <MeetStep
              key={state.group}
              letters={groups.at(state.group) ?? []}
              language={language}
              canSay={lesson.canSay}
              onSay={lesson.say}
              onPractise={lesson.practise}
            />
          )}
          {state.step === "drill" && (
            <DrillStep
              state={state}
              language={language}
              canSay={lesson.canSay}
              onSay={lesson.say}
              onAnswer={lesson.answer}
            />
          )}
          {state.step === "done" && (
            <DoneStep
              script={script}
              letters={letters}
              language={language}
              leave={leave}
              onAgain={lesson.again}
            />
          )}
        </main>
      </div>
    </PortalRoot>
  );
}
