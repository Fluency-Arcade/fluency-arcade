import {
  gameName,
  tierName,
} from "@fluency-arcade/core/features/wordbook/filterNames";
import {
  GAMES,
  type WordbookFilters,
} from "@fluency-arcade/core/features/wordbook/wordbookFilter";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import { useTranslations } from "use-intl";

import { FilterGroup } from "./FilterGroup";

/**
 * The filters' groups, as the web's `FilterFields`: Game, Difficulty and
 * Topic, which a pack that offers no topics doesn't show. Each choice
 * applies at once.
 */
export function FilterFields({
  filters,
  onFilters,
  tiers,
  topics,
}: {
  filters: WordbookFilters;
  onFilters: (filters: WordbookFilters) => void;
  tiers: readonly number[];
  topics: readonly Topic[];
}) {
  const t = useTranslations();
  const tierOptions = ["all", ...tiers.map(String)];

  return (
    <>
      <FilterGroup
        label={t("wordbook.gameFilter")}
        cols={2}
        options={GAMES}
        value={filters.game}
        onChange={(game) => onFilters({ ...filters, game })}
        nameOf={(g) => gameName(g, t)}
      />
      <FilterGroup
        label={t("wordbook.difficultyFilter")}
        cols={tierOptions.length === 4 ? 4 : 2}
        options={tierOptions}
        value={String(filters.tier)}
        onChange={(v) =>
          onFilters({
            ...filters,
            tier: tiers.find((n) => String(n) === v) ?? "all",
          })
        }
        nameOf={(v) =>
          v === "all" ? t("wordbook.filterAll") : tierName(Number(v), t)
        }
      />
      {topics.length > 0 && (
        <FilterGroup
          label={t("topics.label")}
          cols={2}
          options={["all", ...topics] as const}
          value={filters.topic}
          onChange={(topic) => onFilters({ ...filters, topic })}
          nameOf={(v) =>
            v === "all" ? t("topics.all") : t(`topics.names.${v}`)
          }
        />
      )}
    </>
  );
}
