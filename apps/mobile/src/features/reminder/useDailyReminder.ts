import { useQuery } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { useTranslations } from "use-intl";

import { dailyQuery } from "@/features/daily/dailyStatus";
import { useSettings } from "@/features/settings/SettingsProvider";

import { REMINDER_URL, replaceReminders } from "./dailyReminder";
import { reminderTimes } from "./reminderTimes";

/**
 * Keeps the daily reminders scheduled while a signed-in player has
 * NOTIFICATIONS on, and none otherwise. They are re-scheduled each time the
 * day's status is read: as the app comes to the front (TanStack Query's
 * focus) and after a daily run is recorded, so today's is dropped once the
 * daily is done. A daily played on the web counts once the app is opened.
 * A tapped reminder opens the daily, from a cold start too.
 */
export function useDailyReminder(signedIn: boolean) {
  const t = useTranslations();
  const router = useRouter();
  const { packId, reminder } = useSettings();
  const on = signedIn && reminder === "on" && packId != null;
  const { data, dataUpdatedAt, isPending } = useQuery({
    ...dailyQuery(packId ?? ""),
    enabled: on,
  });
  const doneToday = data?.status.doneToday ?? false;
  const body = t("account.reminder.body");

  useEffect(() => {
    // Waits for the day's status; a failed read schedules today's too.
    if (on && isPending) {
      return;
    }

    void replaceReminders(on ? reminderTimes(new Date(), doneToday) : [], body);
  }, [on, isPending, doneToday, dataUpdatedAt, body]);

  // Expo Router's pattern for a tapped notification, once signed in so the
  // daily is there to open.
  useEffect(() => {
    if (!signedIn) {
      return;
    }

    const open = (notification: Notifications.Notification) => {
      if (notification.request.content.data?.url === REMINDER_URL) {
        router.push(REMINDER_URL);
      }

      Notifications.clearLastNotificationResponse();
    };
    const last = Notifications.getLastNotificationResponse();

    if (last) {
      open(last.notification);
    }

    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => open(response.notification),
    );

    return () => subscription.remove();
  }, [signedIn, router]);
}
