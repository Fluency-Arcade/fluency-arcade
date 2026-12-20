import { langText } from "@fluency-arcade/core/game/types";
import type { GrammarItem, PackShell } from "@fluency-arcade/core/packs/types";

import { GrammarForm } from "@/components/GrammarForm";
import { LangSpan } from "@/components/LangSpan";

import b from "./breakdown.module.css";

/** A grammar row's name: its form and its meaning in capitals (`은/는 TOPIC PARTICLE`), each in its own language and the words font; in words "Topic particle 은/는". */
export function grammarName(point: GrammarItem | undefined, pack: PackShell) {
  const { target, base } = pack.meta;

  return point
    ? {
        name: (
          <>
            <GrammarForm
              t={langText(target, point.target)}
              className={b.words}
            />{" "}
            <LangSpan
              t={langText(base, point.base.toUpperCase())}
              className={b.words}
            />
          </>
        ),
        spoken: `${point.base.charAt(0).toUpperCase()}${point.base.slice(1)} ${point.target}`,
        form: point.target,
      }
    : { name: null, spoken: "", form: "" };
}
