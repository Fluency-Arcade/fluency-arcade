import {
  type InterfaceLang,
  playerLangOf,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { useLocales } from "expo-localization";

import { authClient } from "@/features/account/authClient";

/**
 * The **player language**: the account's I SPEAK, read from the session,
 * else the device's first preferred language with interface text, else
 * English. The device's list is read again when the player changes it.
 */
export function usePlayerLang(): InterfaceLang {
  const { data } = authClient.useSession();
  const locales = useLocales();

  return playerLangOf(
    data?.user.playerLang ?? null,
    locales.map((l) => l.languageCode),
  );
}
