import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import Link from "next/link";

import { getTranslationsIn } from "@/i18n/shellTranslations";

import n from "../../components/nav.module.css";

/**
 * The quiet Privacy, Terms and Credits links at the foot of the hub and the
 * language step. A server component, so its text is read on the server: a
 * client screen gets it as a prop.
 */
export async function LegalLinks({
  locale,
}: {
  /** The static shell's language, or the language step's player language; none is the course's. */
  locale?: InterfaceLang;
}) {
  const t = await getTranslationsIn(locale);

  return (
    <nav className={n.legalLinks} aria-label={t("legal.linksLabel")}>
      <Link href="/privacy">{t("legal.privacyLink")}</Link>
      <Link href="/terms">{t("legal.termsLink")}</Link>
      <Link href="/credits">{t("legal.creditsLink")}</Link>
    </nav>
  );
}
