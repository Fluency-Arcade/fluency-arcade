import {
  type InterfaceLang,
  playerLang,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { headers } from "next/headers";

import type { AccountUser } from "@/server/data/user";

import "server-only";

/**
 * The **player language** for this request: the account's I SPEAK, else the
 * browser's `Accept-Language`. A request read, so it sits behind a page's
 * `<Suspense>`.
 */
export async function readPlayerLang(
  user: AccountUser | null,
): Promise<InterfaceLang> {
  return playerLang(
    user?.savedLang ?? null,
    (await headers()).get("accept-language"),
  );
}
