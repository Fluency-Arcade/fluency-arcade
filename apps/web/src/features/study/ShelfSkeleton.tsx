import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { ChevronIcon } from "./DeckIcons";

import tm from "../../components/title.module.css";
import s from "./study.module.css";

/**
 * The deck shelf while the pack and the account are read: the same head
 * (CARDS with an empty switch frame, and WORDBOOK, which needs neither) and
 * deck frames, empty, so nothing moves when the decks arrive.
 */
export async function ShelfSkeleton() {
  const t = await getTranslations();

  return (
    <main className={s.body} aria-busy="true">
      <div className={s.head}>
        <h2 className={s.headTitle}>{t("study.chooseDeck")}</h2>
        <span className={s.direction}>
          <span className={s.label}>{t("study.cards")}</span>
          <span className={`${tm.settings} ${tm.settingsSide}`}>
            <span
              className={`${tm.directionSwitch} ${s.switchSkeleton}`}
              aria-hidden="true"
            />
          </span>
        </span>
        <Link href="/wordbook" className={s.wordbookLink}>
          {t("study.wordbook")}
          <ChevronIcon />
        </Link>
      </div>
      <div className={s.shelf}>
        <div className={`${s.deck} ${s.deckDim}`} />
        <div className={`${s.deck} ${s.deckDim}`} />
        <div className={s.slot} />
      </div>
    </main>
  );
}
