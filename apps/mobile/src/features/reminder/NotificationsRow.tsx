import { StyleSheet, Switch, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { useSettings } from "@/features/settings/SettingsProvider";
import { useInFlight } from "@/lib/useInFlight";
import { colors, fonts } from "@/theme/theme";

import { allowReminders } from "./dailyReminder";

/**
 * The account page's NOTIFICATIONS (round 50, option A3): React Native's own
 * switch in our colours turns the daily reminder on or off. Turning it on
 * asks for permission then and only then; refused, it just stays off.
 */
export function NotificationsRow() {
  const t = useTranslations();
  const { reminder, setReminderOn } = useSettings();
  const { start, stop } = useInFlight<true>();

  const change = async (on: boolean) => {
    if (!on) {
      setReminderOn(false);

      return;
    }

    if (!start(true)) {
      return;
    }

    const allowed = await allowReminders(t("account.reminder.channel"));

    stop();

    if (allowed) {
      setReminderOn(true);
    }
  };

  return (
    <View style={styles.row}>
      <Text style={styles.name}>{t("account.reminder.title")}</Text>
      <Switch
        accessibilityLabel={t("account.reminder.title")}
        value={reminder === "on"}
        onValueChange={(on) => void change(on)}
        trackColor={{ false: colors.line, true: colors.accent }}
        ios_backgroundColor={colors.line}
        thumbColor={colors.ink}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    minHeight: 44,
  },
  name: {
    flexShrink: 1,
    fontFamily: fonts.pixel,
    fontSize: 12,
    letterSpacing: 3,
    color: colors.muted,
  },
});
