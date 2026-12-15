"use client";

import { speaksLanguage } from "@fluency-arcade/core/features/sound/voices";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { HubCard, HubCardFace } from "../hub/HubCard";
import { useVoices } from "../sound/useVoices";

import n from "../../components/nav.module.css";

/** What the hub knows of story mode in the chosen pack (#594). */
export type StoryHub = {
  /** The pack's target language code, whose voice says the scenes. */
  lang: string;
  scenes: number;
  /** The scenes the account has cleared; null for a guest. */
  cleared: number | null;
};

/**
 * STORY while it waits: a still card with an empty line. The hub's fallback
 * shows it too, so the cards don't move when the hub arrives for a pack with
 * scenes.
 */
export function StoryHubCardWaiting({ icon }: { icon: ReactNode }) {
  const t = useTranslations();

  return (
    <div
      className={`${n.card} ${n.cardStory} ${n.cardIdle}`}
      aria-hidden="true"
    >
      <HubCardFace icon={icon} name={t("nav.story")} line={"\u00a0"} />
    </div>
  );
}

/**
 * STORY, first on the hub (board St57AHub): "2 of 5 scenes cleared", or
 * "First scene free" for a guest. Like Listening's card it opens only once
 * the browser's voices are known and one speaks the language, as the scenes
 * are spoken; with none it never shows. Until they are known it holds its
 * place, a still card with an empty line, so the cards after it don't move
 * along when it arrives.
 */
export function StoryHubCard({
  story,
  icon,
}: {
  story: StoryHub;
  icon: ReactNode;
}) {
  const t = useTranslations();
  const voices = useVoices();

  if (!voices) {
    return <StoryHubCardWaiting icon={icon} />;
  }

  if (!speaksLanguage(voices, story.lang)) {
    return null;
  }

  return (
    <HubCard
      href="/story"
      className={n.cardStory}
      name={t("nav.story")}
      line={
        story.cleared === null
          ? t("nav.storyLineGuest")
          : t("nav.storyLine", { n: story.cleared, total: story.scenes })
      }
      icon={icon}
    />
  );
}
