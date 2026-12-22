import type { BookKind } from "@fluency-arcade/core/features/wordbook/bookKinds";
import type { Label } from "@fluency-arcade/core/features/wordbook/itemLabel";
import type { ShownGroup } from "@fluency-arcade/core/features/wordbook/shownGroups";
import type { GroupedEntry } from "@fluency-arcade/core/features/wordbook/wordbook";
import {
  NO_FILTERS,
  packTiers,
  type WordbookFilters,
} from "@fluency-arcade/core/features/wordbook/wordbookFilter";
import { offeredTopics } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "use-intl";

import { Groups } from "./Groups";
import { KindSwitch } from "./KindSwitch";
import { Empty, Message } from "./Messages";
import { Panel } from "./Panel";
import type { GroupJump } from "./useGroupJump";
import type { WordbookPlace } from "./Wordbook";
import { WordbookTools } from "./WordbookTools";

/**
 * The white panel: WORDS / PHRASES, the search and FILTER, then the chosen
 * kind's groups, or the empty list when it has none, or NO MATCHES with
 * CLEAR FILTERS (which keeps the kind) when none match.
 */
export function ListPanel({
  pack,
  place: { kind, filters },
  empty,
  found,
  groups,
  at,
  jump,
  onFilters,
  onKind,
  onMore,
}: {
  pack: LanguagePack;
  place: WordbookPlace;
  empty: boolean;
  found: GroupedEntry[] | null;
  groups: Record<Label, ShownGroup<GroupedEntry>>;
  at: Date;
  jump: GroupJump;
  onFilters: (filters: WordbookFilters) => void;
  onKind: (kind: BookKind) => void;
  onMore: (label: Label) => void;
}) {
  const t = useTranslations();

  return (
    <Panel>
      <KindSwitch
        kind={kind}
        phrasesOff={filters.topic !== NO_FILTERS.topic}
        onKind={onKind}
        viewRef={jump.listRef}
      />
      <WordbookTools
        kind={kind}
        filters={filters}
        onFilters={onFilters}
        tiers={packTiers(pack)}
        topics={offeredTopics(pack, "words")}
      />
      {empty ? (
        <Empty />
      ) : found?.length === 0 ? (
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
          at={at}
          groupRef={jump.groupRef}
          onMore={onMore}
        />
      )}
    </Panel>
  );
}
