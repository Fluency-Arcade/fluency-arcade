import { getTranslations } from "next-intl/server";

import s from "./study.module.css";

/**
 * The deck shelf while the pack and the account are read: the same head
 * and deck frames, empty, so nothing moves when the decks arrive.
 */
export async function ShelfSkeleton() {
  const t = await getTranslations();

  return (
    <main className={s.body} aria-busy="true">
      <div className={s.head}>
        <h2 className={s.headTitle}>{t("study.chooseDeck")}</h2>
      </div>
      <div className={s.shelf}>
        <div className={`${s.deck} ${s.deckDim}`} />
        <div className={`${s.deck} ${s.deckDim}`} />
        <div className={s.slot} />
      </div>
    </main>
  );
}
