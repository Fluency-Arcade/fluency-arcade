import { askedScript } from "@fluency-arcade/core/features/level-check/levelCheck";
import {
  getPackShell,
  hasScriptLesson,
  loadScriptLetters,
} from "@fluency-arcade/core/packs/index";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { shownPackId } from "@/features/language/packCookie";
import { readChosenPack } from "@/features/language/server/chosenPack";
import { ScriptLesson } from "@/features/script-lesson/ScriptLesson";
import { ScriptLessonSkeleton } from "@/features/script-lesson/ScriptLessonSkeleton";
import { getShellTranslations } from "@/i18n/shellTranslations";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getShellTranslations();

  return { title: t("script.pageTitle"), robots: { index: false } };
}

/**
 * The script lesson (#995), opened by NOT YET on the level check. The shell
 * is static, BACK and SKIP only (the pack decides the rest, #1044); the
 * lesson streams in once the chosen pack is read, and a pack
 * with no lesson goes to `/`. `?from=retake` (a FIND MY LEVEL retake) sends
 * BACK, SKIP and PLAY to the ARCADE page, else they go to `/`.
 */
export default function ReadPage({ searchParams }: PageProps<"/read">) {
  return (
    <Suspense fallback={<ScriptLessonSkeleton />}>
      <Lesson searchParams={searchParams} />
    </Suspense>
  );
}

async function Lesson({
  searchParams,
}: Pick<PageProps<"/read">, "searchParams">) {
  const packId = shownPackId(await readChosenPack());
  const pack = getPackShell(packId);
  const script = askedScript(pack);

  if (!script || !hasScriptLesson(packId)) {
    redirect("/");
  }

  const [letters, { from }] = await Promise.all([
    loadScriptLetters(packId),
    searchParams,
  ]);

  return (
    <ScriptLesson
      pack={pack}
      script={script}
      letters={letters}
      leave={from === "retake" ? "/arcade" : "/"}
    />
  );
}
