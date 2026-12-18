import { getPackShell } from "@fluency-arcade/core/packs/index";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { siteCopy } from "@/config/site";
import {
  learnGameFor,
  learnGameParams,
  learnGamePath,
  ticketSamples,
} from "@/features/learn/learnGamePage";
import { LearnGameScreen } from "@/features/learn/LearnGameScreen";
import { learnContent } from "@/features/learn/learnPage";
import { LearnTickets } from "@/features/learn/LearnTickets";
import { LearnWords } from "@/features/learn/LearnWords";
import { learnGameMetadata } from "@/lib/seo";

type Params = PageProps<"/learn/[language]/[game]">["params"];

/** One static page per pack and game it deals, built at build time; any other pair is a 404 (`pageFor`). */
export function generateStaticParams() {
  return learnGameParams();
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
}: PageProps<"/learn/[language]/[game]">): Promise<Metadata> {
  const { pack, game } = await pageFor(params);
  const { name } = pack.meta.target;

  return learnGameMetadata(
    await siteCopy(),
    name,
    game,
    learnGamePath(name, game),
  );
}

/**
 * A language game page (`/learn/korean/dance-off`, #895), for search: one
 * ARCADE game in one language, built at build time from the pack; no
 * session. Read in a Suspense hole for a static shell, as `/learn/[language]`.
 */
export default function LearnGamePage({
  params,
}: PageProps<"/learn/[language]/[game]">) {
  return (
    <Suspense>
      <LearnGame params={params} />
    </Suspense>
  );
}

async function LearnGame({ params }: { params: Params }) {
  const { pack, game } = await pageFor(params);
  const id = pack.meta.id;

  return (
    <LearnGameScreen
      packId={id}
      pack={getPackShell(id)}
      game={game}
      sample={
        game === "numbers" ? (
          <LearnTickets samples={ticketSamples(pack)} />
        ) : (
          <LearnWords difficulties={learnContent(pack).difficulties} />
        )
      }
    />
  );
}
