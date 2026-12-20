"use server";

import { isInterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { readChosenPack } from "@/features/language/server/chosenPack";
import { courseLang } from "@/i18n/interfaceLang";

import { currentUserId } from "../../../server/auth";
import { USER_TAG } from "../../../server/data/user";
import { getDb } from "../../../server/db";
import { user } from "../../../server/schema";

/**
 * I SPEAK's SAVE: the signed-in account's player language (#1059). Once
 * saved, the account read with each page updates at once; if the chosen
 * course isn't for the new language, the player goes to the language step
 * to pick one. False for a guest or a value that isn't an interface
 * language.
 */
export async function changePlayerLang(input: unknown): Promise<boolean> {
  const userId = await currentUserId();

  if (!userId || !isInterfaceLang(input)) {
    return false;
  }

  await getDb()
    .update(user)
    .set({ playerLang: input })
    .where(eq(user.id, userId));
  updateTag(USER_TAG);

  if (courseLang(await readChosenPack()) !== input) {
    redirect("/language");
  }

  return true;
}
