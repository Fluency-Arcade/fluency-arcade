"use server";

import { courseLang } from "@fluency-arcade/core/i18n/courseLang";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { readChosenPack } from "@/features/language/server/chosenPack";

import { currentUserId } from "../../../server/auth";
import { USER_TAG } from "../../../server/data/user";
import { changePlayerLangOf } from "./playerLangChange";

/**
 * I SPEAK's SAVE: the signed-in account's player language (#1059). Once
 * saved, the account read with each page updates at once; if the chosen
 * course isn't for the new language, the player goes to the language step
 * to pick one. False for a guest or a value that isn't an interface
 * language.
 */
export async function changePlayerLang(input: unknown): Promise<boolean> {
  const userId = await currentUserId();

  if (!userId || !(await changePlayerLangOf(userId, input))) {
    return false;
  }

  updateTag(USER_TAG);

  if (courseLang(await readChosenPack()) !== input) {
    redirect("/language");
  }

  return true;
}
