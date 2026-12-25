"use client";

import {
  countTarget,
  type KindBook,
  kindList,
  kindOfItem,
} from "@fluency-arcade/core/features/wordbook/bookKinds";
import {
  bookForecast,
  type DueForecast,
} from "@fluency-arcade/core/features/wordbook/dueForecast";
import { itemFacts } from "@fluency-arcade/core/features/wordbook/itemFacts";
import {
  type Label,
  LABELS,
} from "@fluency-arcade/core/features/wordbook/itemLabel";
import { shownGroups } from "@fluency-arcade/core/features/wordbook/shownGroups";
import type {
  GroupedEntry,
  WordbookBoards,
  WordbookGroups,
} from "@fluency-arcade/core/features/wordbook/wordbook";
import { isFiltering } from "@fluency-arcade/core/features/wordbook/wordbookFilter";
import { findItem } from "@fluency-arcade/core/packs/index";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Boards } from "./Boards";
import { Groups } from "./Groups";
import { ListHead } from "./ListHead";
import { Empty, EmptyBook, LoadFailed, Message } from "./Messages";
import { useBook } from "./useBook";
import { useWordbookNav, type WordbookNav } from "./useWordbookNav";
import { WordbookLink } from "./WordbookLink";
import { groupAnchor } from "./wordbookUrl";

import w from "./wordbook.module.css";

/**
 * The due counts the boards show: every item's from the server, or the
 * matches' while the search or a filter is on; null while every item is
 * still on its way to filter.
 */
function forecastOf(
  book: WordbookGroups,
  matches: GroupedEntry[] | "loading" | null,
): DueForecast | null {
  return matches === "loading" ? null : bookForecast(book, matches);
}

/** A label's group on this page. */
const anchorOf = (label: Label) => `#${groupAnchor(label)}`;

/**
 * No words yet: the boards (FOCUS TODAY's LESSONS among them, #1325) over the
 * empty list, which has its own LESSONS only when the boards didn't load.
 */
function NoWords({
  book,
  boards,
}: {
  book: WordbookGroups;
  boards: WordbookBoards | null;
}) {
  return (
    <>
      {boards && (
        <Boards
          counts={book.counts}
          countHref={anchorOf}
          forecast={forecastOf(book, null)}
          matches={null}
          boards={boards}
        />
      )}
      <div className={w.panel}>
        <EmptyBook lessons={!boards} />
      </div>
    </>
  );
}

/** No row matches the search and filters; CLEAR FILTERS goes back to the plain list. */
function NoMatches({ nav }: { nav: WordbookNav }) {
  const t = useTranslations();

  return (
    <Message
      title={t("wordbook.noMatchesTitle")}
      text={t("wordbook.noMatchesBody")}
    >
      <WordbookLink
        href={nav.clearHref}
        className={w.plain}
        onClick={nav.forget}
      >
        {t("wordbook.clearFilters")}
      </WordbookLink>
    </Message>
  );
}

/**
 * One account's Wordbook in one pack, as the URL names it (`wordbookHref`),
 * streamed in from the server: FOCUS TODAY and PROGRESS over one panel, the
 * WORDS / PHRASES switch, search and FILTER over the chosen kind's items
 * grouped by label (`kindList`). Every change is the URL (`useWordbookNav`);
 * the rows are the server's, or the browser's matches of every item through
 * the search and filters (`shownGroups`). The boards cover both kinds.
 */
export function Book({
  book,
  boards,
}: {
  /** Null for a failed read. */
  book: KindBook | null;
  /** FOCUS TODAY and PROGRESS; null for a failed read, which leaves them out. */
  boards: WordbookBoards | null;
}) {
  const { pack } = useBook();
  const router = useRouter();
  const nav = useWordbookNav({ book });

  if (!book) {
    return (
      <div className={w.panel}>
        <LoadFailed onRetry={() => router.refresh()} />
      </div>
    );
  }

  if (LABELS.every((label) => book.counts[label] === 0)) {
    return <NoWords book={book} boards={boards} />;
  }

  const { filters, shown, kind } = nav.asked;
  const asked = { filters, shown, facts: itemFacts(pack) };
  const list = kindList(book, kind, (itemId) =>
    kindOfItem(findItem(pack, itemId)),
  );
  const { groups, matches: found } = shownGroups(list, asked);
  // Every match of both kinds, for the boards: null when not filtering,
  // "loading" until every item has arrived to filter.
  const matches =
    isFiltering(filters) && !nav.listed
      ? "loading"
      : shownGroups(book, asked).matches;
  // A label the chosen kind lacks is all the other kind's: its count leads
  // there. One the search or filters hide leads nowhere.
  const countHref = (label: Label) => {
    const target = countTarget(groups[label]);
    const other = kind === "words" ? "phrases" : "words";

    return target === "other"
      ? `${nav.kindHref(other)}${anchorOf(label)}`
      : target && anchorOf(label);
  };

  return (
    <>
      {boards && (
        <Boards
          counts={book.counts}
          countHref={countHref}
          forecast={forecastOf(book, matches)}
          matches={matches === "loading" ? null : matches}
          boards={boards}
        />
      )}
      <div className={w.panel}>
        <ListHead nav={nav} />
        {LABELS.every((label) => list.counts[label] === 0) ? (
          <Empty play={!boards} />
        ) : found?.length === 0 ? (
          <NoMatches nav={nav} />
        ) : (
          <Groups book={book} groups={groups} nav={nav} />
        )}
      </div>
    </>
  );
}
