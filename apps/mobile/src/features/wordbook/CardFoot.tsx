import { StyleSheet, View } from "react-native";

import { StatsKey } from "./StatsKey";

/** An opened row's footer, the web card's: its charts' key. */
export function CardFoot({
  chartKey,
}: {
  /** Whether BY GAME shows, whose charts the key reads. */
  chartKey: boolean;
}) {
  return <View style={styles.foot}>{chartKey && <StatsKey />}</View>;
}

const styles = StyleSheet.create({
  foot: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 16,
    rowGap: 8,
  },
});
