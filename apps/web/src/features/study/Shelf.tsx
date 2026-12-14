"use client";

import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import type { Direction } from "@fluency-arcade/core/game/types";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { useMenuScreen } from "../../components/MenuScreen";
import { Button } from "../../components/ui/Button";
import { DirectionSwitch } from "../settings/SettingsSwitches";
import { DueDeck, LockedDeck, NewDeck } from "./Decks";
import type { StudyShelf } from "./server/data/studyShelf";
import { studyDirection } from "./studyDirection";

import tm from "../../components/title.module.css";
import s from "./study.module.css";

/**
 * The deck shelf (board St58ADesk, St58APhone): CHOOSE A DECK with the
 * direction switch and the way to the Wordbook, then one deck per study
 * set and an empty place where story mode's scene sets will go. A guest
 * sees the decks locked and the sign-in ask.
 */
export function Shelf({
  shelf,
  direction,
  dealing,
  failed,
  onStudy,
}: {
  shelf: StudyShelf | null;
  direction: Direction;
  dealing: boolean;
  failed: boolean;
  onStudy: (set: StudySet) => void;
}) {
  const t = useTranslations();
  const { pack, account, openSignIn } = useMenuScreen();
  const signedIn = account.user != null;

  return (
    <>
      <div className={s.head}>
        <h2 className={s.headTitle}>{t("study.chooseDeck")}</h2>
        <span className={s.direction}>
          <span className={s.label}>{t("study.cards")}</span>
          <span className={`${tm.settings} ${tm.settingsSide}`}>
            <DirectionSwitch
              pack={pack}
              value={direction}
              onChange={studyDirection.set}
            />
          </span>
        </span>
        <Link href="/wordbook" className={s.wordbookLink}>
          {t("study.wordbook")}
          <ChevronIcon />
        </Link>
      </div>
      {!signedIn && (
        <section className={s.guest} aria-labelledby="study-guest">
          <span className={s.guestText}>
            <h2 id="study-guest" className={s.guestTitle}>
              {t("study.guestTitle")}
            </h2>
            <span className={s.words}>{t("study.guestBody")}</span>
          </span>
          <Button variant="primary" onClick={openSignIn}>
            {t("account.signIn")}
          </Button>
        </section>
      )}
      {failed && (
        <p className={s.failed} role="alert">
          {t("study.loadFailed")}
        </p>
      )}
      <div className={s.shelf}>
        {signedIn ? (
          <>
            <DueDeck
              deck={shelf?.due[direction] ?? null}
              dealing={dealing}
              onStudy={() => onStudy("due")}
            />
            <NewDeck
              counts={shelf?.newWords ?? null}
              first={shelf ? shelf.due[direction].due.length === 0 : false}
              dealing={dealing}
              onStudy={() => onStudy("new")}
            />
          </>
        ) : (
          <>
            <LockedDeck set="due" />
            <LockedDeck set="new" />
          </>
        )}
        <div className={s.slot} aria-hidden="true" />
      </div>
    </>
  );
}

function ChevronIcon() {
  return (
    <svg
      width="6"
      height="10"
      viewBox="0 0 4 7"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M0 0h1v1h-1zM1 1h1v1h-1zM2 2h1v1h-1zM3 3h1v1h-1zM2 4h1v1h-1zM1 5h1v1h-1zM0 6h1v1h-1z"
      />
    </svg>
  );
}
