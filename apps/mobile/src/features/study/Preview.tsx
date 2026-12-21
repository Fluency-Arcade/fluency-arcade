import type { StudyChoice } from "@fluency-arcade/core/features/study/studyBoard";
import { langText, targetText } from "@fluency-arcade/core/game/types";
import { findItem } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { StyleSheet } from "react-native";

import { LangText } from "@/components/LangText";
import { colors } from "@/theme/theme";

/**
 * The first card's front, in its direction: the target word under target
 * → base, its meaning under base → target. Under BOTH the first card's way
 * is only dealt at START, so it shows both sides, the word over its
 * meaning.
 */
export function Preview({
  pack,
  id,
  choice,
}: {
  pack: LanguagePack;
  id: string;
  choice: StudyChoice;
}) {
  const item = findItem(pack, id);

  if (!item || (item.kind !== "word" && item.kind !== "phrase")) {
    return null;
  }

  const { target, base } = pack.meta;
  const word = <LangText t={targetText(target, item)} style={styles.word} />;
  const meaning = (
    <LangText
      t={langText(base, item.base[0] ?? "")}
      style={choice.direction === "both" ? styles.meaning : styles.word}
    />
  );

  switch (choice.direction) {
    case "toTarget":
      return meaning;
    case "toBase":
      return word;
    case "both":
      return (
        <>
          {word}
          {meaning}
        </>
      );
  }
}

const styles = StyleSheet.create({
  word: { fontSize: 34, color: colors.ink, textAlign: "center" },
  meaning: { fontSize: 18, color: colors.softInk, textAlign: "center" },
});
