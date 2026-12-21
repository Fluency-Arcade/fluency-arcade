import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { useTranslations } from "next-intl";
import { Suspense, use } from "react";

import type { AccountStats } from "@/server/data/screen";

import { Button } from "../../components/ui/Button";
import { MenuItem } from "../../components/ui/Menu";
import { WordbookRow } from "../wordbook/WordbookRow";
import { AccountInitial } from "./AccountInitial";
import {
  AccountRow,
  DailyRow,
  DailyRowFallback,
  FeedbackRow,
  LanguageRow,
  PlayerLangRow,
} from "./MenuRows";
import { SoundMenuRow } from "./SoundMenuRow";

import a from "./account.module.css";

/**
 * The account menu's contents (round 47, AcFinalMenu): the account's name,
 * I SPEAK with the player language (#1059), on a phone the SOUND setting
 * (round 54), then shortcuts to the
 * Wordbook, the daily challenge, the language step and
 * the account page, SEND FEEDBACK (#1109), then SIGN OUT. The Wordbook's
 * missed count and the DAILY row's state stream in after the page (#1162);
 * until then both rows stand without them, the same height.
 */
export function AccountMenu({
  name,
  playerLang,
  onPlayerLang,
  stats,
  wordbookHref,
  signOutFailed,
  onFeedbackClose,
  onSignOut,
}: {
  name: string;
  /** The player language, read with the page. */
  playerLang: InterfaceLang;
  /** I SPEAK was chosen: its dialog opens over the page, the menu closing. */
  onPlayerLang: () => void;
  /** The missed count and today's daily challenge, streamed after the page. */
  stats: Promise<AccountStats | null>;
  /** Where the Wordbook row leads (`useWordbookHref`). */
  wordbookHref: string;
  /** The last sign-out didn't work: the player is still signed in. */
  signOutFailed: boolean;
  /** The feedback form closed: focus goes back to the menu's button. */
  onFeedbackClose: () => void;
  onSignOut: () => Promise<void>;
}) {
  const t = useTranslations();

  return (
    <>
      <div className={a.menuHead}>
        <AccountInitial name={name} large />
        <span className={a.menuName}>{name.toUpperCase()}</span>
      </div>
      <PlayerLangRow lang={playerLang} onOpen={onPlayerLang} />
      <SoundMenuRow />
      <Suspense
        fallback={
          <>
            <WordbookRow missed={null} href={wordbookHref} />
            <DailyRowFallback />
          </>
        }
      >
        <StatsRows stats={stats} wordbookHref={wordbookHref} />
      </Suspense>
      <LanguageRow />
      <AccountRow />
      <FeedbackRow onClose={onFeedbackClose} />
      {signOutFailed && (
        <p className={a.linkError} role="alert">
          {t("account.signOutFailed")}
        </p>
      )}
      <MenuItem
        asChild
        // Stay open, so a sign-out that didn't work can say so.
        onSelect={(e) => {
          e.preventDefault();
          void onSignOut();
        }}
      >
        <Button variant="outlined" className={a.menuButton}>
          {t("account.signOut")}
        </Button>
      </MenuItem>
    </>
  );
}

/** The Wordbook and DAILY rows, once the account's figures arrive. */
function StatsRows({
  stats,
  wordbookHref,
}: {
  stats: Promise<AccountStats | null>;
  wordbookHref: string;
}) {
  const loaded = use(stats);

  return (
    <>
      <WordbookRow missed={loaded?.missedCount ?? null} href={wordbookHref} />
      {loaded && <DailyRow status={loaded.daily} />}
    </>
  );
}
