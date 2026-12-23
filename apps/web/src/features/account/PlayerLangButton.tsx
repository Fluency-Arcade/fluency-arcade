"use client";

import {
  type InterfaceLang,
  interfaceLangInfo,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { SpeakingIcon } from "../../components/icons/SpeakingIcon";
import { PlayerLangDialog } from "./PlayerLangDialog";

import n from "../../components/nav.module.css";

/**
 * Set by a SAVE of another language: the step is drawn again in it, this
 * button with it (`InterfaceText`), and the new one takes the focus the
 * dialog would have handed back to the old.
 */
let focusAfterSave = false;

/**
 * I SPEAK on the language step (#1219): the player language in its own
 * words, opening its dialog. Signed in only: a guest goes by the browser's
 * language. The dialog hands focus back to it on closing.
 */
export function PlayerLangButton({ lang }: { lang: InterfaceLang }) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const { ownName, dir } = interfaceLangInfo(lang);

  useEffect(() => {
    if (focusAfterSave) {
      focusAfterSave = false;
      button.current?.focus();
    }
  }, []);

  return (
    <>
      <button
        ref={button}
        type="button"
        className={`${n.back} ${n.playerLang}`}
        aria-label={t("account.playerLang.buttonAria", { language: ownName })}
        onClick={() => setOpen(true)}
      >
        <SpeakingIcon className={n.playerLangIcon} />
        <span lang={lang} dir={dir} className={n.playerLangName}>
          {ownName}
        </span>
      </button>
      {open && (
        <PlayerLangDialog
          lang={lang}
          onSaved={(saved) => {
            focusAfterSave = saved !== lang;
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
