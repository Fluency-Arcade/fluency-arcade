"use client";

import type { SceneWord } from "@fluency-arcade/core/features/story/scenes";
import { langText } from "@fluency-arcade/core/game/types";
import { withoutClarifier } from "@fluency-arcade/core/lib/matching";
import type { LanguageInfo } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { SpeakerIcon } from "../../components/icons/SpeakerIcon";
import { LangSpan } from "../../components/LangSpan";
import { Button } from "../../components/ui/Button";
import { markStep } from "./storySettings";
import { sayLine, useSceneVoices } from "./useSceneVoices";

import s from "./story.module.css";

/**
 * WORDS' cards, each saying its word in STAFF's voice on its speaker
 * button. Opening them ticks the scene's WORDS step for the session.
 */
export function SceneWordCards({
  sceneId,
  target,
  words,
}: {
  sceneId: string;
  target: LanguageInfo;
  words: SceneWord[];
}) {
  const t = useTranslations();
  const voices = useSceneVoices(target);

  useEffect(() => {
    markStep(sceneId, "words");
  }, [sceneId]);

  return (
    <ul className={s.wordCards}>
      {words.map((word) => (
        <li key={word.id} className={s.wordCard}>
          <LangSpan
            t={langText(target, word.target)}
            className={s.wordTarget}
          />
          <span className={s.wordBase}>{word.base}</span>
          {word.note && <span className={s.wordNote}>{word.note}</span>}
          {voices && (
            <Button
              variant="icon"
              className={s.wordSay}
              aria-label={t("story.say", { word: word.target })}
              onClick={() =>
                sayLine(
                  withoutClarifier(word.target),
                  target.code,
                  voices.staff,
                  () => {},
                )
              }
            >
              <SpeakerIcon on className={s.wordSayIcon} />
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
