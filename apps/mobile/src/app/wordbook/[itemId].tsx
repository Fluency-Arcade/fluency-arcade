import { readRange } from "@fluency-arcade/core/features/wordbook/speedParams";
import { isPackId } from "@fluency-arcade/core/packs/index";
import { useLocalSearchParams } from "expo-router";

import { WordStatsPage } from "@/features/wordbook/WordStatsPage";

/** The item, its pack, and the range switch's and compare chips' params, 30 DAYS and every game when missing. */
type Params = {
  itemId: string;
  pack?: string;
  range?: string;
  games?: string;
};

/**
 * A word stats page (#1049) for one Wordbook item in the pack the route
 * names, opened from MORE › on its opened row; an unknown pack is not found.
 */
export default function WordStatsRoute() {
  const params = useLocalSearchParams<Params>();

  return (
    <WordStatsPage
      packId={isPackId(params.pack) ? params.pack : null}
      itemId={params.itemId}
      range={readRange(params)}
      games={params.games}
    />
  );
}
