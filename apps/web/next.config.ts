import { readdirSync } from "node:fs";

import { GAME_SLUGS } from "@fluency-arcade/core/game/gamePaths";
import {
  DEFAULT_INTERFACE_LANG,
  INTERFACE_LANG_CODES,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

import { PACK_COOKIE } from "./src/features/language/packCookie";

/** The interface languages, as a regular expression's alternatives: each has a prerendered shell under `app/[lang]/` (ADR 0037). */
const LANGS = INTERFACE_LANG_CODES.join("|");

/** A name as a regular expression that matches only it. */
const literally = (name: string) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * What no shell's rewrite takes: route handlers, Next's and Vercel's own
 * paths, the metadata files at the app's root (the icons, `robots.txt`,
 * `sitemap.xml`, `manifest.webmanifest`, the share image), what `public/`
 * holds, and an address already under a shell. Every other address is a
 * page, or the game's 404 page under its shell.
 */
const NOT_PAGES = [
  "api",
  "_next",
  "_vercel",
  "__nextjs[^/]*",
  "opengraph-image[^/]*",
  ...[
    "icon.png",
    "apple-icon.png",
    "robots.txt",
    "sitemap.xml",
    "manifest.webmanifest",
    ...readdirSync("public"),
  ].map(literally),
  `(?:${LANGS})`,
].join("|");

/** A page's address, with its path as `:path`. */
const PAGE = `/:path((?!(?:${NOT_PAGES})(?:/|$)).*)`;

/** Pages outside a course, always in the default language's shell. */
const OUTSIDE_COURSE = "learn|privacy|terms|credits";

const nextConfig: NextConfig = {
  cacheComponents: true,
  reactCompiler: true,
  partialPrefetching: true,
  // The shared game rules, packs and interface text ship as TypeScript source (ADR 0025).
  transpilePackages: ["@fluency-arcade/core"],
  /**
   * Each page is served from its course's shell (ADR 0037): the base
   * language of the `wd-pack` cookie's course (ids are `<target>-<base>`)
   * where it has interface text, else the default language's, as for pages
   * outside a course. The address stays as it is.
   */
  rewrites() {
    return {
      beforeFiles: [
        {
          source: `/:path((?!(?:${NOT_PAGES}|${OUTSIDE_COURSE})(?:/|$)).*)`,
          has: [
            {
              type: "cookie" as const,
              key: PACK_COOKIE,
              value: `[^-]+-(?<lang>${LANGS})`,
            },
          ],
          destination: "/:lang/:path",
        },
        { source: PAGE, destination: `/${DEFAULT_INTERFACE_LANG}/:path` },
      ],
    };
  },
  redirects() {
    return [
      // A shell's own address isn't one (ADR 0037): it opens the page at its plain address.
      { source: `/:lang(${LANGS})`, destination: "/", permanent: true },
      {
        source: `/:lang(${LANGS})/:path*`,
        destination: "/:path*",
        permanent: true,
      },
      // Multiplayer was removed (#766): old Multiplayer, Versus and Arena links land on the hub.
      ...[
        "/multiplayer",
        "/versus",
        "/versus/:path*",
        "/arena",
        "/arena/:path*",
      ].map((source) => ({ source, destination: "/", permanent: true })),
      // Gauntlet and its leaderboards were removed (#767): old leaderboard links land on the ARCADE page.
      { source: "/leaderboard", destination: "/arcade", permanent: true },
      // Single player became ARCADE (#823): its doors page moved.
      { source: "/single-player", destination: "/arcade", permanent: true },
      // Each game moved to `/arcade/<slug>` (#894): Wordbies' page, and the game runner at `/play?game=<id>`.
      // The first rule a request matches wins, so `/play` with no or an unknown game lands on the ARCADE page.
      { source: "/wordbies", destination: "/arcade/wordbies", permanent: true },
      ...Object.entries(GAME_SLUGS).map(([game, slug]) => ({
        source: "/play",
        has: [{ type: "query" as const, key: "game", value: game }],
        destination: `/arcade/${slug}`,
        permanent: true,
      })),
      { source: "/play", destination: "/arcade", permanent: true },
      // Study mode moved under the study hub (#1220): a link that picks a deck still opens the options board on it.
      ...["missed", "scene", "deck"].map((key) => ({
        source: "/study",
        has: [{ type: "query" as const, key }],
        destination: "/study/session",
        // Not cached by browsers, so the study hub can be taken back out.
        permanent: false,
      })),
    ];
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withSentryConfig(withNextIntl(nextConfig), {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  // Source maps are made and uploaded only with the token (production builds); they are deleted after upload, never served to players.
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
  // No tracing or replay (ADR 0020), so their code stays out of the bundle.
  bundleSizeOptimizations: {
    excludeTracing: true,
    excludeReplayIframe: true,
    excludeReplayShadowDom: true,
    excludeReplayWorker: true,
    excludeDebugStatements: true,
  },
  silent: !process.env.CI,
  telemetry: false,
});
