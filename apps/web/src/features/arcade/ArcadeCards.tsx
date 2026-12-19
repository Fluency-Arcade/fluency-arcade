import {
  ARCADE_GAMES,
  arcadeBest,
  type ArcadeGame,
} from "@fluency-arcade/core/features/arcade/arcadeGames";
import type { ArcadeLocks } from "@fluency-arcade/core/features/arcade/arcadeUnlocks";
import { padScore } from "@fluency-arcade/core/game/duel";
import { modeName } from "@fluency-arcade/core/game/modeName";
import { getTranslations } from "next-intl/server";

import { ArrowNav } from "../../components/ArrowNav";
import { Bar } from "../../components/Skeleton";
import { ARCADE_ART } from "./arcadeArt";
import { ArcadeCard } from "./ArcadeCard";
import { ArcadeNav } from "./ArcadeNav";

import a from "./arcade.module.css";

/**
 * The ARCADE page's list (#823, round 64 option B, `Ar64BDesk`): every game
 * as an equal card, numbered 1 to 4, and under them on a desktop the keys
 * that open one. `bests` is the account's best scores in the pack, null
 * for a guest, who has no BEST; `locks` the games still locked (#793).
 * The page's fallback passes neither: it knows neither the account nor
 * the locks, so blocks cover its lines and BESTs.
 */
export async function ArcadeCards({
  bests,
  locks,
}: {
  bests?: Readonly<Record<string, number>> | null;
  locks?: ArcadeLocks;
}) {
  const t = await getTranslations();

  const name = (game: ArcadeGame) =>
    game === "wordbies" ? t("wordbies.title") : modeName(t, game);

  const cover = (game: ArcadeGame) => {
    const scene = locks?.[game];

    if (locks === undefined) {
      return <Bar width={18} dim />;
    }

    if (scene === undefined) {
      return undefined;
    }

    return bests === null
      ? t("arcadePage.signInToUnlock")
      : t(`arcadePage.unlock.${scene}`);
  };

  const best = (game: ArcadeGame) => {
    if (bests === undefined) {
      return (
        <span className={a.best}>
          <Bar width={6} dim />
        </span>
      );
    }

    if (bests === null) {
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

  const cards = ARCADE_GAMES.map((game, i) => (
    <ArcadeCard
      key={game}
      game={game}
      head={
        <>
          <span className={a.key} aria-hidden="true">
            {i + 1}
          </span>
          <span
            className={`${a.art} ${locks === undefined ? a.artSkeleton : ARCADE_ART[game]}`}
          />
          <span className={a.name}>{name(game)}</span>
        </>
      }
      line={t(`arcadePage.lines.${game}`)}
      cover={cover(game)}
      best={best(game)}
      lock={locks?.[game]}
      skeleton={locks === undefined}
    />
  ));
  const nav = { className: a.cards, "aria-label": t("arcadePage.listLabel") };

  return (
    <main className={a.page}>
      {locks === undefined ? (
        <ArrowNav {...nav}>{cards}</ArrowNav>
      ) : (
        <ArcadeNav {...nav} locks={locks}>
          {cards}
        </ArcadeNav>
      )}
      <p className={a.keys}>
        {t.rich("arcadePage.keys", { k: (chunks) => <b>{chunks}</b> })}
      </p>
    </main>
  );
}
