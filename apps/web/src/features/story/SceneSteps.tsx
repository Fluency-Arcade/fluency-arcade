"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { ChevronIcon } from "../study/DeckIcons";
import { CheckIcon } from "./StoryGlyphs";
import { useStepSeen } from "./storySettings";

import s from "./story.module.css";

/** One step's link: its number and name, a tick once opened (or STUDY's arrow out), and its line. */
function StepLink({
  href,
  n,
  name,
  line,
  mark,
}: {
  href: string;
  n: number;
  name: string;
  line: string;
  mark: "done" | "out" | null;
}) {
  const t = useTranslations();

  return (
    <Link href={href} className={s.step}>
      <span className={s.stepTop}>
        <span className={s.stepNumber}>{n}</span>
        <span className={s.stepName}>{name}</span>
        {mark === "done" && (
          <span className={s.stepDone} role="img" aria-label={t("story.done")}>
            <CheckIcon />
          </span>
        )}
        {mark === "out" && (
          <span role="img" aria-label={t("story.opensStudy")}>
            <ChevronIcon />
          </span>
        )}
      </span>
      <span className={s.stepLine}>{line}</span>
    </Link>
  );
}

/**
 * Steps 1 to 3 of a scene (board St57BStart): LISTEN and WORDS, each with a
 * tick once opened this browser session, and STUDY, which opens study mode
 * on the scene's words. Nothing about them is kept.
 */
export function SceneSteps({
  sceneId,
  words,
}: {
  sceneId: string;
  words: number;
}) {
  const t = useTranslations();
  const listened = useStepSeen(sceneId, "listen");
  const read = useStepSeen(sceneId, "words");

  return (
    <nav className={s.steps} aria-label={t("story.stepsLabel")}>
      <StepLink
        href={`/story/${sceneId}/listen`}
        n={1}
        name={t("story.steps.listen")}
        line={t("story.steps.listenLine")}
        mark={listened ? "done" : null}
      />
      <StepLink
        href={`/story/${sceneId}/words`}
        n={2}
        name={t("story.steps.words")}
        line={t("story.steps.wordsLine", { n: words })}
        mark={read ? "done" : null}
      />
      <StepLink
        href={`/study/session?scene=${sceneId}`}
        n={3}
        name={t("story.steps.study")}
        line={t("story.steps.studyLine", { n: words })}
        mark="out"
      />
    </nav>
  );
}
