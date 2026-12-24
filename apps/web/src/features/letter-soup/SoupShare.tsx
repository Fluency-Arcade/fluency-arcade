"use client";

import { GAME_NAME, LETTER_SOUP_ID } from "@fluency-arcade/core/config/game";
import { LETTER_SOUP } from "@fluency-arcade/core/config/letterSoup";
import {
  shareDay,
  shareText,
  wordsFound,
} from "@fluency-arcade/core/features/letter-soup/soupDaily";
import type { SoupState } from "@fluency-arcade/core/features/letter-soup/soupRun";
import { GAME_SLUGS } from "@fluency-arcade/core/game/gamePaths";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Button } from "../../components/ui/Button";
import { learnPath } from "../learn/learnPage.ts";

import s from "./letterSoup.module.css";

/** Whether the share sheet was closed without sharing: nothing went wrong, and nothing is copied. */
const closedSheet = (e: unknown) =>
  e instanceof DOMException && e.name === "AbortError";

/**
 * SHARE under a TODAY'S BOWL's score (#1290): the run's result as text, in
 * the phone's share sheet where the browser has one, else copied, when the
 * button reads COPIED for 2 s. Both labels keep their room, so the button
 * never changes width.
 */
export function SoupShare({
  state,
  pack,
  day,
  streak,
}: {
  state: Pick<SoupState, "bowls" | "bowl" | "difficulty">;
  pack: PackShell;
  /** The UTC day the run was TODAY'S BOWL for. */
  day: string;
  streak: number;
}) {
  const t = useTranslations();
  const lang = useLocale();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const id = window.setTimeout(() => {
      setCopied(false);
    }, LETTER_SOUP.copiedMs);

    return () => window.clearTimeout(id);
  }, [copied]);

  const share = async () => {
    const text = shareText(
      {
        title: t("letterSoup.shareTitle", { site: GAME_NAME.toUpperCase() }),
        about: t("letterSoup.shareAbout", {
          language: pack.meta.target.name.toUpperCase(),
          date: shareDay(day, lang),
          difficulty: t(`difficulty.names.${state.difficulty}`),
        }),
        summary: t("letterSoup.shareSummary", {
          bowls: state.bowl - 1,
          words: wordsFound(state.bowls),
          day: streak,
        }),
        url: new URL(
          `${learnPath(pack.meta)}/${GAME_SLUGS[LETTER_SOUP_ID]}`,
          window.location.origin,
        ).href,
      },
      state.bowls,
    );

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ text });

        return;
      } catch (e) {
        if (closedSheet(e)) {
          return;
        }
        // The sheet refused the text: copy it instead.
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // No clipboard either (an insecure page, a refused permission): nothing to show.
    }
  };

  return (
    <Button variant="outlined" className={s.share} onClick={() => void share()}>
      <span className={s.shareStack} aria-live="polite">
        <span className={copied ? s.shareOff : undefined}>
          {t("letterSoup.share")}
        </span>
        <span className={copied ? undefined : s.shareOff}>
          {t("letterSoup.copied")}
        </span>
      </span>
    </Button>
  );
}
