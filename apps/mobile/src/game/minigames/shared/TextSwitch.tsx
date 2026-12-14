import { RACE_TEXTS } from "@fluency-arcade/core/config/game";
import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";

import { ToggleRow } from "@/components/ui/ToggleRow";

/** The WORDS / SENTENCES switch over START, as Typing race and Listening show it. */
export function TextSwitch({
  label,
  value,
  onChange,
}: {
  /** The switch's name, for screen readers. */
  label: string;
  value: RaceText;
  onChange: (text: RaceText) => void;
}) {
  const t = useTranslations();

  return (
    <View style={styles.text}>
      <ToggleRow
        onBoard
        label={label}
        options={RACE_TEXTS.map((text) => ({
          value: text,
          label: t(`race.texts.${text}`),
        }))}
        value={value}
        onChange={onChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({ text: { width: 260 } });
