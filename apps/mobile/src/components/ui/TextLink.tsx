import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
} from "react-native";

import { colors, fonts } from "@/theme/theme";

/** A plain underlined link in the words font, tall enough to tap, as in the email sign-in. `labelStyle` sets its size and colour where they differ, as on the web. */
export function TextLink({
  label,
  onPress,
  labelStyle,
}: {
  label: string;
  onPress: () => void;
  labelStyle?: StyleProp<TextStyle>;
}) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={styles.link}>
      <Text style={[styles.label, labelStyle]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { justifyContent: "center", minHeight: 44, paddingHorizontal: 6 },
  label: {
    fontFamily: fonts.words,
    fontSize: 17,
    color: colors.ink,
    textDecorationLine: "underline",
  },
});
