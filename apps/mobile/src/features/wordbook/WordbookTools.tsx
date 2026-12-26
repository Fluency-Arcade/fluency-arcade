import { WORDBOOK } from "@fluency-arcade/core/config/game";
import type { BookKind } from "@fluency-arcade/core/features/wordbook/bookKinds";
import {
  filtersOn,
  type WordbookFilters,
} from "@fluency-arcade/core/features/wordbook/wordbookFilter";
import type { Topic } from "@fluency-arcade/core/packs/topics";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import { usePlaySound } from "@/features/sound/usePlaySound";
import { SLOP_44 } from "@/lib/tapSlop";
import { colors, fonts } from "@/theme/theme";

import { FilterDialog } from "./FilterDialog";

/** The search box's 8 × 8 magnifier, the web's. */
const SEARCH_ROWS = [
  "00111000",
  "01000100",
  "10000010",
  "10000010",
  "10000010",
  "01000100",
  "00111010",
  "00000001",
] as const;

/** FILTER's 9 × 8 funnel, the web's. */
const FUNNEL_ROWS = [
  "111111111",
  "011111110",
  "001111100",
  "000111000",
  "000111000",
  "000110000",
  "000110000",
  "000000000",
] as const;

/**
 * The row at the top of the panel, as on the web's phone layout: the search
 * box, and FILTER, which counts the filters that are on and opens the
 * filters.
 */
export function WordbookTools({
  kind,
  filters,
  onFilters,
  tiers,
  topics,
}: {
  /** The chosen kind, which the search box is named for. */
  kind: BookKind;
  filters: WordbookFilters;
  onFilters: (filters: WordbookFilters) => void;
  /** The pack's tiers, the Difficulty filter's choices. */
  tiers: readonly number[];
  /** The topics the pack offers, the Topic filter's choices after ALL. */
  topics: readonly Topic[];
}) {
  const t = useTranslations();
  const playSound = usePlaySound();
  const [open, setOpen] = useState(false);
  const on = filtersOn(filters);

  return (
    <View style={styles.tools}>
      <View style={styles.search}>
        <TextInput
          accessibilityLabel={
            kind === "phrases"
              ? t("wordbook.searchPhrases")
              : t("wordbook.search")
          }
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          maxLength={WORDBOOK.searchMax}
          value={filters.text}
          onChangeText={(text) => onFilters({ ...filters, text })}
          style={styles.searchInput}
        />
        <View pointerEvents="none" style={styles.searchMark}>
          <PixelArt rows={SEARCH_ROWS} px={2} color={colors.muted} />
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          on > 0 ? t("wordbook.filterOn", { n: on }) : undefined
        }
        hitSlop={SLOP_44}
        onPress={() => {
          playSound("click");
          setOpen(true);
        }}
        style={[styles.filter, on > 0 && styles.filterOn]}
      >
        <PixelArt rows={FUNNEL_ROWS} px={2} color={colors.ink} />
        <Text style={styles.filterName}>{t("wordbook.filterButton")}</Text>
        {on > 0 && <Text style={styles.filterCount}>{on}</Text>}
      </Pressable>
      {open && (
        <FilterDialog
          filters={filters}
          onFilters={onFilters}
          tiers={tiers}
          topics={topics}
          onClose={() => setOpen(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Under the controls, only the room FILTER's touch area needs (Android ignores a text input's hitSlop).
  tools: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    paddingBottom: SLOP_44,
    marginBottom: -SLOP_44,
  },
  search: { flex: 1 },
  // The whole box is the input, its mark and border included, so a tap anywhere on it types.
  searchInput: {
    height: 44,
    paddingRight: 10,
    paddingLeft: 34,
    backgroundColor: colors.board,
    borderWidth: 3,
    borderColor: colors.ink,
    fontFamily: fonts.words,
    fontSize: 16,
    color: colors.ink,
  },
  searchMark: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 13,
    justifyContent: "center",
  },
  filter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minWidth: 120,
    height: 44,
    paddingHorizontal: 12,
    backgroundColor: colors.board,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  filterOn: { backgroundColor: colors.accent },
  filterName: {
    fontFamily: fonts.pixelBold,
    fontSize: 14,
    letterSpacing: 1,
    color: colors.ink,
  },
  filterCount: {
    minWidth: 20,
    paddingHorizontal: 4,
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    lineHeight: 20,
    color: colors.board,
    textAlign: "center",
    backgroundColor: colors.ink,
  },
});
