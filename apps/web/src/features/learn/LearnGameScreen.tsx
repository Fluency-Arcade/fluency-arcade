import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { modeName } from "@fluency-arcade/core/game/modeName";
import type { PackShell } from "@fluency-arcade/core/packs/types";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { ARCADE_ART } from "@/features/arcade/arcadeArt";
import { learnLang, learnPath } from "@/features/learn/learnPage";
import { InterfaceText } from "@/i18n/InterfaceText";

import { Brand } from "../../components/Brand";
import { packVars } from "../../components/packVars";
import { LearnFooter } from "./LearnFooter";
import { LearnPlay } from "./LearnPlay";

import a from "../arcade/arcade.module.css";
import l from "./learn.module.css";
import g from "./learnGame.module.css";

/**
 * A language game page (`/learn/korean/dance-off`, #895), in the language
 * page's look: the language linking back to its page, the game's name, what
 * it is in that language, its ARCADE card art and PLAY, then `sample` (real
 * items from the pack) and PLAY again, in the pack's base language.
 * Rendered on the server.
 */
export async function LearnGameScreen({
  packId,
  pack,
  game,
  sample,
}: {
  packId: string;
  pack: PackShell;
  game: ArcadeGame;
  /** Rendered in `learnLang(pack.meta)`, the page's language. */
  sample: ReactNode;
}) {
  const { target, base } = pack.meta;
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
          <section className={l.hero}>
            <Link
              href={learnPath(pack.meta)}
              className={`${l.eyebrow} ${g.eyebrowLink}`}
            >
              {t("learn.eyebrow", {
                language: target.name.toUpperCase(),
                base: base.name.toUpperCase(),
              })}
            </Link>
            <h1 className={g.title}>{modeName(t, game).toUpperCase()}</h1>
            <p className={l.lead}>
              {t(`learn.gameLeads.${game}`, { language: target.name })}
            </p>
            <span className={`${a.art} ${ARCADE_ART[game]} ${g.heroArt}`} />
            <LearnPlay packId={packId} game={game} size="hero" />
          </section>
          {sample}
          <div className={l.closing}>
            <LearnPlay packId={packId} game={game} size="closing" />
          </div>
        </main>

        <LearnFooter lang={lang} packId={packId} pack={pack} />
      </div>
    </InterfaceText>
  );
}
