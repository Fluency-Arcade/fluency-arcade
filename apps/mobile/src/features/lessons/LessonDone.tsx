import { CROSS_ROWS, TICK_ROWS } from "@fluency-arcade/core/config/pixelArt";
import {
  type LessonState,
  missedWords,
} from "@fluency-arcade/core/features/lessons/lessonDrill";
import {
  langText,
  mainMeaning,
  targetText,
} from "@fluency-arcade/core/game/types";
import type { PackShell, WordItem } from "@fluency-arcade/core/packs/types";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { PixelArt } from "@/components/ui/PixelArt";
import { PixelButton } from "@/components/ui/PixelButton";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { lessonLayout } from "./lessonLayout";

/**
 * LESSON DONE (the web's `LessonDone` at phone size): the five words as
 * rows, each with its meaning and a teal tick, or a red cross for a word
 * missed either way round. NEXT LESSON opens the topic's next lesson; on its
 * `last` it reads ALL TOPICS and goes to the topics screen. AGAIN replays
 * this one from MEET 5 WORDS.
 */
export function LessonDone({
  state,
  pack,
  words,
  last,
  onAgain,
  onNext,
}: {
  state: LessonState;
  pack: PackShell;
  words: readonly WordItem[];
  last: boolean;
  onAgain: () => void;
  onNext: () => void;
}) {
  const t = useTranslations();
  const missed = missedWords(state);

  return (
    <>
      <ScrollView
        style={lessonLayout.scroll}
        contentContainerStyle={lessonLayout.body}
      >
        <View style={lessonLayout.board}>
          <Text accessibilityRole="header" style={styles.heading}>
            {t("lessons.done")}
          </Text>
          <View style={styles.words}>
            {words.map((word) => (
              <DoneWord
                key={word.id}
                pack={pack}
                word={word}
                missed={missed.has(word.id)}
              />
            ))}
          </View>
        </View>
      </ScrollView>
      <View style={lessonLayout.foot}>
        <PixelButton
          variant="quiet"
          label={t("script.again")}
          onPress={onAgain}
          style={styles.again}
        />
        <PixelButton
          label={t(last ? "lessons.allTopics" : "lessons.next")}
          onPress={onNext}
          style={styles.next}
          labelStyle={styles.nextLabel}
        />
      </View>
    </>
  );
}

/** One of the lesson's words: the word, its main meaning, and its tick or cross at the end. */
function DoneWord({
  pack,
  word,
  missed,
}: {
  pack: PackShell;
  word: WordItem;
  missed: boolean;
}) {
  const t = useTranslations();
  const { target, base } = pack.meta;

  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <LangText t={targetText(target, word)} style={styles.word} />
        <LangText
          t={langText(base, mainMeaning(word))}
          style={styles.meaning}
        />
      </View>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={t(
          missed ? "lessons.markMissed" : "lessons.markRight",
          { word: word.target },
        )}
      >
        <PixelArt
          rows={missed ? CROSS_ROWS : TICK_ROWS}
          px={2}
          color={missed ? colors.wrongInk : colors.playerInk}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontFamily: fonts.pixelBold,
    fontSize: 24,
    letterSpacing: 3,
    color: colors.playerInk,
    textAlign: "center",
  },
  words: { alignSelf: "stretch", gap: 8, paddingRight: 4 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: colors.white,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(4),
  },
  // The meaning beside the word, or under it where the two don't fit.
  text: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 10,
    rowGap: 2,
  },
  word: { fontSize: 19, color: colors.ink },
  meaning: { fontSize: 14, color: colors.muted },
  again: { minHeight: 52, paddingHorizontal: 12 },
  next: { flex: 1, minHeight: 52, paddingHorizontal: 10 },
  nextLabel: { fontSize: 16, letterSpacing: 1, textAlign: "center" },
});
