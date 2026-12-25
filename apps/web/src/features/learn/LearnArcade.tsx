import type { ArcadeGame } from "@fluency-arcade/core/features/arcade/arcadeGames";
import { modeName } from "@fluency-arcade/core/game/modeName";
import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { ARCADE_ART } from "@/features/arcade/arcadeArt";
import { learnGamePath } from "@/features/learn/learnGamePage";
import type { LearnCourse } from "@/features/learn/learnPage";

import { CARD_TONES } from "./LearnGames";

import a from "../arcade/arcade.module.css";
import l from "./learn.module.css";
import g from "./learnGame.module.css";

/** The language page's ARCADE list (#895): one link per game page, with its ARCADE card's art and line. */
export async function LearnArcade({
  lang,
  course,
  games,
}: {
  lang: InterfaceLang;
  course: LearnCourse;
  games: readonly ArcadeGame[];
}) {
  const t = await getTranslations({ locale: lang });

  return (
    <section className={l.section} aria-labelledby="learn-arcade">
      <h2 id="learn-arcade" className={l.heading}>
        {t("learn.arcadeHeading")}
      </h2>
      <ul className={`${l.games} ${l.wrapGames}`}>
        {games.map((game, i) => (
          <li key={game} className={g.arcadeItem}>
            <Link
              href={learnGamePath(course, game)}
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
