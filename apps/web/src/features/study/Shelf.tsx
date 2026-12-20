"use client";
import type { StudyExercise } from "@fluency-arcade/core/features/study/studyExercises";
import {
  SHELF_SETS,
  type StudySet,
} from "@fluency-arcade/core/features/study/studySets";
import type { StudyShelf } from "@fluency-arcade/core/features/study/studyShelf";
import type { Direction } from "@fluency-arcade/core/game/types";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { useMenuScreen } from "../../components/MenuScreen";
import { Button } from "../../components/ui/Button";
import { DirectionSwitch } from "../settings/SettingsSwitches";
import { AnkiExportButton } from "./AnkiExportButton";
import { ChevronIcon } from "./DeckIcons";
import { DueDeck, LockedDeck, NewDeck } from "./Decks";
import { LinkedDeck } from "./LinkedDeck";
import type { LinkedSet } from "./studyDealing";
import { studyDirection } from "./studyDirection";
import { WordbookDeck } from "./WordbookDeck";

import tm from "../../components/title.module.css";
import s from "./study.module.css";

/**
 * The deck shelf (board St58ADesk, St58APhone): CHOOSE A DECK with the
 * direction switch, the way to the Wordbook and, for an account, the Anki
 * export of every Wordbook item (disabled while the Wordbook is empty),
 * then one deck per study
 * set, and the deck a link asked for (`linked`: a story mode scene's or a
 * game over's missed items), else an empty place. A guest
 * sees the decks locked and the sign-in ask.
 */
export function Shelf({
  shelf,
  linked,
  direction,
  dealing,
  failed,
  dueOpen,
  onStudy,
}: {
  shelf: StudyShelf | null;
  linked: LinkedSet | null;
  direction: Direction;
  dealing: boolean;
  failed: boolean;
  /** Opened from the Wordbook's PRACTISE N DUE: DUE's exercise list opens at once. */
  dueOpen: boolean;
  onStudy: (set: StudySet, exercise: StudyExercise) => void;
}) {
  const t = useTranslations();
  const { account, openSignIn } = useMenuScreen();
  const signedIn = account.user != null;

  return (
    <>
      <ShelfHead shelf={shelf} direction={direction} />
      {!signedIn && (
        <section className={s.guest} aria-labelledby="study-guest">
          <span className={s.guestText}>
            <h2 id="study-guest" className={s.guestTitle}>
              {t("study.guestTitle")}
            </h2>
            <span className={s.words}>{t("study.guestBody")}</span>
          </span>
          <Button
            variant="primary"
            className={s.guestSignIn}
            onClick={openSignIn}
          >
            {t("account.signIn")}
          </Button>
        </section>
      )}
      {failed && (
        <p className={s.failed} role="alert">
          {t("study.loadFailed")}
        </p>
      )}
      <ShelfDecks
        shelf={shelf}
        linked={linked}
        direction={direction}
        dealing={dealing}
        signedIn={signedIn}
        dueOpen={dueOpen}
        onStudy={onStudy}
      />
    </>
  );
}

/**
 * The top row: CHOOSE A DECK, the direction switch, WORDBOOK and, for an
 * account, the Anki export, disabled while its Wordbook has no items
 * (`shelf`: null while it loads), and for a guest its empty place, so the
 * row is as wide as the skeleton's; a failed export's line shows under it.
 */
function ShelfHead({
  shelf,
  direction,
}: {
  shelf: StudyShelf | null;
  direction: Direction;
}) {
  const t = useTranslations();
  const { pack, account } = useMenuScreen();
  const [exportFailed, setExportFailed] = useState(false);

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
        {account.user != null ? (
          <AnkiExportButton
            pack={pack}
            empty={shelf?.items === 0}
            onFail={setExportFailed}
          />
        ) : (
          <span
            className={`${s.ankiExport} ${s.ankiExportPlace}`}
            aria-hidden="true"
          />
        )}
      </div>
      {exportFailed && (
        <p className={s.failed} role="alert">
          {t("study.ankiExportError")}
        </p>
      )}
    </>
  );
}

/** The decks: DUE, NEW WORDS, TROUBLE WORDS, LEARNING, JUST MET and SOLID (locked for a guest), then the linked deck (locked too) or the empty place for one. */
function ShelfDecks({
  shelf,
  linked,
  direction,
  dealing,
  signedIn,
  dueOpen,
  onStudy,
}: {
  shelf: StudyShelf | null;
  linked: LinkedSet | null;
  direction: Direction;
  dealing: boolean;
  signedIn: boolean;
  dueOpen: boolean;
  onStudy: (set: StudySet, exercise: StudyExercise) => void;
}) {
  return (
    <div className={s.shelf}>
      {signedIn ? (
        <>
          <DueDeck
            deck={shelf?.due[direction] ?? null}
            sentences={shelf?.dueSentences[direction] ?? null}
            answerMs={shelf?.answerMs ?? null}
            dealing={dealing}
            listOpen={dueOpen}
            onStudy={(exercise) => onStudy("due", exercise)}
          />
          <NewDeck
            counts={shelf?.newWords ?? null}
            sentences={shelf?.newSentences ?? null}
            first={shelf ? shelf.due[direction].due.length === 0 : false}
            dealing={dealing}
            onStudy={(exercise) => onStudy("new", exercise)}
          />
          {(["trouble", "learning", "justMet", "solid"] as const).map((set) => (
            <WordbookDeck
              key={set}
              set={set}
              deck={shelf?.[set] ?? null}
              dealing={dealing}
              onStudy={(exercise) => onStudy(set, exercise)}
            />
          ))}
        </>
      ) : (
        SHELF_SETS.map((set) => <LockedDeck key={set} set={set} />)
      )}
      {linked ? (
        signedIn ? (
          <LinkedDeck
            linked={linked}
            dealing={dealing}
            onStudy={(exercise) => onStudy(linked.set, exercise)}
          />
        ) : (
          <LockedDeck set={linked.set} />
        )
      ) : (
        <div className={s.slot} aria-hidden="true" />
      )}
    </div>
  );
}
