"use client";

import type { ReactNode } from "react";

import { useMenuScreen } from "../../components/MenuScreen";
import { GuestPrompt } from "./Messages";

import w from "./wordbook.module.css";

/** A Wordbook page that is an account's (the Progress page, a word stats page): a guest is asked to sign in, as on the Wordbook. */
export function AccountGate({ children }: { children: ReactNode }) {
  const { account, openSignIn } = useMenuScreen();

  return account.user ? (
    children
  ) : (
    <div className={w.panel}>
      <GuestPrompt onSignIn={openSignIn} />
    </div>
  );
}
