import {
  ARCADE_GAMES,
  arcadeBest,
  type ArcadeGame,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import { padScore } from "@fluency-arcade/core/game/duel";
import { modeName } from "@fluency-arcade/core/game/modeName";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";

import { ARCADE_ART } from "./arcadeArt";
import { ArcadeCard } from "./ArcadeCard";
import { ArcadeNav } from "./ArcadeNav";

import a from "./arcade.module.css";

/**
 * The ARCADE page's list (#823, round 64 option B, `Ar64BDesk`): every game
 * as an equal card, numbered 1 to 7, in two rows on a desktop (#1308), and
 * under them the keys that open one. `bests` is the account's best scores in the pack: null
 * for a guest and undefined in the page's fallback, which show no BEST.
 */
export async function ArcadeCards({
  bests,
}: {
  bests?: Readonly<Record<string, number>> | null;
}) {
  const t = await getTranslations();
  // Two rows on a desktop: three and three, four and three with a seventh game.
  const across = Math.ceil(ARCADE_GAMES.length / 2);

  const name = (game: ArcadeGame) =>
    game === "wordbies" ? t("wordbies.title") : modeName(t, game);

  const best = (game: ArcadeGame) => {
    if (bests == null) {
      return <span className={a.best} />;
    }

    const score = arcadeBest(bests, game);
    const wpm = game === "typing-race";

    return (
      <span className={a.best}>
        <b>{wpm ? score : padScore(score)}</b>
        <small>{t(wpm ? "arcadePage.bestWpm" : "arcadePage.best")}</small>
      </span>
    );
  };

  return (
    <main className={a.page}>
      <ArcadeNav
        live={bests !== undefined}
        className={`${a.cards} ${across > 3 ? a.tight : ""}`}
        style={{ "--across": across } as CSSProperties}
        aria-label={t("arcadePage.listLabel")}
      >
        {ARCADE_GAMES.map((game, i) => (
          <ArcadeCard
            key={game}
            game={game}
            head={
              <>
                <span className={a.key} aria-hidden="true">
                  {i + 1}
                </span>
                <span className={`${a.art} ${ARCADE_ART[game]}`} />
                <span className={a.name}>{name(game)}</span>
              </>
            }
            line={t(`arcadePage.lines.${game}`)}
            best={best(game)}
          />
        ))}
      </ArcadeNav>
      <p className={a.keys}>
        {t.rich("arcadePage.keys", { k: (chunks) => <b>{chunks}</b> })}
      </p>
    </main>
  );
}
