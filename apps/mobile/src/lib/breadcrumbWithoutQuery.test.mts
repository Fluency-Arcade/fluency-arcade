/**
 * Unit tests for the breadcrumbs an error report keeps: a request's URL
 * without its query string or fragment, as the web's reports (ADR 0020).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { breadcrumbWithoutQuery } from "./breadcrumbWithoutQuery.ts";

describe("a breadcrumb kept with an error report", () => {
  it("drops the query string of a fetch's URL", () => {
    assert.deepEqual(
      breadcrumbWithoutQuery({
        category: "fetch",
        data: {
          method: "GET",
          url: "https://www.fluencyarcade.com/api/packs/ko-en/game-over?item=phrase.bill-please&item=word.cat",
          status_code: 200,
        },
      }),
      {
        category: "fetch",
        data: {
          method: "GET",
          url: "https://www.fluencyarcade.com/api/packs/ko-en/game-over",
          status_code: 200,
        },
      },
    );
  });

  it("drops the query string and fragment of an xhr's URL", () => {
    assert.deepEqual(
      breadcrumbWithoutQuery({
        category: "xhr",
        data: { url: "/api/packs/ko-en/missed?kind=toTarget#top" },
      }),
      { category: "xhr", data: { url: "/api/packs/ko-en/missed" } },
    );
  });

  it("keeps a URL with no query as it is", () => {
    const crumb = {
      category: "fetch",
      data: { url: "https://www.fluencyarcade.com/api/packs/ko-en/daily" },
    };

    assert.deepEqual(breadcrumbWithoutQuery(crumb), crumb);
  });

  it("keeps a breadcrumb with no URL as it is", () => {
    const crumb = {
      category: "touch",
      message: "Touch event within element: Pressable",
    };

    assert.deepEqual(breadcrumbWithoutQuery(crumb), crumb);
  });
});
