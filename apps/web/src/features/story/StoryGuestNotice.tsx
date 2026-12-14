"use client";

import { useTranslations } from "next-intl";

import { useMenuScreen } from "../../components/MenuScreen";
import { Button } from "../../components/ui/Button";
import { LockIcon } from "./StoryGlyphs";

import s from "./story.module.css";

/** A guest's notice over the scene list (board St57BScenes): only the first scene is theirs, and SIGN IN. */
export function StoryGuestNotice({ scenes }: { scenes: number }) {
  const t = useTranslations();
  const { openSignIn } = useMenuScreen();

  return (
    <section className={s.notice}>
      <LockIcon />
      <p className={s.noticeText}>{t("story.guestNotice", { n: scenes })}</p>
      <Button variant="primary" className={s.noticeButton} onClick={openSignIn}>
        {t("story.signIn")}
      </Button>
    </section>
  );
}
