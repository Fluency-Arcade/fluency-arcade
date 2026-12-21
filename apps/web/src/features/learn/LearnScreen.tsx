import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import { getTranslations } from "next-intl/server";

import { type LearnContent, learnLang } from "@/features/learn/learnPage";
import { InterfaceText } from "@/i18n/InterfaceText";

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
 * Rendered on the server; everything on it comes from the pack, in its
 * base language.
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
  const lang = learnLang(pack.meta);
  const t = await getTranslations({ locale: lang });

  return (
    <InterfaceText lang={lang}>
      <div className={l.page} style={packVars(pack)}>
        <header className={l.bar}>
          <Brand place="publicPage" locale={lang} />
          <span className={l.free}>{t("learn.free")}</span>
        </header>

        <main className={l.main}>
          <LearnHero
            lang={lang}
            packId={packId}
            pack={pack}
            counts={content.counts}
          />
          <LearnGames lang={lang} games={content.games} />
          <LearnArcade lang={lang} course={pack.meta} games={arcade} />
          <LearnWords lang={lang} difficulties={content.difficulties} />
          <LearnGrammar
            lang={lang}
            packId={packId}
            grammar={content.grammar}
            count={content.counts.grammar}
          />
          <div className={l.closing}>
            <LearnPlay packId={packId} size="closing" />
          </div>
        </main>

        <LearnFooter lang={lang} packId={packId} pack={pack} />
      </div>
    </InterfaceText>
  );
}
