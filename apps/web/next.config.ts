import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  cacheComponents: true,
  reactCompiler: true,
  partialPrefetching: true,
  // The shared game rules, packs and interface text ship as TypeScript source (ADR 0025).
  transpilePackages: ["@fluency-arcade/core"],
  redirects() {
    return [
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
      // Single player became ARCADE (#823): its doors page moved, and the minigame list at `/play` went.
      // `/play?game=` is still the game runner, which a game's card and the practice links open.
      { source: "/single-player", destination: "/arcade", permanent: true },
      {
        source: "/play",
        missing: [{ type: "query", key: "game" }],
        destination: "/arcade",
        permanent: true,
      },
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
