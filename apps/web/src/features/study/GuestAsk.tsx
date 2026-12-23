"use client";

import { useTranslations } from "next-intl";

import b from "./board.module.css";

/**
 * A guest's sign-in ask, STUDY YOUR WORDS and its line (#1255): under the
 * locked rows when the board knows its deck (a scene's or a game over's),
 * else in YOUR SESSION where the size and first card would be, and on a
 * phone, where YOUR SESSION is one line, under the rows either way. Its
 * one SIGN IN is YOUR SESSION's START.
 */
export function GuestAsk({
  at,
}: {
  /** Under the rows, there only on a phone (no deck known), or in YOUR SESSION. */
  at: "board" | "boardPhone" | "session";
}) {
  const t = useTranslations();
  // An h3 in YOUR SESSION, under its own h2.
  const Heading = at === "session" ? "h3" : "h2";

  return (
    <div className={ASK_CLASS[at]}>
      <Heading className={b.guestTitle}>{t("study.guestTitle")}</Heading>
      <span className={b.guestBody}>{t("study.guestBody")}</span>
    </div>
  );
}

const ASK_CLASS = {
  board: b.guest,
  boardPhone: `${b.guest} ${b.guestPhone}`,
  session: b.sessionAsk,
};
