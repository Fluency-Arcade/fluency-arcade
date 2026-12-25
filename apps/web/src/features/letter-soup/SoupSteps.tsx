import { LETTER_SOUP } from "@fluency-arcade/core/config/letterSoup";
import { potWords } from "@fluency-arcade/core/features/letter-soup/soupWords";
import { buildRound } from "@fluency-arcade/core/game/minigames/word-strike/wordStrikeRounds";
import type { Difficulty } from "@fluency-arcade/core/game/types";
import { withoutClarifier } from "@fluency-arcade/core/lib/matching";
import { askableWords } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";

import { HowToStep } from "@/components/HowToParts";

import s from "./letterSoup.module.css";

/** The longest word a step's picture has room for, in letters. */
const STEP_LETTERS = 4;

/** A step's word as a row of the pot's tiles: its first letter held, or the whole word found. */
function StepTiles({
  letters,
  lang,
  found = false,
}: {
  letters: readonly string[];
  lang: string;
  found?: boolean;
}) {
  return (
    <span className={s.stepTiles} lang={lang} aria-hidden="true">
      {/* Index keys: a word's letters keep their order. */}
      {letters.map((letter, i) => (
        <span
          key={i}
          className={`${s.stepTile} ${found ? s.found : i === 0 ? s.held : ""}`}
        >
          {letter}
        </span>
      ))}
    </span>
  );
}

/**
 * Letter soup's HOW TO PLAY steps, drawn with the pot's own tiles and the
 * pack's first short word: its clue as the difficulty shows it (the word
 * too on EASY), its first letter pressed, then its last.
 */
export function SoupSteps({
  pack,
  difficulty,
}: {
  pack: LanguagePack;
  difficulty: Difficulty;
}) {
  const t = useTranslations();

  const [word] = potWords(pack, askableWords(pack), STEP_LETTERS);
  const { showsWord } = LETTER_SOUP.pots[difficulty];
  const { prompt, reveal } = buildRound(
    pack,
    { direction: "toTarget", difficulty },
    word.item,
  );

  return (
    <>
      <HowToStep
        n={1}
        text={
          showsWord
            ? t("letterSoup.howTo.stepReadEasy")
            : t("letterSoup.howTo.stepRead")
        }
        visual={
          <span className={s.stepClue} aria-hidden="true">
            <span lang={prompt.lang} dir={prompt.dir}>
              {withoutClarifier(prompt.text)}
            </span>
            {showsWord && (
              <span className={s.stepWord} lang={reveal.lang} dir={reveal.dir}>
                {withoutClarifier(reveal.text)}
              </span>
            )}
          </span>
        }
      />
      <HowToStep
        n={2}
        text={t("letterSoup.howTo.stepFirst")}
        visual={<StepTiles letters={word.letters} lang={reveal.lang} />}
      />
      <HowToStep
        n={3}
        text={t("letterSoup.howTo.stepLast")}
        visual={<StepTiles letters={word.letters} lang={reveal.lang} found />}
      />
    </>
  );
}
