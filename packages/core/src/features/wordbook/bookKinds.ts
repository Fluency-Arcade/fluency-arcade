import type { Item } from "../../packs/types.ts";
import { byLabel, type Label } from "./itemLabel.ts";
import type { GroupedEntry, Shown, WordbookGroups } from "./wordbook.ts";
import { NO_FILTERS, type WordbookFilters } from "./wordbookFilter.ts";

/** The Wordbook's WORDS / PHRASES switch (#1047): which kind of item its list shows. */
export const BOOK_KINDS = ["words", "phrases"] as const;

export type BookKind = (typeof BOOK_KINDS)[number];

/** Which side an item is listed on: PHRASES for a phrase, WORDS for words and grammar points. */
export const kindOfItem = (item: Item | undefined): BookKind =>
  item?.kind === "phrase" ? "phrases" : "words";

/** The kind a place lists: WORDS while a topic is set, as only words carry topics. */
export const kindWith = (kind: BookKind, filters: WordbookFilters): BookKind =>
  filters.topic === NO_FILTERS.topic ? kind : BOOK_KINDS[0];

/**
 * The web Wordbook's book: `counts` and `tomorrow` over every item, for the
 * boards; `listed`, the chosen kind's items in each group, for the list.
 * With `whole`, `groups` holds every item of both kinds, which the browser
 * splits itself (`kindList`); otherwise only the chosen kind's first rows.
 */
export type KindBook<E = GroupedEntry> = Book<E> & {
  listed: Record<Label, number>;
};

/** A Wordbook whose rows are any entries with an item id. */
type Book<E> = Omit<WordbookGroups, "groups"> & { groups: Record<Label, E[]> };

const ofKind = <E extends { itemId: string }>(
  groups: Record<Label, E[]>,
  kind: BookKind,
  kindOf: (itemId: string) => BookKind,
) => byLabel((label) => groups[label].filter((e) => kindOf(e.itemId) === kind));

/** The server's cut of a whole Wordbook: each group's first `shown` rows of the chosen kind, or with "all", every item. */
export function cutToKind<E extends { itemId: string }>(
  book: Book<E>,
  kind: BookKind,
  kindOf: (itemId: string) => BookKind,
  shown: Shown | "all",
): KindBook<E> {
  const kinds = ofKind(book.groups, kind, kindOf);

  return {
    ...book,
    listed: byLabel((label) => kinds[label].length),
    groups:
      shown === "all"
        ? book.groups
        : byLabel((label) => kinds[label].slice(0, shown[label])),
    whole: shown === "all",
  };
}

/** What the list shows for the chosen kind (`shownGroups` cuts and filters it): the server's cut, or a whole book split in the browser. */
export function kindList<E extends { itemId: string }>(
  book: KindBook<E>,
  kind: BookKind,
  kindOf: (itemId: string) => BookKind,
): Pick<Book<E>, "counts" | "groups" | "whole"> {
  if (!book.whole) {
    return { counts: book.listed, groups: book.groups, whole: false };
  }

  return wholeKindList(book.groups, kind, kindOf);
}

/** The chosen kind's list from every item of both kinds, split in one pass: each group's items of that kind and their counts. */
export function wholeKindList<E extends { itemId: string }>(
  groups: Record<Label, E[]>,
  kind: BookKind,
  kindOf: (itemId: string) => BookKind,
): Pick<Book<E>, "counts" | "groups" | "whole"> {
  const kinds = ofKind(groups, kind, kindOf);

  return {
    counts: byLabel((label) => kinds[label].length),
    groups: kinds,
    whole: true,
  };
}

/**
 * Where PROGRESS's count for a label leads, from the chosen kind's group for
 * it: the group on screen; when the chosen kind has none of the label, the
 * other kind's list, which holds them all; or nowhere (null) while the
 * search or filters hide the group, NO MATCHES among them.
 */
export function countTarget({
  total,
  matched,
}: {
  total: number;
  matched: number | null;
}): "here" | "other" | null {
  if (matched !== null) {
    return matched > 0 ? "here" : null;
  }

  return total > 0 ? "here" : "other";
}
