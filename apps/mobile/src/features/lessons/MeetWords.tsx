import type { PackShell, WordItem } from "@fluency-arcade/core/packs/types";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { useSayItems } from "@/features/daily/useSayItems";
import { lessonStyles } from "@/features/script/lessonStyles";
import { Speaker } from "@/features/sound/Speaker";
import { useAnswerSizes } from "@/lib/useAnswerSizes";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { lessonLayout, SHADOW } from "./lessonLayout";
import { WordRow } from "./WordRow";

/**
 * MEET 5 WORDS (the web's `MeetWords`): the lesson's words as rows, each
 * with its meanings, the pack's note for it where it has one, and a speaker;
 * PLAY ALL says the five in order; START, pinned under them, begins the
 * drill. With no voice for the language there are no speakers and no PLAY
 * ALL. Nothing is kept for this step.
 */
export function MeetWords({
  pack,
  words,
  notes,
  onStart,
}: {
  pack: PackShell;
  words: readonly WordItem[];
  /** The pack's notes, by word id. */
  notes: ReadonlyMap<string, string>;
  onStart: () => void;
}) {
  const t = useTranslations();
  const { slop } = useAnswerSizes();
  const { saying, canSay, sayOne, sayAll } = useSayItems(
    words,
    pack.meta.target,
  );

  return (
    <>
      <ScrollView
        style={lessonLayout.scroll}
        contentContainerStyle={lessonLayout.body}
      >
        <View style={styles.head}>
          <Text accessibilityRole="header" style={styles.heading}>
            {t("lessons.meet", { n: words.length })}
          </Text>
          {canSay && (
            <PixelButton
              variant="quiet"
              label={t("daily.learn.playAll")}
              icon={
                <Speaker on color={colors.board} waveColor={colors.accent} />
              }
              hitSlop={slop}
              onPress={sayAll}
              style={styles.playAll}
              labelStyle={styles.playAllLabel}
            />
          )}
        </View>
        <View accessibilityLabel={t("lessons.wordsLabel")} style={styles.list}>
          {words.map((word, i) => (
            <WordRow
              key={word.id}
              pack={pack}
              word={word}
              note={notes.get(word.id)}
              saying={saying === word.id}
              onSay={canSay ? () => sayOne(word.id) : undefined}
              last={i === words.length - 1}
            />
          ))}
        </View>
      </ScrollView>
      <View style={lessonLayout.foot}>
        <PixelButton
          label={t("lessons.start")}
          onPress={onStart}
          style={[lessonStyles.practise, styles.start]}
          labelStyle={lessonStyles.practiseLabel}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  // The heading and PLAY ALL share the row, each on two lines where its text is long.
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    minHeight: 44,
    marginRight: SHADOW,
  },
  heading: {
    flex: 1,
    fontFamily: fonts.pixelBold,
    fontSize: 14,
    letterSpacing: 2,
    color: colors.board,
  },
  playAll: { maxWidth: "56%", paddingHorizontal: 10 },
  playAllLabel: { flexShrink: 1, fontSize: 13, letterSpacing: 1 },
  list: {
    // Room for the panel's shadow.
    marginRight: SHADOW,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(8),
  },
  start: { minWidth: 150 },
});
