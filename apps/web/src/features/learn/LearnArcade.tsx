import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { modeName } from "@fluency-arcade/core/game/modeName";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { ARCADE_ART } from "@/features/arcade/arcadeArt";
import { learnGamePath } from "@/features/learn/learnGamePage";

import a from "../arcade/arcade.module.css";
import l from "./learn.module.css";
import g from "./learnGame.module.css";

/** Each link's colour, in turn, as the minigame cards above. */
const CARD_TONES = [l.toneAccent, l.tonePlayer, l.toneRival];

/** The language page's ARCADE list (#895): one link per game page, with its ARCADE card's art and line. */
export async function LearnArcade({
  language,
  games,
}: {
  /** The target language's English name. */
  language: string;
  games: readonly ArcadeGame[];
}) {
  const t = await getTranslations();

  return (
    <section className={l.section} aria-labelledby="learn-arcade">
      <h2 id="learn-arcade" className={l.heading}>
        {t("learn.arcadeHeading")}
      </h2>
      <ul className={l.games}>
        {games.map((game, i) => (
          <li key={game} className={g.arcadeItem}>
            <Link
              href={learnGamePath(language, game)}
              className={`${l.game} ${g.arcadeLink} ${CARD_TONES[i % CARD_TONES.length]}`}
            >
              <span className={`${a.art} ${ARCADE_ART[game]} ${g.arcadeArt}`} />
              <span className={l.gameText}>
                <span className={l.gameName}>
                  {modeName(t, game).toUpperCase()}
                </span>
                <span className={l.gameLine}>
                  {t(`arcadePage.lines.${game}`)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
