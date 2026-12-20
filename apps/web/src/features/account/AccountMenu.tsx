import type { DailyStatus } from "@fluency-arcade/core/features/daily/daily";
import type { InterfaceLang } from "@fluency-arcade/core/i18n/interfaceLangs";
import { useTranslations } from "next-intl";

import { Button } from "../../components/ui/Button";
import { MenuItem } from "../../components/ui/Menu";
import { WordbookRow } from "../wordbook/WordbookRow";
import { AccountInitial } from "./AccountInitial";
import {
  AccountRow,
  DailyRow,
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
 * the account page, SEND FEEDBACK (#1109), then SIGN OUT. Everything in it is read with the page,
 * so it is complete the moment it opens.
 */
export function AccountMenu({
  name,
  playerLang,
  onPlayerLang,
  missed,
  wordbookHref,
  daily,
  signOutFailed,
  onFeedbackClose,
  onSignOut,
}: {
  name: string;
  /** The player language, read with the page. */
  playerLang: InterfaceLang;
  /** I SPEAK was chosen: its dialog opens over the page, the menu closing. */
  onPlayerLang: () => void;
  /** The Wordbook row's missed count, read with the page. */
  missed: number | null;
  /** Where the Wordbook row leads (`useWordbookHref`). */
  wordbookHref: string;
  /** Today's daily challenge, read with the page. */
  daily: DailyStatus | null;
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
      <WordbookRow missed={missed} href={wordbookHref} />
      {daily && <DailyRow status={daily} />}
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
