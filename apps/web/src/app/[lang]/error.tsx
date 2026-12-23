"use client";

import { en } from "@fluency-arcade/core/i18n/en";
import { DEFAULT_INTERFACE_LANG } from "@fluency-arcade/core/i18n/interfaceLangs";
import * as Sentry from "@sentry/nextjs";
import { NextIntlClientProvider, useTranslations } from "next-intl";
import { useEffect } from "react";

import { ErrorMessage } from "@/components/ErrorMessage";
import { INTL_TIME_ZONE } from "@/i18n/interfaceLang";

import styles from "@/features/duel/game.module.css";

/**
 * Any page or action that fails, such as CONTINUE or PLAY while offline: laid
 * out like the 404, with Stik dizzy above the message and BACK TO MENU. It
 * sits outside the chosen pack's hole, so it shows no pack's words, and is
 * in the default language in every course, as `global-error.tsx` is.
 */
export default function ErrorPage({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
    // The player sees the message; the cause goes to Sentry. A server error (it has a digest) was already reported by the server, with its real stack.
    if (!error.digest) {
      Sentry.captureException(error);
    }
  }, [error]);

  return (
    <NextIntlClientProvider
      locale={DEFAULT_INTERFACE_LANG}
      messages={en}
      timeZone={INTL_TIME_ZONE}
    >
      <div lang={DEFAULT_INTERFACE_LANG} className={styles.page}>
        <Message />
      </div>
    </NextIntlClientProvider>
  );
}

function Message() {
  const t = useTranslations();

  return <ErrorMessage title={t("error.title")} body={t("error.body")} />;
}
