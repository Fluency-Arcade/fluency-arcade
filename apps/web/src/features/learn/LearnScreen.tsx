import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";
import type { PackShell } from "@fluency-arcade/core/packs/types";

import type { LearnContent } from "@/features/learn/learnPage";
import { getShellTranslations } from "@/i18n/shellTranslations";

import { Brand } from "../../components/Brand";
import { packVars } from "../../components/packVars";
import { LearnArcade } from "./LearnArcade";
import { LearnFooter } from "./LearnFooter";
import { LearnGames } from "./LearnGames";
import { LearnGrammar } from "./LearnGrammar";
import { LearnHero } from "./LearnHero";
import { LearnPlay } from "./LearnPlay";
import { LearnWords } from "./LearnWords";

import l from "./learn.module.css";

/**
 * A language pack's public page (`/learn/korean`; board round 28, option A
 * Hero): the language's own name, what the pack holds, one card per
 * minigame with a real item, a link to each of its arcade games' pages
 * (#895), words by difficulty, grammar points, and PLAY.
 * Rendered on the server; everything on it comes from the pack.
 */
export async function LearnScreen({
  packId,
  pack,
  content,
  arcade,
}: {
  packId: string;
  pack: PackShell;
  content: LearnContent;
  arcade: readonly ArcadeGame[];
}) {
  const t = await getShellTranslations();

  return (
    <div className={l.page} style={packVars(pack)}>
      <header className={l.bar}>
        <Brand place="publicPage" />
        <span className={l.free}>{t("learn.free")}</span>
      </header>

      <main className={l.main}>
        <LearnHero packId={packId} pack={pack} counts={content.counts} />
        <LearnGames games={content.games} />
        <LearnArcade language={pack.meta.target.name} games={arcade} />
        <LearnWords difficulties={content.difficulties} />
        <LearnGrammar
          packId={packId}
          grammar={content.grammar}
          count={content.counts.grammar}
        />
        <div className={l.closing}>
          <LearnPlay packId={packId} size="closing" />
        </div>
      </main>

      <LearnFooter packId={packId} pack={pack} />
    </div>
  );
}
