"use client";

import type {
  LanguageInfo,
  ScriptLetter,
} from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";
import { type CSSProperties, useRef, useState } from "react";

import { SpeakerIcon } from "../../components/icons/SpeakerIcon";
import { Button } from "../../components/ui/Button";
import { useFocusIfLost } from "./useFocusIfLost";

import s from "./script.module.css";

/**
 * MEET n LETTERS: the group's letters as tiles on one row, each with its
 * sound under it, the first picked. Tapping a tile picks it and says it
 * (pressed buttons, not a toggle group: tapping the picked tile again says
 * it again). With no voice the tiles stay silent, with no speaker mark.
 */
export function MeetStep({
  letters,
  language,
  canSay,
  onSay,
  onPractise,
}: {
  letters: readonly ScriptLetter[];
  language: LanguageInfo;
  canSay: boolean;
  onSay: (letter: ScriptLetter) => void;
  onPractise: () => void;
}) {
  const t = useTranslations();

  const practise = useRef<HTMLButtonElement>(null);
  const [picked, setPicked] = useState(letters.at(0)?.letter);

  useFocusIfLost(practise);

  return (
    <>
      <h2 className={s.heading}>{t("script.meet", { n: letters.length })}</h2>
      <div
        role="group"
        aria-label={t("script.meetLabel")}
        className={s.tiles}
        style={{ "--count": letters.length } as CSSProperties}
      >
        {letters.map((letter) => (
          <Button
            key={letter.letter}
            className={s.tile}
            aria-pressed={letter.letter === picked}
            aria-label={t("script.letter", {
              letter: letter.letter,
              sound: letter.sound,
            })}
            onClick={() => {
              setPicked(letter.letter);
              onSay(letter);
            }}
          >
            {canSay && <SpeakerIcon on className={s.speaker} />}
            <span
              className={s.tileLetter}
              lang={language.code}
              dir={language.dir}
            >
              {letter.letter}
            </span>
            <span className={s.tileSound}>{letter.sound}</span>
          </Button>
        ))}
      </div>
      <Button
        ref={practise}
        variant="primary"
        className={s.practise}
        onClick={onPractise}
      >
        {t("script.practise")}
      </Button>
    </>
  );
}
