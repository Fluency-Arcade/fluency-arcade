"use client";

import { DEFAULT_INTERFACE_LANG } from "@fluency-arcade/core/i18n/interfaceLangs";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import type { Account } from "@/features/account/useAccount";

import { useScreenAccount } from "../../components/ScreenAccount";
import { Menu } from "../../components/ui/Menu";
import { useWordbookHref } from "../wordbook/useWordbookHref";
import { AccountChip } from "./AccountChip";
import { AccountMenu } from "./AccountMenu";
import { PlayerLangDialog } from "./PlayerLangDialog";

import a from "./account.module.css";

/** A signed-in corner: the account chip, opening the account menu's shortcuts and SIGN OUT, and I SPEAK's dialog. */
export function AccountMenuButton({
  account,
  name,
  packId,
}: {
  account: Account;
  /** The signed-in account's name. */
  name: string;
  packId: string;
}) {
  const t = useTranslations();

  const [signOutFailed, setSignOutFailed] = useState(false);
  const chip = useRef<HTMLButtonElement>(null);
  const [playerLangOpen, setPlayerLangOpen] = useState(false);
  const { missedCount: missed, daily, playerLang } = useScreenAccount();
  // Read with the page for an account; the default only outside one.
  const lang = playerLang ?? DEFAULT_INTERFACE_LANG;
  const wordbookHref = useWordbookHref(packId);
  const accountAria = t("account.accountAria", { name });

  return (
    <>
      <Menu
        label={accountAria}
        align="end"
        onOpenChange={(open) => {
          if (!open) {
            setSignOutFailed(false);
          }
        }}
        className={a.menu}
        trigger={
          <AccountChip ref={chip} name={name} aria-label={accountAria} />
        }
      >
        <AccountMenu
          name={name}
          playerLang={lang}
          onPlayerLang={() => setPlayerLangOpen(true)}
          missed={missed}
          wordbookHref={wordbookHref}
          daily={daily}
          signOutFailed={signOutFailed}
          // Sentry's form opens outside React, after the menu item is gone.
          onFeedbackClose={() => chip.current?.focus()}
          onSignOut={async () => {
            // Signed out, the page renders again as a guest's; otherwise the menu says so.
            setSignOutFailed(!(await account.signOut()));
          }}
        />
      </Menu>
      {playerLangOpen && (
        <PlayerLangDialog
          lang={lang}
          onClose={() => setPlayerLangOpen(false)}
          returnFocus={chip}
        />
      )}
    </>
  );
}
