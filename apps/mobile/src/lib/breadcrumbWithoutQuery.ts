import type { Breadcrumb } from "@sentry/react-native";

/**
 * A breadcrumb as an error report keeps it: a request's URL (fetch and xhr
 * breadcrumbs' `data.url`) without its query string or fragment, as the
 * web's reports (ADR 0020). The React Native SDK has no `dataCollection`
 * switch for it, and a query can name the player's words (game over's
 * `?item=` lists the items a game missed).
 */
export function breadcrumbWithoutQuery(breadcrumb: Breadcrumb): Breadcrumb {
  const url: unknown = breadcrumb.data?.url;

  if (typeof url !== "string") {
    return breadcrumb;
  }

  return {
    ...breadcrumb,
    data: { ...breadcrumb.data, url: url.split(/[?#]/, 1)[0] },
  };
}
