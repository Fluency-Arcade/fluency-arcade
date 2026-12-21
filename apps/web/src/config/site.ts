import { GAME_NAME } from "@fluency-arcade/core/config/game";
import {
  DEFAULT_INTERFACE_LANG,
  type InterfaceLang,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { coursesFor } from "@fluency-arcade/core/packs/index";
import { getTranslations } from "next-intl/server";

import { operatorFrom } from "@/features/legal/operator";
import { seoCopy } from "@/lib/seo";

import "server-only";

/**
 * The site's production address, which canonical URLs, the sitemap and
 * robots.txt point at. Vercel sets `VERCEL_PROJECT_PRODUCTION_URL` on every
 * build (a host, no scheme), so a custom domain is picked up without a code
 * change; local builds fall back to the dev server.
 */
export function siteUrl(): URL {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

  return new URL(host ? `https://${host}` : "http://localhost:3000");
}

/** Whether this is the production deployment; previews and local builds must never be indexed. */
export const isProductionSite = () => process.env.VERCEL_ENV === "production";

/**
 * The SEO texts for this build in `lang`, English unless a page in another
 * language asks (a language page, in its course's base language): the
 * game's name and the target language of every course learned from `lang`.
 * Asked for by name, so no cookie is read.
 */
export const siteCopy = async (lang: InterfaceLang = DEFAULT_INTERFACE_LANG) =>
  seoCopy(
    GAME_NAME,
    coursesFor(lang).map((p) => p.target.name),
    { t: await getTranslations({ locale: lang }), locale: lang },
  );

/** Who runs the site and how to reach them, as the Privacy Policy and Terms of Service name them. */
export const OPERATOR = operatorFrom(process.env);
