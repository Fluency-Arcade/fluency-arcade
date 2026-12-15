"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { LEVEL_CHECK_COOKIE } from "@/features/level-check/levelCheckCookie";

/** How long the cookie is kept: a year, like the pack's. */
const YEAR_S = 365 * 24 * 60 * 60;

/** Where the check came from: `/`'s first visit, or a retake from the Single player area. */
const placeSchema = z.enum(["first", "retake"]);

/**
 * SKIP and the end of the level check: remembers in the `wd-level-check`
 * cookie that this browser has had it, then opens the hub, or the Single
 * player area after a retake. The browser never reads it, so it is
 * HttpOnly; setting it twice changes nothing.
 */
export async function finishLevelCheck(place: unknown): Promise<never> {
  const parsed = placeSchema.parse(place);

  (await cookies()).set(LEVEL_CHECK_COOKIE, "1", {
    maxAge: YEAR_S,
    path: "/",
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
  redirect(parsed === "first" ? "/" : "/arcade");
}
