import type { Breakdown } from "@fluency-arcade/core/features/progress-page/breakdown";
import {
  type OfferedRows,
  offeredRows,
} from "@fluency-arcade/core/features/progress-page/offeredRows";
import type { ProgressWindow } from "@fluency-arcade/core/features/progress-page/progressSeries";
import {
  DEFAULT_INTERFACE_LANG,
  type InterfaceLang,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { getPackShell, loadPack } from "@fluency-arcade/core/packs/index";
import type { PackShell } from "@fluency-arcade/core/packs/types";

import { getTranslationsIn } from "@/i18n/shellTranslations";

import { shownPackId } from "../language/packCookie";
import { BreakdownTable } from "./BreakdownTable";
import { ProgressView } from "./ProgressView";

import styles from "../duel/game.module.css";
import p from "./progress.module.css";

/**
 * BREAKDOWN while it loads: every name in place, the figures flat blocks. Under the page's shell skeleton, which
 * has the one status line, `status` is false.
 */
export async function BreakdownSkeleton({
  window,
  by,
  pack,
  offered,
  status = true,
  locale,
}: {
  window: ProgressWindow;
  by: Breakdown;
  pack: PackShell;
  /** The pack's offered topics and grammar points, as the loaded table has them. */
  offered: OfferedRows;
  status?: boolean;
  /** The static shell's language, in the page's fallback; none is the course's. */
  locale?: InterfaceLang | undefined;
}) {
  const t = await getTranslationsIn(locale);

  return (
    <>
      {status && (
        <p className={styles.srOnly} role="status">
          {t("progressPage.loading")}
        </p>
      )}
      <div className={p.skeleton} inert>
        <BreakdownTable
          window={window}
          by={by}
          pack={pack}
          offered={offered}
          rows={null}
          locale={locale}
        />
      </div>
    </>
  );
}

/**
 * The Progress page's figures while they load (round 73, option B, loading
 * board): the page itself with no figures, so every name and key is in
 * place, the rings are tracks and the numbers and lanes flat blocks.
 * `shell` is the static page's, before the pack and the URL are read: it
 * stands in its own `<main>`, over BREAKDOWN's skeleton (GAME, as a first
 * visit).
 */
export async function ProgressSkeleton({
  language = null,
  pack = getPackShell(shownPackId(null)),
  window = "4w",
  by = "game",
  shell = false,
}: {
  language?: string | null;
  pack?: PackShell;
  window?: ProgressWindow;
  by?: Breakdown;
  shell?: boolean;
}) {
  // The static shell reads no cookie: its words are the default language's.
  const locale = shell ? DEFAULT_INTERFACE_LANG : undefined;
  const t = await getTranslationsIn(locale);

  const skeleton = (
    <>
      <p className={styles.srOnly} role="status">
        {t("progressPage.loading")}
      </p>
      <div className={p.skeleton} inert>
        <ProgressView
          language={language}
          pack={pack}
          window={window}
          by={by}
          progress={null}
          locale={locale}
        />
      </div>
    </>
  );

  if (!shell) {
    return skeleton;
  }

  return (
    <main className={p.body}>
      {skeleton}
      <BreakdownSkeleton
        window={window}
        by={by}
        pack={pack}
        offered={offeredRows(await loadPack(shownPackId(null)))}
        status={false}
        locale={locale}
      />
    </main>
  );
}
