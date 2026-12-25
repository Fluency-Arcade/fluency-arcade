import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import type { Translator } from "@/i18n/translator";

import { EscapeBack } from "../../components/EscapeBack";
import { TopBar } from "../../components/TopBar";

import n from "../../components/nav.module.css";

/** A screen under the shared top bar: the ARCADE page, the study hub (the hub's Study card), study mode and the word lessons' topics screen, story mode's scene list, the Wordbook with its Progress page and word stats pages, the gallery, the account page, or a legal page (Credits among them). */
export type BarScreen =
  | "arcade"
  | "studyHub"
  | "study"
  | "lessons"
  | "story"
  | "wordbook"
  | "progress"
  | "wordStats"
  | "gallery"
  | "account"
  | "privacy"
  | "terms"
  | "credits";

/** A short title's strip stays in the top bar on a phone, beside `<` (round 77), as ACCOUNT's does. */
const inBar = (strip: string) => `${strip} ${n.areaTitleInline}`;

/** Each screen's title and title strip colour. */
function screens(t: Translator) {
  return {
    arcade: { name: t("nav.arcade"), strip: inBar(n.areaArcade) },
    studyHub: { name: t("study.title"), strip: inBar(n.areaStudy) },
    study: { name: t("study.title"), strip: n.areaStudy },
    lessons: { name: t("lessons.title"), strip: inBar(n.areaStudy) },
    story: { name: t("story.title"), strip: n.areaStory },
    wordbook: { name: t("wordbook.title"), strip: inBar(n.areaStudy) },
    progress: { name: t("progressPage.title"), strip: inBar(n.areaStudy) },
    wordStats: { name: t("wordStats.title"), strip: n.areaStudy },
    gallery: { name: t("gallery.title"), strip: inBar(n.areaStudy) },
    account: {
      name: t("account.page.title"),
      strip: inBar(n.areaLegal),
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

/** Where BACK goes from a screen another screen opens; the hub for the rest. */
const PARENTS: Partial<Record<BarScreen, string>> = {
  study: "/study",
  lessons: "/study",
  wordbook: "/study",
  progress: "/wordbook",
  wordStats: "/wordbook",
  gallery: "/study",
};

/**
 * An area screen's top bar (board LayoutSet): BACK (`<` alone on a phone),
 * the screen's title strip in its colour beside it, the sound button and
 * the account. BACK goes to the hub, or to the screen that opens this
 * one: the study hub for study mode, the Wordbook (#1220) and the gallery (#1292), the Wordbook for its Progress page; a story mode `scene`'s page names its scene in the strip,
 * and it or study mode opened from a scene goes back where `scene` says (a
 * scene page's fallback holds BACK inert, `back` null). Escape goes back too, unless a menu or dialog is open (it
 * closes that instead) or the player is typing.
 */
export async function AreaBar({
  screen,
  scene,
  back: backTo,
  status,
  account,
}: {
  screen: BarScreen;
  /** Opened from a story mode scene (#594): where BACK goes (null while a scene page's fallback waits), and on the scene's own pages its name, in story mode's strip. */
  scene?: { name?: string; back: string | null };
  /** Where BACK goes when it isn't the screen's own place: a word stats page's Wordbook list. */
  back?: string;
  /** Shown just before the corner: study mode's WORDBOOK and Anki export. */
  status?: ReactNode;
  /** The `AccountCorner`; undefined in a page's fallback, before the account is read; null on a page that reads no account. */
  account?: ReactNode;
}) {
  const t = await getTranslations();
  const shown = screens(t)[screen];
  // The scene list's STORY sits in the bar on a phone; a scene's name is too long for it.
  const { name, strip } = scene?.name
    ? { ...shown, name: scene.name }
    : screen === "story"
      ? { ...shown, strip: inBar(shown.strip) }
      : shown;
  const back = scene ? scene.back : (backTo ?? PARENTS[screen] ?? "/");
  // A word stats page's BACK names the Wordbook it goes back to.
  const backLabel =
    screen === "wordStats"
      ? { text: t("wordbook.title"), aria: t("wordStats.backAria") }
      : { text: t("nav.back"), aria: t("nav.backAria") };

  return (
    <TopBar
      lead={
        back === null ? (
          <span className={n.back} aria-hidden="true">
            &lt;<span className={n.backLabel}> {backLabel.text}</span>
          </span>
        ) : (
          <>
            <EscapeBack href={back} />
            <Link href={back} className={n.back} aria-label={backLabel.aria}>
              &lt;<span className={n.backLabel}> {backLabel.text}</span>
            </Link>
          </>
        )
      }
      title={<h1 className={`${n.areaTitle} ${strip}`}>{name}</h1>}
      status={status}
      account={account}
    />
  );
}
