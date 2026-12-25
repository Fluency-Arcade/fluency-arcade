import { ROAD_SIGNS_ID } from "@fluency-arcade/core/config/game";
import { sampleSign } from "@fluency-arcade/core/features/road-signs/signRounds";
import { getPackShell } from "@fluency-arcade/core/packs/index";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { siteCopy } from "@/config/site";
import {
  learnGameAlternates,
  learnGameFor,
  learnGameParams,
  learnGamePath,
  penSample,
  soupSamples,
  ticketSamples,
} from "@/features/learn/learnGamePage";
import { LearnGameScreen } from "@/features/learn/LearnGameScreen";
import { learnContent, learnLang } from "@/features/learn/learnPage";
import { LearnPen } from "@/features/learn/LearnPen";
import { learnShellParams } from "@/features/learn/learnShellParams";
import { LearnSigns } from "@/features/learn/LearnSigns";
import { LearnSoup } from "@/features/learn/LearnSoup";
import { LearnTickets } from "@/features/learn/LearnTickets";
import { LearnWords } from "@/features/learn/LearnWords";
import { learnGameMetadata } from "@/lib/seo";

type Params = PageProps<"/[lang]/learn/[language]/[game]">["params"];

/** One static page per pack and game it deals, built at build time; any other pair is a 404 (`pageFor`). */
export async function generateStaticParams() {
  return learnShellParams(await learnGameParams());
}

/** The pack and game this page's slugs name; a 404 for a pair with no page. */
async function pageFor(params: Params) {
  const { language, game } = await params;
  const found = await learnGameFor(language, game);

  if (!found) {
    notFound();
  }

  return found;
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/learn/[language]/[game]">): Promise<Metadata> {
  const { pack, game } = await pageFor(params);
  const { meta } = pack;

  return learnGameMetadata(
    await siteCopy(learnLang(meta)),
    meta.target.name,
    game,
    {
      path: learnGamePath(meta, game),
      languages: await learnGameAlternates(meta, game),
    },
  );
}

/**
 * A language game page (`/learn/korean/dance-off`, #895), for search: one
 * ARCADE game in one language, built at build time from the pack; no
 * session. Read in a Suspense hole for a static shell, as `/learn/[language]`.
 */
export default function LearnGamePage({
  params,
}: PageProps<"/[lang]/learn/[language]/[game]">) {
  return (
    <Suspense>
      <LearnGame params={params} />
    </Suspense>
  );
}

async function LearnGame({ params }: { params: Params }) {
  const { pack, game } = await pageFor(params);
  const id = pack.meta.id;
  const lang = learnLang(pack.meta);
  const pen = game === "red-pen" ? penSample(pack) : null;

  return (
    <LearnGameScreen
      packId={id}
      pack={getPackShell(id)}
      game={game}
      sample={
        game === "numbers" ? (
          <LearnTickets lang={lang} samples={ticketSamples(pack)} />
        ) : game === "letter-soup" ? (
          <LearnSoup lang={lang} samples={soupSamples(pack)} />
        ) : pen ? (
          <LearnPen lang={lang} sample={pen} />
        ) : game === ROAD_SIGNS_ID ? (
          <LearnSigns lang={lang} sample={sampleSign(pack)} />
        ) : (
          <LearnWords
            lang={lang}
            difficulties={learnContent(pack).difficulties}
          />
        )
      }
    />
  );
}
