"use client";

import type { Direction } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";

import { useKnownStudyDirection } from "../study/studyDirection";
import { HubCard } from "./HubCard";

/**
 * STUDY, to study mode (board St58Hub): "Flashcards · 14 due", the DUE count
 * in the direction this browser studies in, or just "Flashcards" for a
 * guest (`due` null), with nothing due, or before the direction is read.
 */
export function StudyHubCard({
  due,
  ...card
}: Omit<ComponentProps<typeof HubCard>, "href" | "line"> & {
  due: Record<Direction, number> | null;
}) {
  const t = useTranslations();
  const direction = useKnownStudyDirection();
  const n = direction && due ? due[direction] : 0;

  return (
    <HubCard
      href="/study"
      line={n > 0 ? t("nav.studyLineDue", { n }) : t("nav.studyLine")}
      {...card}
    />
  );
}
