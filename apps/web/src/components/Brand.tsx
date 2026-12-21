import { GAME_NAME } from "@fluency-arcade/core/config/game";
import {
  DEFAULT_INTERFACE_LANG,
  type InterfaceLang,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { preload } from "react-dom";

import { getTranslationsIn } from "@/i18n/shellTranslations";

import n from "./nav.module.css";

/**
 * The hi-score bars logo (public/brand/). In the hub's top bar it is the
 * page heading: the icon and the FLUENCY / ARCADE wordmark, a quiet link to
 * the language screen whose only signs are the hover and the focus ring
 * (board LangHomeC). On a public language page it is a plain link home,
 * not the heading, since the language's name is. Centred over the language
 * step's heading it adds the streak meter and plays its rise once; there it
 * is the page's largest paint, so its sprite sheet is preloaded with the HTML
 * rather than found late in the CSS.
 *
 * A server component, so its text is read on the server: a client screen
 * gets it as a prop.
 */
export async function Brand({
  place,
  locale,
}: {
  place: "topBar" | "publicPage" | "languageStep";
  /** The top bar's language in the static shell, none for the course's; a public page's own language, none for the default one (named, so no cookie is read). */
  locale?: InterfaceLang;
}) {
  if (place === "languageStep") {
    preload("/brand/logo-rise.png", { as: "image", fetchPriority: "high" });

    return <span className={n.logoRise} role="img" aria-label={GAME_NAME} />;
  }

  if (place === "topBar") {
    const t = await getTranslationsIn(locale);

    return (
      <h1 className={n.brandHeading}>
        <Link
          href="/language"
          className={n.brandLink}
          aria-label={t("nav.logoAria", { game: GAME_NAME })}
        >
          <span className={n.logoBar} aria-hidden="true" />
        </Link>
      </h1>
    );
  }

  const t = await getTranslations({
    locale: locale ?? DEFAULT_INTERFACE_LANG,
  });

  return (
    <Link
      href="/"
      className={n.brandLink}
      aria-label={t("learn.logoAria", { game: GAME_NAME })}
    >
      <span className={n.logoBar} aria-hidden="true" />
    </Link>
  );
}
