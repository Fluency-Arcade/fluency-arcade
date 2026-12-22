import { useMutation, useQuery } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { useTranslations } from "use-intl";

import { dailyQuery } from "@/features/daily/dailyStatus";
import { useSettings } from "@/features/settings/SettingsProvider";

import { REMINDER_URL, replaceReminders } from "./dailyReminder";
import { reminderMutation } from "./reminderMutation";
import { reminderTimes } from "./reminderTimes";

/**
 * Keeps the daily reminders scheduled while a signed-in player has
 * NOTIFICATIONS on, and none otherwise. They are re-scheduled each time the
 * day's status is read: as the app comes to the front (TanStack Query's
 * focus) and after a daily run is recorded, so the reminder for a daily is
 * dropped once it is done. A daily played on the web counts once the app is opened.
 * A tapped reminder opens the daily, from a cold start too. However the
 * session ends, NOTIFICATIONS goes off, so the next account on the phone
 * starts without it; `session` is "unknown" while it can't be read.
 */
export function useDailyReminder(session: "in" | "out" | "unknown") {
  const t = useTranslations();
  const router = useRouter();
  const { packId, reminder, setReminderOn } = useSettings();
  const signedIn = session === "in";
  const on = signedIn && reminder === "on" && packId != null;
  const { data, dataUpdatedAt } = useQuery({
    ...dailyQuery(packId ?? ""),
    enabled: on,
  });
  const { mutate: replace } = useMutation(reminderMutation(replaceReminders));
  const hasRead = data !== undefined;
  const doneDay = data?.status.doneToday ? data.status.day : null;
  const body = t("account.reminder.body");

  useEffect(() => {
    // The reminders already scheduled stay until the session and the day's
    // status have been read: opening the app offline neither loses them nor
    // puts back the one for a daily already done. Turned on, they come from the
    // last status read, not after the read under way, which can hang.
    if (session === "unknown" || (on && !hasRead)) {
      return;
    }

    replace({ times: on ? reminderTimes(new Date(), doneDay) : [], body });
  }, [session, on, hasRead, dataUpdatedAt, doneDay, body, replace]);

  useEffect(() => {
    if (session === "out" && reminder === "on") {
      setReminderOn(false);
    }
  }, [session, reminder, setReminderOn]);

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
