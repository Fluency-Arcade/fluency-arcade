"use client";

import {
  BOOK_KINDS,
  type BookKind,
} from "@fluency-arcade/core/features/wordbook/bookKinds";
import { NO_FILTERS } from "@fluency-arcade/core/features/wordbook/wordbookFilter";
import { useTranslations } from "next-intl";

import type { WordbookNav } from "./useWordbookNav";
import { WordbookLink } from "./WordbookLink";

import w from "./wordbook.module.css";
import s from "./wordStatsPage.module.css";

/**
 * WORDS / PHRASES over the groups (#1047), in the look of the Progress
 * page's window switch: each a link to its URL, keeping the search and
 * filters. PHRASES is disabled while a topic is set, as only words carry
 * topics. In the skeleton (no `nav`) it is static text with no kind on.
 */
export function KindSwitch({ nav }: { nav?: WordbookNav }) {
  const t = useTranslations();
  const kind = nav?.asked.kind;
  const off = (k: BookKind) =>
    k === "phrases" && nav?.asked.filters.topic !== NO_FILTERS.topic;

  return (
    <nav
      aria-label={t("wordbook.kindsLabel")}
      className={`${s.switch} ${w.kinds}`}
    >
      {BOOK_KINDS.map((k) => {
        const className = k === kind ? s.switchOn : s.switchLink;
        const text = t(`wordbook.kinds.${k}`);

        return !nav ? (
          <span key={k} className={className}>
            {text}
          </span>
        ) : (
          <WordbookLink
            key={k}
            href={nav.kindHref(k)}
            aria-current={k === kind ? "page" : undefined}
            aria-disabled={off(k) || undefined}
            className={className}
            onClick={(e) => {
              nav.onKind(e, k);
            }}
          >
            {text}
          </WordbookLink>
        );
      })}
    </nav>
  );
}
