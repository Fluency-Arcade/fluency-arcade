import {
  type Breakdown,
  type BreakdownRow,
  breakdownsOf,
  type RowKey,
  rowKeys,
} from "@fluency-arcade/core/features/progress-page/breakdown";
import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";
import { focusKindName } from "@fluency-arcade/core/features/wordbook/focusKindName";
import { langText } from "@fluency-arcade/core/game/types";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import type { GrammarItem, PackShell } from "@fluency-arcade/core/packs/types";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Fragment } from "react";

import { LangSpan } from "@/components/LangSpan";

import { BreakdownList } from "./BreakdownList";
import { progressHref } from "./progressUrl";
import { RowCharts } from "./RowCharts";
import { RowHead } from "./RowHead";

import b from "./breakdown.module.css";
import p from "./progress.module.css";

/** The rows a pack offers beyond the fixed ones: TOPIC's topics and GRAMMAR's grammar points (`offeredGrammar`), each in its order. */
export interface OfferedRows {
  topics: readonly Topic[];
  grammar: readonly GrammarItem[];
}

/** The offered rows as the core names them: grammar points by id. */
const offeredIds = ({ topics, grammar }: OfferedRows) => ({
  topics,
  grammar: grammar.map((g) => g.id),
});

/** A grammar row's name: its form and its meaning in capitals (`은/는 TOPIC PARTICLE`), each in its own language; in words "Topic particle 은/는". */
function grammarName(point: GrammarItem | undefined, pack: PackShell) {
  const { target, base } = pack.meta;

  return point
    ? {
        name: (
          <>
            {/* A line may break after each form's slash: `mon/ma/mes/…` is one long word. */}
            <span lang={target.code} dir={target.dir}>
              {point.target.split("/").map((form, i) => (
                // Fixed while shown: the forms in their order.
                <Fragment key={i}>
                  {i > 0 && (
                    <>
                      /<wbr />
                    </>
                  )}
                  {form}
                </Fragment>
              ))}
            </span>{" "}
            <LangSpan t={langText(base, point.base.toUpperCase())} />
          </>
        ),
        spoken: `${point.base.charAt(0).toUpperCase()}${point.base.slice(1)} ${point.target}`,
        form: point.target,
      }
    : { name: null, spoken: "", form: "" };
}

/** A row's name, in words for aria labels (`spoken`), and how its charts' captions name it ("in Word Strike"). */
async function rowName(k: RowKey, pack: PackShell, offered: OfferedRows) {
  const t = await getTranslations();

  switch (k.by) {
    case "game":
      return {
        name: t(`modes.${k.key}`).toUpperCase(),
        spoken: t(`modes.${k.key}`),
        where: t("progressPage.breakdown.inGame", {
          name: t(`modes.${k.key}`),
        }),
      };

    case "difficulty": {
      const name = t(`difficulty.names.${k.key}`);

      return {
        name,
        spoken: name,
        where: t("progressPage.breakdown.inDifficulty", {
          name: name.toLowerCase(),
        }),
      };
    }

    case "prompt": {
      const name = focusKindName(k.key, pack, t);

      return {
        name: name.toUpperCase(),
        spoken: name,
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
        spoken: name.toLowerCase(),
        where: t("progressPage.breakdown.inTopic", {
          name: name.toLowerCase(),
        }),
      };
    }

    case "grammar": {
      const { name, spoken, form } = grammarName(
        offered.grammar.find((g) => g.id === k.key),
        pack,
      );

      return {
        name,
        spoken,
        where: t("progressPage.breakdown.forGrammar", { name: form }),
      };
    }
  }
}

/** The GAME / DIFFICULTY / PROMPT / TOPIC / GRAMMAR switch (TOPIC and GRAMMAR only where the pack offers them), each a link to its URL so Back and reload keep it. */
async function BreakdownSwitch({
  window,
  by,
  offered,
}: {
  window: ProgressWindow;
  by: Breakdown;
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
  by: Breakdown;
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
      const { name, spoken, where } = await rowName(k, pack, offered);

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
