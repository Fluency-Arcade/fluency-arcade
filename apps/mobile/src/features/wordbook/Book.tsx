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
import {
  NO_FILTERS,
  packTiers,
  type WordbookFilters,
} from "@fluency-arcade/core/features/wordbook/wordbookFilter";
import { offeredTopics } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import { loadPack } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useQuery } from "@tanstack/react-query";
import { use } from "react";
import { useTranslations } from "use-intl";

import { FocusBoard } from "./FocusBoard";
import { Groups } from "./Groups";
import { Empty, LoadFailed, Message } from "./Messages";
import { Panel } from "./Panel";
import { ProgressBoard } from "./ProgressBoard";
import type { GroupJump } from "./useGroupJump";
import type { WordbookPlace } from "./Wordbook";
import { wordbookQuery } from "./wordbookQueries";
import { WordbookSkeleton } from "./WordbookSkeleton";
import { WordbookTools } from "./WordbookTools";

/**
 * The account's Wordbook in one pack: FOCUS TODAY and PROGRESS over the
 * white panel, which holds the search and FILTER over the items grouped by
 * label, each group showing as many rows as `place` asks, narrowed by the
 * search and filters by the web's rules (`shownGroups`). With no words yet,
 * the boards over the empty list; a failed read offers TRY AGAIN.
 */
export function Book({
  packId,
  place,
  jump,
  onFilters,
  onMore,
}: {
  packId: string;
  place: WordbookPlace;
  jump: GroupJump;
  onFilters: (filters: WordbookFilters) => void;
  onMore: (label: Label) => void;
}) {
  const t = useTranslations();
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
          <Empty />
        </Panel>
      </>
    );
  }

  const { filters, shown } = place;
  const { groups, matches } = shownGroups(book, {
    filters,
    shown,
    facts: itemFacts(pack),
  });

  return (
    <>
      <Boards pack={pack} data={data} matches={matches} onJump={jump.jump} />
      <Panel>
        <WordbookTools
          filters={filters}
          onFilters={onFilters}
          tiers={packTiers(pack)}
          topics={offeredTopics(pack, "words")}
        />
        {matches?.length === 0 ? (
          <Message
            title={t("wordbook.noMatchesTitle")}
            text={t("wordbook.noMatchesBody")}
            action={{
              label: t("wordbook.clearFilters"),
              onPress: () => onFilters(NO_FILTERS),
            }}
          />
        ) : (
          <Groups
            pack={pack}
            groups={groups}
            at={book.at}
            groupRef={jump.groupRef}
            onMore={onMore}
          />
        )}
      </Panel>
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
