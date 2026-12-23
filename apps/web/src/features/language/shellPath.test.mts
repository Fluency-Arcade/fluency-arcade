/**
 * Unit tests for the page a request is served from: its course's shell
 * (ADR 0037, #1134), and the addresses the proxy leaves alone.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { describe, it } from "node:test";

import { config } from "../../proxy.ts";
import { shellPath } from "./shellPath.ts";

describe("shellPath", () => {
  it("serves a course page from its course's base language", () => {
    assert.equal(shellPath("/arcade", "en-ko"), "/ko/arcade");
    assert.equal(
      shellPath("/wordbook/progress", "en-es"),
      "/es/wordbook/progress",
    );
    assert.equal(shellPath("/", "en-ja"), "/ja");
  });

  it("serves the default language's shell with no course, or a base with no interface text", () => {
    assert.equal(shellPath("/arcade", undefined), "/en/arcade");
    assert.equal(shellPath("/", "ko-en"), "/en");
    assert.equal(shellPath("/arcade", "ko-xx"), "/en/arcade");
    assert.equal(shellPath("/arcade", "nonsense"), "/en/arcade");
  });

  it("serves pages outside a course from the default language's shell", () => {
    for (const path of ["/learn/korean", "/privacy", "/terms", "/credits"]) {
      assert.equal(shellPath(path, "en-ko"), `/en${path}`);
    }

    assert.equal(shellPath("/learner", "en-ko"), "/ko/learner");
  });
});

describe("the proxy's matcher", () => {
  const [matcher = ""] = config.matcher;
  const matches = (path: string) => new RegExp(`^${matcher}$`).test(path);

  it("takes every page, a word's page with a dot in its id too", () => {
    for (const path of [
      "/",
      "/arcade",
      "/wordbook/words/삼월.march",
      "/foo.png",
      "/learn/korean",
    ]) {
      assert.ok(matches(path), path);
    }
  });

  it("leaves out route handlers, Next's and Vercel's paths, the metadata files and public/", () => {
    for (const path of [
      "/api/duels",
      "/_next/static/chunks/a.js",
      "/_vercel/insights/script.js",
      "/__nextjs_original-stack-frames",
      "/icon.png",
      "/apple-icon.png",
      "/robots.txt",
      "/sitemap.xml",
      "/manifest.webmanifest",
      "/opengraph-image",
      ...readdirSync("public").map((name) => `/${name}`),
    ]) {
      assert.ok(!matches(path), path);
    }
  });
});
