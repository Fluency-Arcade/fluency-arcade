import {
  type Breakdown,
  type BreakdownRow,
  breakdownsOf,
  type RowKey,
  rowKeys,
} from "@fluency-arcade/core/features/progress-page/breakdown";
import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";
import { focusKindName } from "@fluency-arcade/core/features/wordbook/focusKindName";
import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import Link from "next/link";

import { getTranslationsIn } from "@/i18n/shellTranslations";

import { BreakdownList } from "./BreakdownList";
import { progressHref } from "./progressUrl";
import { RowCharts } from "./RowCharts";
import { RowHead } from "./RowHead";

import b from "./breakdown.module.css";
import p from "./progress.module.css";

/** A row's name, and how its charts' captions name it ("in Word Strike"). */
async function rowName(
  k: RowKey,
  pack: PackShell,
  locale: InterfaceLang | undefined,
) {
  const t = await getTranslationsIn(locale);

  switch (k.by) {
    case "game":
      return {
        name: t(`modes.${k.key}`).toUpperCase(),
        where: t("progressPage.breakdown.inGame", {
          name: t(`modes.${k.key}`),
        }),
      };

    case "difficulty": {
      const name = t(`difficulty.names.${k.key}`);

      return {
        name,
        where: t("progressPage.breakdown.inDifficulty", {
          name: name.toLowerCase(),
        }),
      };
    }

    case "prompt": {
      const name = focusKindName(k.key, pack, t);

      return {
        name: name.toUpperCase(),
        where:
          k.key === "gap" || k.key === "matching"
            ? t("progressPage.breakdown.inGame", { name: name.toLowerCase() })
            : t("progressPage.breakdown.inPrompt", { name }),
      };
    }

    case "topic": {
      const name = t(`topics.names.${k.key}`);

      return {
        name,
        where: t("progressPage.breakdown.inTopic", {
          name: name.toLowerCase(),
        }),
      };
    }
  }
}

/** The GAME / DIFFICULTY / PROMPT / TOPIC switch (TOPIC only where the pack offers topics), each a link to its URL so Back and reload keep it. */
async function BreakdownSwitch({
  window,
  by,
  topics,
  locale,
}: {
  window: ProgressWindow;
  by: Breakdown;
  topics: readonly Topic[];
  /** The static shell's language, in the page's fallback; none is the course's. */
  locale?: InterfaceLang;
}) {
  const t = await getTranslationsIn(locale);

  return (
    <nav
      aria-label={t("progressPage.breakdown.switchLabel")}
      className={`${p.switch} ${b.switch}`}
    >
      {breakdownsOf(topics).map((k) => (
        <Link
          key={k}
          href={progressHref(window, k)}
          scroll={false}
          aria-current={k === by ? "page" : undefined}
          className={k === by ? p.switchOn : p.switchLink}
        >
          {t(`progressPage.breakdown.by.${k}`)}
        </Link>
      ))}
    </nav>
  );
}

/**
 * BREAKDOWN, under the figures (round 73, option B): the switch, then a
 * card for every row of the breakdown the URL names, each opening to its
 * own four charts; what each breakdown counts is in the ? dialog. While
 * `rows` loads (null) every name is in place and the figures are flat
 * blocks.
 */
export async function BreakdownTable({
  window,
  by,
  pack,
  topics,
  rows,
  locale,
}: {
  window: ProgressWindow;
  by: Breakdown;
  pack: PackShell;
  /** The pack's offered topics (`offeredTopics`): TOPIC's rows, and no TOPIC when empty. */
  topics: readonly Topic[];
  /** Null while loading. */
  rows: BreakdownRow[] | null;
  /** The static shell's language, in the page's fallback; none is the course's. */
  locale?: InterfaceLang;
}) {
  const t = await getTranslationsIn(locale);
  const entries: { k: RowKey; row: BreakdownRow | null }[] = rows
    ? rows.map((row) => ({ k: row, row }))
    : rowKeys(by, topics).map((k) => ({ k, row: null }));
  const listRows = await Promise.all(
    entries.map(async ({ k, row }) => {
      const { name, where } = await rowName(k, pack, locale);

      return {
        id: k.key,
        head: <RowHead name={name} row={row} locale={locale} />,
        unplayed: row !== null && row.series === null,
        charts: row?.series ? (
          <RowCharts window={window} series={row.series} where={where} />
        ) : null,
      };
    }),
  );

  return (
    <section aria-labelledby="breakdown-name" className={b.table}>
      <div className={b.top}>
        <h2 id="breakdown-name" className={p.name}>
          {t("progressPage.breakdown.name")}
        </h2>
        <BreakdownSwitch
          window={window}
          by={by}
          topics={topics}
          locale={locale}
        />
      </div>
      <BreakdownList rows={listRows} />
    </section>
  );
}
