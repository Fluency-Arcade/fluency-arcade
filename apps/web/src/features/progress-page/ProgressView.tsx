import type { Breakdown } from "@fluency-arcade/core/features/progress-page/breakdown";
import type { Progress } from "@fluency-arcade/core/features/progress-page/progressJson";
import type {
  ProgressSeries,
  ProgressWindow,
} from "@fluency-arcade/core/features/progress-page/progressSeries";
import { dayText } from "@fluency-arcade/core/features/progress-page/progressText";
import { focusKindName } from "@fluency-arcade/core/features/wordbook/focusKindName";
import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { getLocale } from "next-intl/server";

import { getTranslationsIn } from "@/i18n/shellTranslations";

import { CoverageCard } from "./CoverageCard";
import { FiguresCard } from "./FiguresCard";
import { HelpButton } from "./HelpButton";
import { LanesCard } from "./LanesCard";
import { WindowSwitch } from "./WindowSwitch";

import p from "./progress.module.css";

/** The pack's language and how long the account has played it: a flat block while loading. */
async function Since({
  series,
  locale,
}: {
  series: ProgressSeries | null;
  /** The static shell's language, in the page's fallback; none is the course's. */
  locale?: InterfaceLang;
}) {
  const t = await getTranslationsIn(locale);
  const lang = locale ?? (await getLocale());

  if (!series) {
    return <span className={`${p.block} ${p.sinceBlock}`} />;
  }

  const { since } = series;

  if (!since) {
    return <span className={p.since}>{t("progressPage.firstWeek")}</span>;
  }

  const date = dayText(since, series.points.at(-1)?.end ?? since, lang);

  return (
    <span className={p.since}>
      {series.firstWeek
        ? t("progressPage.firstWeekSince", { date })
        : t("progressPage.since", { date })}
    </span>
  );
}

/** The ? button's dialog: what each figure means, and what the chosen breakdown counts. */
async function Help({
  by,
  pack,
  locale,
}: {
  by: Breakdown;
  pack: PackShell;
  /** The static shell's language, in the page's fallback; none is the course's. */
  locale?: InterfaceLang;
}) {
  const t = await getTranslationsIn(locale);
  const typingRace = t("modes.typing-race");

  return (
    <HelpButton
      label={t("progressPage.help.open")}
      title={t("progressPage.help.title")}
      close={t("progressPage.help.close")}
      closeLabel={t("progressPage.help.closeLabel")}
      lines={[
        {
          term: t("progressPage.names.solid"),
          text: t("progressPage.help.solid"),
        },
        {
          term: t("progressPage.names.right"),
          text: t("progressPage.help.right", { typingRace }),
        },
        {
          term: t("progressPage.speed.name"),
          text: t("progressPage.help.speed"),
        },
        {
          term: t("progressPage.names.tooSlow"),
          text: t("progressPage.help.tooSlow"),
        },
        {
          term: t("progressPage.names.coverage"),
          text: t("progressPage.help.coverage"),
        },
        {
          term: t("progressPage.breakdown.name"),
          text: t(`progressPage.breakdown.foot.${by}`, {
            listening: focusKindName("toTarget", pack, t),
            typingRace,
          }),
        },
      ]}
    />
  );
}

/**
 * The Progress page's figures for one pack (round 73, option B; BREAKDOWN
 * under them is `BreakdownTable`): the pack, the ? button and the window
 * switch, then the figure rings, the lanes beside PACK COVERAGE (under it
 * below tablet landscape). While `progress` loads (null) every name is in
 * place, the rings are tracks and the numbers and lanes flat blocks, so
 * nothing moves when they arrive.
 */
export function ProgressView({
  language,
  pack,
  window,
  by,
  progress,
  locale,
}: {
  /** The pack's target language, as the interface names it; null in the page's shell, before the pack is read. */
  language: string | null;
  pack: PackShell;
  window: ProgressWindow;
  /** The breakdown's switch, which the window switch keeps and the ? dialog explains. */
  by: Breakdown;
  /** Null while loading. */
  progress: Progress | null;
  /** The static shell's language, in the page's fallback; none is the course's. */
  locale?: InterfaceLang;
}) {
  const series = progress?.series ?? null;
  const coverage = progress?.coverage ?? null;

  return (
    <>
      <div className={p.head}>
        <p className={p.pack}>
          {language === null ? (
            <span className={`${p.block} ${p.langBlock}`} />
          ) : (
            <span className={p.lang}>{language.toUpperCase()}</span>
          )}
          <Since series={series} locale={locale} />
        </p>
        <Help by={by} pack={pack} locale={locale} />
        <WindowSwitch window={window} by={by} locale={locale} />
      </div>
      <FiguresCard
        window={window}
        series={series}
        total={coverage?.reduce((n, c) => n + c.size, 0) ?? 0}
        locale={locale}
      />
      <div className={p.row}>
        <LanesCard window={window} series={series} locale={locale} />
        <CoverageCard coverage={coverage} locale={locale} />
      </div>
    </>
  );
}
