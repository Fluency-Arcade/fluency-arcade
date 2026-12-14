import {
  missMeaning,
  typedLetters,
} from "@fluency-arcade/core/game/minigames/typing-race/raceInput";
import type { RaceMiss } from "@fluency-arcade/core/game/minigames/typing-race/raceRounds";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { CrossIcon } from "@/features/duel/ReviewIcons";

import game from "@/features/duel/game.module.css";
import go from "@/features/duel/gameOver.module.css";

import r from "./race.module.css";

/** The mistyped words at game over (board TrOver): each word, what was typed with its wrong letters red, and its meaning. */
export function RaceReview({
  misses,
  pack,
}: {
  misses: RaceMiss[];
  pack: LanguagePack;
}) {
  const t = useTranslations();

  const { target, base } = pack.meta;

  return (
    <section className={go.review} aria-labelledby="race-review-heading">
      <h2 id="race-review-heading" className={go.heading}>
        {t("toReview")}
      </h2>
      <ol className={`${go.list} ${r.reviewList}`}>
        {misses.map((miss, i) => (
          <li key={i} className={go.row}>
            <span className={r.reviewWord} lang={target.code} dir={target.dir}>
              {miss.shown}
            </span>
            <span className={`${go.line} ${r.reviewTyped}`}>
              <CrossIcon />
              <span className={game.srOnly}>{t("youAnswered")}</span>
              <span lang={target.code} dir={target.dir}>
                <TypedLetters shown={miss.shown} typed={miss.typed} />
              </span>
            </span>
            <span className={r.reviewMeaning} lang={base.code} dir={base.dir}>
              {missMeaning(pack, miss)}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** What was typed, letter by letter: red on pink where it isn't the shown word's letter. */
function TypedLetters({ shown, typed }: { shown: string; typed: string }) {
  return typedLetters(shown, typed).map(({ ch, right }, i) => (
    <span key={i} className={right ? r.right : r.wrong}>
      {ch}
    </span>
  ));
}
