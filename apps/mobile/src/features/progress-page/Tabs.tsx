import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/theme/theme";

/**
 * The Progress page's switches (round 73, option B's phone board): one tab
 * per option, the chosen one in teal. On the dark grid (the window switch)
 * the others are dark, in one row; on a white card (BREAKDOWN's) they are
 * white, edged in ink, two to a line, an odd last one across the line.
 */
export function Tabs<T extends string>({
  label,
  options,
  selected,
  onSelect,
  onCard = false,
}: {
  /** The switch's name, read out. */
  label: string;
  options: readonly { value: T; label: string }[];
  selected: T;
  onSelect: (value: T) => void;
  onCard?: boolean;
}) {
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      style={[styles.switch, onCard && styles.switchOnCard]}
    >
      {options.map((o) => {
        const on = o.value === selected;

        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onSelect(o.value)}
            style={[
              styles.option,
              onCard ? styles.optionOnCard : styles.optionOnGrid,
              on && styles.optionOn,
            ]}
          >
            <Text
              style={[
                styles.label,
                onCard && styles.labelOnCard,
                on && styles.labelOn,
              ]}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // The line colour shows between the options and round them.
  switch: {
    flexDirection: "row",
    gap: 3,
    backgroundColor: colors.line,
    borderWidth: 3,
    borderColor: colors.line,
  },
  switchOnCard: {
    flexWrap: "wrap",
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  option: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 40,
  },
  optionOnGrid: {
    flex: 1,
    paddingHorizontal: 8,
    backgroundColor: colors.screen,
  },
  // Half the line; a lone last one takes it all.
  optionOnCard: {
    flexBasis: "40%",
    flexGrow: 1,
    paddingHorizontal: 4,
    backgroundColor: colors.board,
  },
  optionOn: { backgroundColor: colors.player },
  label: {
    fontFamily: fonts.pixel,
    fontSize: 14,
    letterSpacing: 1,
    color: colors.board,
  },
  labelOnCard: { color: colors.ink },
  labelOn: { fontFamily: fonts.pixelBold, color: colors.ink },
});
