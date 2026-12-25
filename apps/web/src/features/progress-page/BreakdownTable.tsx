import {
  type BreakdownRow,
  breakdownsOf,
  type RowKey,
  rowKeys,
  type ShownBreakdown,
} from "@fluency-arcade/core/features/progress-page/breakdown";
import {
  offeredIds,
  type OfferedRows,
} from "@fluency-arcade/core/features/progress-page/offeredRows";
import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";
import { rowName } from "@fluency-arcade/core/features/progress-page/rowName";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { BreakdownList } from "./BreakdownList";
import { grammarName } from "./GrammarName";
import { progressHref } from "./progressUrl";
import { RowCharts } from "./RowCharts";
import { RowHead } from "./RowHead";

import b from "./breakdown.module.css";
import p from "./progress.module.css";

/** A row's name, in words for aria labels (`spoken`), and how its charts' captions name it ("in Word Strike"): a grammar row's by its grammar point. */
async function rowNameOf(k: RowKey, pack: PackShell, offered: OfferedRows) {
  const t = await getTranslations();

  if (k.by !== "grammar") {
    return rowName(k, pack, t);
  }

  return grammarName(
    offered.grammar.find((g) => g.id === k.key),
    pack,
    t,
  );
}

/** The SKILL / DIFFICULTY / PROMPT / TOPIC / GRAMMAR switch (TOPIC and GRAMMAR only where the pack offers them), each a link to its URL so Back and reload keep it. */
async function BreakdownSwitch({
  window,
  by,
  offered,
}: {
  window: ProgressWindow;
  by: ShownBreakdown;
  offered: OfferedRows;
}) {
  const t = await getTranslations();

  return (
    <nav
      aria-label={t("progressPage.breakdown.switchLabel")}
      className={`${p.switch} ${b.switch}`}
    >
      {breakdownsOf(offeredIds(offered)).map((k) => (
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
  offered,
  rows,
}: {
  window: ProgressWindow;
  by: ShownBreakdown;
  pack: PackShell;
  /** TOPIC's and GRAMMAR's rows, and neither switch when it has none. */
  offered: OfferedRows;
  /** Null while loading. */
  rows: BreakdownRow[] | null;
}) {
  const t = await getTranslations();
  const entries: { k: RowKey; row: BreakdownRow | null }[] = rows
    ? rows.map((row) => ({ k: row, row }))
    : rowKeys(by, offeredIds(offered)).map((k) => ({ k, row: null }));
  const listRows = await Promise.all(
    entries.map(async ({ k, row }) => {
      const { name, spoken, where } = await rowNameOf(k, pack, offered);

      return {
        id: k.key,
        head: (
          <RowHead
            name={name}
            spoken={spoken}
            point={k.by === "grammar"}
            row={row}
          />
        ),
        unplayed: row !== null && row.series === null,
        charts: row?.series ? (
          <RowCharts
            window={window}
            series={row.series}
            where={where}
            solid={k.by !== "grammar"}
          />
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
        <BreakdownSwitch window={window} by={by} offered={offered} />
      </div>
      <BreakdownList rows={listRows} />
    </section>
  );
}
