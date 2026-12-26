import {
  type BookKind,
  countTarget,
} from "@fluency-arcade/core/features/wordbook/bookKinds";
import { bookForecast } from "@fluency-arcade/core/features/wordbook/dueForecast";
import { dueNow } from "@fluency-arcade/core/features/wordbook/dueToday";
import { itemFacts } from "@fluency-arcade/core/features/wordbook/itemFacts";
import {
  type Label,
  LABELS,
} from "@fluency-arcade/core/features/wordbook/itemLabel";
import { shownGroups } from "@fluency-arcade/core/features/wordbook/shownGroups";
import type {
  AppWordbook,
  GroupedEntry,
} from "@fluency-arcade/core/features/wordbook/wordbook";
import type { WordbookFilters } from "@fluency-arcade/core/features/wordbook/wordbookFilter";
import { loadPack } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useQuery } from "@tanstack/react-query";
import { use } from "react";

import { FocusBoard } from "./FocusBoard";
import { kindBook } from "./kindBook";
import { ListPanel } from "./ListPanel";
import { EmptyBook, LoadFailed } from "./Messages";
import { Panel } from "./Panel";
import { ProgressBoard } from "./ProgressBoard";
import type { GroupJump } from "./useGroupJump";
import type { WordbookPlace } from "./Wordbook";
import { wordbookQuery } from "./wordbookQueries";
import { WordbookSkeleton } from "./WordbookSkeleton";

/**
 * The account's Wordbook in one pack: FOCUS TODAY and PROGRESS over the
 * white panel, which holds WORDS / PHRASES, the search and FILTER over the
 * chosen kind's items grouped by label (`kindBook`), each group showing as
 * many rows as `place` asks, narrowed by the search and filters by the web's
 * rules (`shownGroups`). The boards cover both kinds: a PROGRESS count whose
 * label the chosen kind lacks switches to the other kind and scrolls to
 * the switch. With no words
 * yet, or none of the chosen kind, the empty list; a failed read offers TRY
 * AGAIN.
 */
export function Book({
  packId,
  place,
  jump,
  onFilters,
  onKind,
  onMore,
}: {
  packId: string;
  place: WordbookPlace;
  jump: GroupJump;
  onFilters: (filters: WordbookFilters) => void;
  onKind: (kind: BookKind) => void;
  onMore: (label: Label) => void;
}) {
  const pack = use(loadPack(packId));
  const { data, isError, refetch } = useQuery(wordbookQuery(packId));

  if (!data) {
    return isError ? (
      <Panel>
        <LoadFailed onRetry={() => void refetch()} />
      </Panel>
    ) : (
      <WordbookSkeleton />
    );
  }

  const { book } = data;

  if (LABELS.every((label) => book.counts[label] === 0)) {
    return (
      <>
        <Boards pack={pack} data={data} matches={null} onJump={jump.jump} />
        <Panel>
          <EmptyBook />
        </Panel>
      </>
    );
  }

  const { filters, shown, kind } = place;
  const asked = { filters, shown, facts: itemFacts(pack) };
  const list = kindBook(pack, book, kind);
  const { groups, matches: found } = shownGroups(list, asked);
  // Every match of both kinds, for the boards: null when not filtering.
  const { matches } = shownGroups(book, asked);
  const onJump = (label: Label) => {
    const target = countTarget(groups[label]);

    if (target === "here") {
      jump.jump(label);
    } else if (target === "other") {
      onKind(kind === "words" ? "phrases" : "words");
      jump.toList();
    }
  };

  return (
    <>
      <Boards pack={pack} data={data} matches={matches} onJump={onJump} />
      <ListPanel
        pack={pack}
        place={place}
        empty={LABELS.every((label) => list.counts[label] === 0)}
        found={found}
        groups={groups}
        at={book.at}
        jump={jump}
        onFilters={onFilters}
        onKind={onKind}
        onMore={onMore}
      />
    </>
  );
}

/**
 * FOCUS TODAY over PROGRESS, whose counts jump to their groups. DUE TODAY
 * follows the search and filters (`matches`, null while they're off); the
 * trouble words and PROGRESS don't.
 */
function Boards({
  pack,
  data: { book, boards },
  matches,
  onJump,
}: {
  pack: LanguagePack;
  data: AppWordbook;
  matches: GroupedEntry[] | null;
  onJump: (label: Label) => void;
}) {
  const { today } = boards;

  return (
    <>
      <FocusBoard
        pack={pack}
        today={today}
        due={today && dueNow(today.due, bookForecast(book, matches), matches)}
      />
      <ProgressBoard
        counts={book.counts}
        weeks={boards.weeks}
        onJump={onJump}
      />
    </>
  );
}
