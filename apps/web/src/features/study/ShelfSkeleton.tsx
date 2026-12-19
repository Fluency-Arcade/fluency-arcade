import { SHELF_SETS } from "@fluency-arcade/core/features/study/studySets";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { AnkiDeckIcon, CaretIcon, ChevronIcon, DeckIcon } from "./DeckIcons";

import tm from "../../components/title.module.css";
import u from "../../components/ui/ui.module.css";
import s from "./study.module.css";

/**
 * The deck shelf while the pack and the account are read: the same head
 * (CARDS with an empty switch frame, WORDBOOK, which needs neither, and the
 * Anki export's frame, dim) and
 * deck frames with their names and split STUDY, the shelf's own decks
 * (`SHELF_SETS`) as it shows them, dim as the account isn't known yet, and
 * the empty place for the linked deck's, so nothing moves when the decks
 * arrive.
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
        <span className={s.ankiExport} aria-disabled="true">
          <AnkiDeckIcon />
        </span>
      </div>
      <div className={s.shelf}>
        {SHELF_SETS.map((set) => (
          <div key={set} className={`${s.deck} ${s.deckDim}`}>
            <h2 className={s.deckName}>
              <DeckIcon set={set} lit={false} />
              {t(`study.sets.${set}`)}
            </h2>
            <span className={s.split} aria-hidden="true">
              <span
                className={`${u.button} ${u.outlined} ${s.deckButton} ${s.splitMain}`}
              >
                {t("study.study")}
              </span>
              <span className={`${u.button} ${u.outlined} ${s.splitMore}`}>
                <CaretIcon />
              </span>
            </span>
          </div>
        ))}
        <div className={s.slot} />
      </div>
    </main>
  );
}
