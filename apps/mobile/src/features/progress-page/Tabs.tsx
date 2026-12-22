import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/theme/theme";

/**
 * The Progress page's switches (boards Pg53D and Pg53DTable): one tab per
 * option, the chosen one in teal. On the dark grid (the window switch) the
 * others are dark; on a white card (BREAKDOWN's) they are white, edged in
 * ink, and a row too narrow for every option wraps, each line filled.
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
  // As wide as its name needs, the line's room shared out.
  optionOnCard: {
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
