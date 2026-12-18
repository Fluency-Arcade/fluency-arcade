import { PRACTICE_MIN_MISSED } from "@fluency-arcade/core/config/game";
import { exerciseOpen } from "@fluency-arcade/core/features/study/studyExercises";
import { modeName } from "@fluency-arcade/core/game/modeName";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslations } from "use-intl";

import { PixelArt } from "@/components/ui/PixelArt";
import { menuStyles } from "@/features/account/menuStyles";
import { BORDER, colors, pixelShadow } from "@/theme/theme";

import { EXERCISE_ROWS } from "./DeckArt";
import { APP_EXERCISES, type AppExercise } from "./studyDrill";

/** Where a deck's STUDY sits on screen, measured when its ▾ is pressed. */
export type Anchor = { x: number; y: number; h: number };

/** The list's width, its gap from STUDY, its rows' height and gap, and its padding. */
const LIST_WIDTH = 268;
const DROP = 10;
const ROW = 44;
const ROW_GAP = 6;
const PAD = 10;
const SHADOW = 8;
/** The room the list takes above STUDY: its rows, gaps, padding, frame, shadow and gap. */
const LIST_ROOM =
  APP_EXERCISES.length * ROW +
  (APP_EXERCISES.length - 1) * ROW_GAP +
  2 * (PAD + BORDER) +
  SHADOW +
  DROP;

/**
 * A deck's exercise list as the account menu opens (`at`, null while
 * closed): over the deck above STUDY, below it when there is no room, so
 * nothing on the shelf moves. Tapping outside it or the device's back
 * closes it.
 */
export function ExerciseMenu({
  at,
  words,
  played,
  onPick,
  onClose,
}: {
  at: Anchor | null;
  words: number | null;
  played: AppExercise;
  onPick: (exercise: AppExercise) => void;
  onClose: () => void;
}) {
  const t = useTranslations();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      transparent
      visible={at != null}
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable
        accessibilityLabel={t("title.close")}
        onPress={onClose}
        style={StyleSheet.absoluteFill}
      />
      {at != null && (
        <View
          accessibilityViewIsModal
          style={[
            styles.menu,
            { left: at.x },
            at.y >= insets.top + LIST_ROOM
              ? { bottom: height - at.y + DROP }
              : { top: at.y + at.h + DROP },
          ]}
        >
          <ExerciseList words={words} played={played} onPick={onPick} />
        </View>
      )}
    </Modal>
  );
}

/**
 * A deck's exercise list (board Ex67CMenuPhone), as radios: each study
 * exercise with its glyph, the one STUDY plays marked. A drill the deck
 * has too few words for (`words`, null while the shelf is read) is
 * disabled, and its name read out says why.
 */
function ExerciseList({
  words,
  played,
  onPick,
}: {
  words: number | null;
  played: AppExercise;
  onPick: (exercise: AppExercise) => void;
}) {
  const t = useTranslations();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t("study.chooseExercise")}
      style={styles.group}
    >
      {APP_EXERCISES.map((exercise) => {
        const name = modeName(t, exercise).toUpperCase();
        const on = exerciseOpen(exercise, words);
        const checked = exercise === played;

        return (
          <Pressable
            key={exercise}
            accessibilityRole="radio"
            accessibilityState={{ checked, disabled: !on }}
            accessibilityLabel={
              on
                ? name
                : t("study.exerciseOffAria", {
                    exercise: name,
                    n: words ?? 0,
                    need: PRACTICE_MIN_MISSED,
                  })
            }
            disabled={!on}
            onPress={() => onPick(exercise)}
            style={[
              menuStyles.row,
              styles.row,
              checked && styles.checked,
              !on && styles.off,
            ]}
          >
            <PixelArt
              rows={EXERCISE_ROWS[exercise]}
              px={2}
              color={on ? colors.ink : colors.muted}
            />
            <Text
              style={[
                menuStyles.rowName,
                menuStyles.grow,
                styles.name,
                !on && styles.offName,
              ]}
            >
              {name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // The account menu's frame.
  menu: {
    position: "absolute",
    width: LIST_WIDTH,
    padding: PAD,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(SHADOW),
  },
  group: { gap: ROW_GAP },
  // Each exercise a small white block, as on the board.
  row: {
    minHeight: ROW,
    paddingHorizontal: 12,
    backgroundColor: colors.white,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(4),
  },
  checked: { backgroundColor: colors.accent },
  off: {
    backgroundColor: colors.track,
    borderColor: colors.line,
    boxShadow: "none",
  },
  name: { fontSize: 14 },
  offName: { color: colors.muted },
});
