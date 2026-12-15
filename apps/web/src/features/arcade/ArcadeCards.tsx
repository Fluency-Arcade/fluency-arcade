import {
  ARCADE_GAMES,
  arcadeBest,
  type ArcadeGame,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import { padScore } from "@fluency-arcade/core/game/duel";
import { modeName } from "@fluency-arcade/core/game/modeName";
import { getTranslations } from "next-intl/server";

import { ArcadeCard } from "./ArcadeCard";
import { ArcadeNav } from "./ArcadeNav";

import a from "./arcade.module.css";

/** Each game's picture in the card art sheet (`public/brand/arcade/cards.png`). */
const ART = {
  wordbies: a.artWordbies,
  "typing-race": a.artAvalanche,
  listening: a.artDance,
  numbers: a.artTicket,
} satisfies Record<ArcadeGame, string>;

/**
 * The ARCADE page's list (#823, round 64 option B, `Ar64BDesk`): every game
 * as an equal card, numbered 1 to 4, and under them on a desktop the keys
 * that open one. `bests` is the account's best scores in the pack: null
 * for a guest and undefined in the page's fallback, which show no BEST.
 */
export async function ArcadeCards({
  bests,
}: {
  bests?: Readonly<Record<string, number>> | null;
}) {
  const t = await getTranslations();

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
        className={a.cards}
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
                <span className={`${a.art} ${ART[game]}`} />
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
