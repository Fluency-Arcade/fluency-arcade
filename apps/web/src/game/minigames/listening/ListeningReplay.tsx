"use client";

import type { LangText } from "@fluency-arcade/core/game/types";
import { useTranslations } from "next-intl";
import { useEffect, useEffectEvent } from "react";

import { wordBreakStyle } from "@/components/LangSpan";
import { Button } from "@/components/ui/Button";

import { ListenIcon } from "../../../components/icons/ListenIcon";

import styles from "./listening.module.css";

/** Space says it again and S says it slower; neither presses the focused meaning. */
export function useReplayKeys(
  live: boolean,
  say: () => void,
  saySlower: () => void,
) {
  const sayFromEffect = useEffectEvent(say);
  const slowerFromEffect = useEffectEvent(saySlower);

  useEffect(() => {
    if (!live) {
      return;
    }

    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      const slower = e.key === "s" || e.key === "S";

      if (e.key !== " " && !slower) {
        return;
      }

      e.preventDefault();

      if (!e.repeat) {
        if (slower) {
          slowerFromEffect();
        } else {
          sayFromEffect();
        }
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [live]);
}

/**
 * REPLAY, which says it again, over SLOWER, which says it again slower. With
 * no voice for the language, the column only shows the prompt, written where
 * the speaker was, so the round can still be played.
 */
export function ListeningReplay({
  prompt,
  speaking,
  voiceless,
  live,
  say,
  saySlower,
}: {
  prompt: LangText;
  speaking: boolean;
  voiceless: boolean;
  live: boolean;
  say: () => void;
  saySlower: () => void;
}) {
  const t = useTranslations();
  const canSay = live && !voiceless;

  if (voiceless) {
    return (
      <Button silent className={styles.replay} aria-disabled>
        <span
          className={styles.writtenPrompt}
          lang={prompt.lang}
          dir={prompt.dir}
          style={wordBreakStyle(prompt)}
        >
          {prompt.text}
        </span>
      </Button>
    );
  }

  return (
    <>
      <Button
        silent
        className={`${styles.replay} ${speaking ? styles.saying : ""}`}
        aria-label={t("listening.replayAria")}
        aria-disabled={!canSay}
        onClick={canSay ? say : undefined}
      >
        <ListenIcon saying={speaking} className={styles.speaker} />
        <span>{t("listening.replay")}</span>
      </Button>
      <Button
        silent
        className={styles.slower}
        aria-label={t("listening.slowerAria")}
        aria-disabled={!canSay}
        onClick={canSay ? saySlower : undefined}
      >
        {t("listening.slower")}
      </Button>
    </>
  );
}
