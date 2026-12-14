"use client";

import { useTranslations } from "next-intl";

import { Button } from "../../components/ui/Button";
import { DeckIcon, PlayIcon } from "./DeckIcons";
import type { StudyScene } from "./studyDealing";

import s from "./study.module.css";

/**
 * SCENE: a story mode scene's words (its STUDY step), all of them in one
 * session, in the shelf's place for scenes. The lit deck: the player came
 * here to study it.
 */
export function SceneDeck({
  scene,
  dealing,
  onStudy,
}: {
  scene: StudyScene;
  dealing: boolean;
  onStudy: () => void;
}) {
  const t = useTranslations();

  return (
    <section className={`${s.deck} ${s.deckOn}`} aria-labelledby="deck-scene">
      <h2 id="deck-scene" className={s.deckName}>
        <DeckIcon set="scene" lit />
        {t("study.sets.scene")}
      </h2>
      <span className={s.count}>
        <span className={s.countNumber}>{scene.words}</span>
        <span className={s.words}>
          {t("study.sceneWords", { n: scene.words })}
        </span>
      </span>
      <span className={s.small}>{scene.name.toUpperCase()}</span>
      <Button
        variant="primary"
        className={s.deckButton}
        disabled={dealing}
        onClick={onStudy}
      >
        <PlayIcon />
        {t("study.studyCount", { n: scene.words })}
      </Button>
    </section>
  );
}
