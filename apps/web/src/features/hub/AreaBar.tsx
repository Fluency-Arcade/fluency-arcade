import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import type { Translator } from "@/i18n/translator";

import { EscapeBack } from "../../components/EscapeBack";
import { TopBar } from "../../components/TopBar";

import n from "../../components/nav.module.css";

type Area = "singlePlayer" | "single";
/** A screen under the shared top bar: an area or a doors page (`singlePlayer` is the Single player doors page, `single` the minigames area it opens), study mode (the hub's Study card), story mode's scene list, the Wordbook and its Progress page, the leaderboards, the account page, or a legal page (Credits among them). */
export type BarScreen =
  | Area
  | "study"
  | "story"
  | "wordbook"
  | "progress"
  | "leaderboard"
  | "account"
  | "privacy"
  | "terms"
  | "credits";

/** Each screen's title and title strip colour. */
function screens(t: Translator) {
  return {
    singlePlayer: { name: t("nav.single"), strip: n.areaSingle },
    single: { name: t("nav.single"), strip: n.areaSingle },
    study: { name: t("study.title"), strip: n.areaStudy },
    story: { name: t("story.title"), strip: n.areaStory },
    wordbook: { name: t("wordbook.title"), strip: n.areaStudy },
    progress: { name: t("progressPage.title"), strip: n.areaStudy },
    leaderboard: {
      name: t("nav.leaderboard"),
      strip: n.areaLeaderboard,
    },
    account: {
      name: t("account.page.title"),
      strip: `${n.areaLegal} ${n.areaTitleInline}`,
    },
    privacy: {
      name: t("legal.privacyTitle").toUpperCase(),
      strip: n.areaLegal,
    },
    terms: {
      name: t("legal.termsTitle").toUpperCase(),
      strip: n.areaLegal,
    },
    credits: {
      name: t("legal.creditsTitle").toUpperCase(),
      strip: n.areaLegal,
    },
  } as const satisfies Record<
    BarScreen,
    { name: string; strip: string | undefined }
  >;
}

/**
 * An area screen's top bar (board LayoutSet): BACK (`<` alone on a phone),
 * the screen's title strip in its colour beside it, the sound button and
 * the account. BACK goes to the hub, or to the doors page that opens the
 * screen: Single player's for the minigames area, the Wordbook for its
 * Progress page; a story mode `scene`'s page names its scene in the strip,
 * and it or study mode opened from a scene goes back where `scene` says (a
 * scene page's fallback holds BACK inert, `back` null). Escape goes back too, unless a menu or dialog is open (it
 * closes that instead) or the player is typing.
 */
export async function AreaBar({
  screen,
  scene,
  account,
}: {
  screen: BarScreen;
  /** Opened from a story mode scene (#594): where BACK goes (null while a scene page's fallback waits), and on the scene's own pages its name, in story mode's strip. */
  scene?: { name?: string; back: string | null };
  /** The `AccountCorner`; undefined in a page's fallback, before the account is read; null on a page that reads no account. */
  account?: ReactNode;
}) {
  const t = await getTranslations();
  const shown = screens(t)[screen];
  const { name, strip } = scene?.name ? { ...shown, name: scene.name } : shown;
  const back = scene
    ? scene.back
    : screen === "single"
      ? "/single-player"
      : screen === "progress"
        ? "/wordbook"
        : "/";

  return (
    <TopBar
      lead={
        back === null ? (
          <span className={n.back} aria-hidden="true">
            &lt;<span className={n.backLabel}> {t("nav.back")}</span>
          </span>
        ) : (
          <>
            <EscapeBack href={back} />
            <Link href={back} className={n.back} aria-label={t("nav.backAria")}>
              &lt;<span className={n.backLabel}> {t("nav.back")}</span>
            </Link>
          </>
        )
      }
      title={<h1 className={`${n.areaTitle} ${strip}`}>{name}</h1>}
      account={account}
    />
  );
}
