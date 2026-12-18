import type { PackShell } from "@fluency-arcade/core/packs/types";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { AreaHeader } from "@/components/AreaHeader";
import { PixelArt } from "@/components/ui/PixelArt";
import { useSettings } from "@/features/settings/SettingsProvider";
import { colors, fonts } from "@/theme/theme";

import { CHEVRON_ROWS } from "./DeckArt";
import { DueDeck, NewDeck, SceneDeck } from "./Decks";
import { DirectionSwitch } from "./DirectionSwitch";
import type { AppExercise, AppStudySet } from "./studyDrill";
import { studyShelfQuery } from "./studyQueries";

/** A story mode scene's deck, when study mode was opened from the scene: its name and how many words it deals. */
export type LinkedScene = { id: string; name: string; words: number };

/**
 * The deck shelf (board St58APhone): CHOOSE A DECK with the direction
 * switch and WORDBOOK, then DUE and NEW WORDS, and the scene's deck when
 * study mode was opened from one. While the shelf is read the decks stand
 * in their places with their names and STUDY, the counts waiting, so
 * nothing moves when they arrive; if they can't be read the bars go and
 * the error shows, and STUDY still deals. `busy` while a session is dealt or the
 * last one is still being sent.
 */
export function Shelf({
  pack,
  scene,
  busy,
  failed,
  onStudy,
}: {
  pack: PackShell;
  scene: LinkedScene | null;
  busy: boolean;
  failed: boolean;
  onStudy: (set: AppStudySet, exercise: AppExercise) => void;
}) {
  const t = useTranslations();
  const router = useRouter();
  const { studyDirection } = useSettings();
  const { data: shelf, isError } = useQuery(studyShelfQuery(pack.meta.id));
  const due = shelf?.due[studyDirection] ?? null;

  return (
    <>
      <AreaHeader title={t("study.title")} strip={colors.player} />
      <ScrollView contentContainerStyle={styles.body}>
        <Text accessibilityRole="header" style={styles.chooseDeck}>
          {t("study.chooseDeck")}
        </Text>
        <View style={styles.direction}>
          <Text style={styles.label}>{t("study.cards")}</Text>
          <DirectionSwitch pack={pack} />
        </View>
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push("/wordbook")}
          style={({ pressed }) => [styles.wordbook, pressed && styles.pressed]}
        >
          <Text style={styles.wordbookText}>{t("study.wordbook")}</Text>
          <PixelArt rows={CHEVRON_ROWS} px={2} color={colors.board} />
        </Pressable>
        {(failed || isError) && (
          <Text accessibilityRole="alert" style={styles.failed}>
            {t("study.loadFailed")}
          </Text>
        )}
        <DueDeck
          deck={due}
          answerMs={shelf?.answerMs ?? null}
          waiting={!isError}
          busy={busy}
          onStudy={(exercise) => onStudy("due", exercise)}
        />
        <NewDeck
          counts={shelf?.newWords ?? null}
          first={due !== null && due.due.length === 0}
          waiting={!isError}
          busy={busy}
          onStudy={(exercise) => onStudy("new", exercise)}
        />
        {scene && (
          <SceneDeck
            scene={scene}
            busy={busy}
            onStudy={(exercise) => onStudy("scene", exercise)}
          />
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  body: { gap: 22, paddingTop: 22, paddingRight: 8, paddingBottom: 16 },
  chooseDeck: {
    fontFamily: fonts.pixelBold,
    fontSize: 15,
    letterSpacing: 3,
    color: colors.board,
  },
  direction: { flexDirection: "row", alignItems: "center", gap: 12 },
  label: {
    fontFamily: fonts.pixel,
    fontSize: 12,
    letterSpacing: 2,
    color: colors.line,
  },
  wordbook: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 14,
    borderWidth: 3,
    borderColor: colors.line,
  },
  pressed: { backgroundColor: colors.tile },
  wordbookText: {
    fontFamily: fonts.pixel,
    fontSize: 13,
    letterSpacing: 2,
    color: colors.board,
  },
  failed: { fontFamily: fonts.words, fontSize: 16, color: colors.rival },
});
