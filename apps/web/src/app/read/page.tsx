import { askedScript } from "@fluency-arcade/core/features/level-check/levelCheck";
import { toneSyllables } from "@fluency-arcade/core/features/script/tones";
import {
  getPackShell,
  hasScriptLesson,
  loadPack,
  loadScriptLetters,
  loadScriptTones,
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
 * with no lesson goes to `/`. A lesson with tones also reads the pack's
 * words, for the syllables its tone drill plays (#1045). `?from=retake` (a FIND MY LEVEL retake) sends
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

  const [letters, tones, { from }] = await Promise.all([
    loadScriptLetters(packId),
    loadScriptTones(packId),
    searchParams,
  ]);
  const syllables =
    tones.tones.length > 0
      ? toneSyllables((await loadPack(packId)).words, tones)
      : [];

  return (
    <ScriptLesson
      pack={pack}
      script={script}
      letters={letters}
      tones={tones.tones}
      syllables={syllables}
      leave={from === "retake" ? "/arcade" : "/"}
    />
  );
}
