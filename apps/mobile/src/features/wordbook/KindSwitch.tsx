import {
  BOOK_KINDS,
  type BookKind,
} from "@fluency-arcade/core/features/wordbook/bookKinds";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { ToggleRow } from "@/components/ui/ToggleRow";

import type { GroupJump } from "./useGroupJump";

/**
 * WORDS / PHRASES at the top of the panel (#1048), as the web's switch:
 * the chosen kind gold. PHRASES is greyed while a topic is set (`phrasesOff`),
 * as only words carry topics. Without `onKind`, the skeleton's: WORDS, as
 * every visit starts, and nothing to press.
 */
export function KindSwitch({
  kind = BOOK_KINDS[0],
  phrasesOff = false,
  onKind,
  viewRef,
}: {
  kind?: BookKind;
  phrasesOff?: boolean;
  onKind?: (kind: BookKind) => void;
  /** Where a PROGRESS count that switches the kind scrolls to. */
  viewRef?: GroupJump["listRef"];
}) {
  const t = useTranslations();

  return (
    <View
      ref={viewRef}
      // A native view, so a PROGRESS count can measure it: Android flattens a plain wrapper.
      collapsable={false}
      pointerEvents={onKind ? "auto" : "none"}
      style={styles.kinds}
    >
      <ToggleRow
        label={t("wordbook.kindsLabel")}
        options={BOOK_KINDS.map((k) => ({
          value: k,
          label: t(`wordbook.kinds.${k}`),
          off: k === "phrases" && phrasesOff,
        }))}
        value={kind}
        onChange={(k) => onKind?.(k)}
        onBoard
      />
    </View>
  );
}

const styles = StyleSheet.create({
  kinds: { paddingHorizontal: 12, paddingTop: 12 },
});
