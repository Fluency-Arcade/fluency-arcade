import { type ReactNode, useState } from "react";
import { StyleSheet, View } from "react-native";

import { fitScale } from "./sceneLayout";

/**
 * Its children at their own size, shrunk to the width it has when they
 * would overflow it (a narrow phone's ticket), from the top centre; it
 * takes the shrunk height, so nothing below moves into a gap.
 */
export function FitWidth({ children }: { children: ReactNode }) {
  const [room, setRoom] = useState(0);
  const [natural, setNatural] = useState({ width: 0, height: 0 });
  const scale = fitScale(room, natural.width);

  return (
    <View
      style={[styles.room, scale < 1 && { height: natural.height * scale }]}
      onLayout={(e) => setRoom(e.nativeEvent.layout.width)}
    >
      <View
        // Layout is measured before the transform, so the scale never feeds back into it.
        // Never flattened away: becoming a native view when the scale arrives would move the answer field and drop its focus.
        collapsable={false}
        style={scale < 1 && { transform: [{ scale }], transformOrigin: "top" }}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;

          setNatural({ width, height });
        }}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  room: { alignSelf: "stretch", alignItems: "center" },
});
