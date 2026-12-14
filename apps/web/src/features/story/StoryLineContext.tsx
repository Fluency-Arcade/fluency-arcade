import { youLines } from "@fluency-arcade/core/features/story/scenes";
import { langText } from "@fluency-arcade/core/game/types";
import type { LanguageInfo, Scene } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { LangSpan } from "../../components/LangSpan";

import l from "./lines.module.css";

/** The scene's line a round's prompt id names: `<scene>.<number in the scene, from 1>`. */
export function lineOfPrompt(promptId: string): number {
  return Number(promptId.slice(promptId.lastIndexOf(".") + 1)) - 1;
}

/**
 * Over a story round's prompt: the line said before it (the other
 * speaker's), and YOU with the line's number among the YOU lines.
 */
export function StoryLineContext({
  scene,
  promptId,
  target,
}: {
  scene: Scene;
  promptId: string;
  target: LanguageInfo;
}) {
  const t = useTranslations();
  const at = lineOfPrompt(promptId);
  const line = scene.lines[at];
  const before = scene.lines.at(at - 1);
  const yours = youLines(scene);

  return (
    <div className={l.context}>
      {at > 0 && before && (
        <p className={l.before}>
          <span className={l.label}>
            {t(`story.speakers.${before.speaker}`)} ·{" "}
          </span>
          <LangSpan t={langText(target, before.target)} /> · {before.base}
        </p>
      )}
      <span className={l.speakerRow}>
        <span className={`${l.chip} ${l.you}`}>{t("story.speakers.you")}</span>
        <span className={l.label}>
          {t("story.lineOf", {
            n: yours.indexOf(line) + 1,
            total: yours.length,
          })}
        </span>
      </span>
    </div>
  );
}
