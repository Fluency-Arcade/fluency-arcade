import { GAME_NAME } from "@fluency-arcade/core/config/game";
import {
  AndroidImportance,
  cancelAllScheduledNotificationsAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
} from "expo-notifications";
import { Platform } from "react-native";

import type { Reminders } from "./reminderMutation";

/** The Android channel the reminders arrive on; Settings lists it by its name. */
const CHANNEL = "daily-reminder";

/** Where a tapped reminder opens the app. */
export const REMINDER_URL = "/daily";

/**
 * Asks for permission to notify, only now, as NOTIFICATIONS is turned on:
 * true once it's granted. Asked again each time, so permission allowed in
 * Settings since counts; refused for good, it says false without a prompt.
 * Android shows its prompt only once the app has a channel.
 */
export async function allowReminders(channelName: string): Promise<boolean> {
  try {
    if (Platform.OS === "android") {
      await setNotificationChannelAsync(CHANNEL, {
        name: channelName,
        importance: AndroidImportance.DEFAULT,
      });
    }

    const now = await getPermissionsAsync();

    if (now.granted || !now.canAskAgain) {
      return now.granted;
    }

    return (await requestPermissionsAsync()).granted;
  } catch {
    // The prompt couldn't open: the switch stays off.
    return false;
  }
}

/**
 * Replaces every scheduled reminder with one at each of `times`: none
 * cancels them all. Each is named by its time, so scheduling the same one
 * twice replaces it instead of adding a second. Called only through
 * `reminderMutation`, which runs one at a time.
 */
export async function replaceReminders({
  times,
  body,
}: Reminders): Promise<void> {
  try {
    await cancelAllScheduledNotificationsAsync();
    await Promise.all(
      times.map((date) =>
        scheduleNotificationAsync({
          identifier: `${CHANNEL}-${date.toISOString()}`,
          content: { title: GAME_NAME, body, data: { url: REMINDER_URL } },
          trigger: {
            type: SchedulableTriggerInputTypes.DATE,
            date,
            channelId: CHANNEL,
          },
        }),
      ),
    );
  } catch {
    // Notifications are blocked: no reminder until the next change.
  }
}
