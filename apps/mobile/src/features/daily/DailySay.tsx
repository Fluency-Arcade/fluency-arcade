import type { Round } from "@fluency-arcade/core/game/types";
import type { LanguageInfo } from "@fluency-arcade/core/packs/types";
import { Pressable, StyleSheet } from "react-native";
import { useTranslations } from "use-intl";

import { Speaker } from "@/features/sound/Speaker";
import { BORDER, colors } from "@/theme/theme";

import { useSayItems } from "./useSayItems";

/**
 * The speaker beside a daily quiz round's prompt (board Dl60APhone, QUIZ):
 * says it again with the device's voice, lit while it does. The round is
 * never said by itself, and the speaker shows only when a voice on the
 * device speaks the pack's language. Keyed by the round, so the round's end
 * cuts the saying off.
 */
export function DailySay({
  round,
  target,
}: {
  round: Round;
  target: LanguageInfo;
}) {
  const t = useTranslations();
  const { saying, canSay, sayOne } = useSayItems(
    [{ id: round.promptId, target: round.prompt.text }],
    target,
  );

  if (!canSay) {
    return null;
  }

  const lit = saying != null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("daily.hearAgain")}
      onPress={() => sayOne(round.promptId)}
      style={({ pressed }) => [styles.say, (lit || pressed) && styles.lit]}
    >
      <Speaker
        on
        color={colors.ink}
        waveColor={lit ? colors.ink : colors.accent}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  say: {
    alignItems: "center",
    justifyContent: "center",
    width: 44,
    height: 44,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
  },
  lit: { backgroundColor: colors.accent },
});
