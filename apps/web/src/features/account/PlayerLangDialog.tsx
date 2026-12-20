"use client";

import {
  INTERFACE_LANG_CODES,
  type InterfaceLang,
  interfaceLangInfo,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { unstable_rethrow } from "next/navigation";
import { useTranslations } from "next-intl";
import { type RefObject, useActionState, useState } from "react";

import { changePlayerLang } from "@/features/account/server/playerLang";

import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { ToggleGroup } from "../../components/ui/ToggleGroup";

import a from "./account.module.css";

/**
 * I SPEAK's dialog (#1059), built like the username dialog: the player
 * languages, each in its own words, and SAVE. A saved language closes it,
 * the page in that language's course at once, or the language step when the
 * chosen course isn't for it (the server action redirects).
 */
export function PlayerLangDialog({
  lang,
  onClose,
  returnFocus,
}: {
  lang: InterfaceLang;
  onClose: () => void;
  /** The account chip: the menu item that opened the dialog is gone. */
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const t = useTranslations();

  const [picked, setPicked] = useState(lang);
  const [failed, save, saving] = useActionState(async () => {
    let saved: boolean;

    try {
      saved = await changePlayerLang(picked);
    } catch (error) {
      // The action's redirect to the language step is Next's control flow,
      // not a failure: close, then let it through (Next.js: redirecting).
      try {
        unstable_rethrow(error);
      } catch (redirect) {
        onClose();
        throw redirect;
      }

      saved = false;
    }

    if (saved) {
      onClose();
    }

    return !saved;
  }, false);

  return (
    <Dialog
      title={t("account.playerLang.title")}
      closeLabel={t("title.close")}
      onClose={onClose}
      className={a.usernameDialog}
      returnFocus={returnFocus}
    >
      <form className={a.usernameForm} action={save}>
        <ToggleGroup
          label={t("account.playerLang.label")}
          options={INTERFACE_LANG_CODES}
          value={picked}
          onValueChange={setPicked}
          renderOption={(code) => (
            <span lang={code} dir={interfaceLangInfo(code).dir}>
              {interfaceLangInfo(code).ownName}
            </span>
          )}
        />
        {failed && (
          <p className={a.error} role="alert">
            {t("account.playerLang.failed")}
          </p>
        )}
        <div className={a.dialogActions}>
          <Button
            variant="outlined"
            className={a.dialogCancel}
            disabled={saving}
            onClick={onClose}
          >
            {t("account.playerLang.cancel")}
          </Button>
          <Button
            type="submit"
            variant="primary"
            className={a.usernameSave}
            disabled={saving}
            aria-busy={saving || undefined}
          >
            {saving
              ? t("account.playerLang.saving")
              : t("account.playerLang.save")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
