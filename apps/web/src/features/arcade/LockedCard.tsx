"use client";

import type { UnlockScene } from "@fluency-arcade/core/features/arcade/arcadeUnlocks";
import Link from "next/link";
import type { ReactNode } from "react";

import { useMenuScreen } from "../../components/MenuScreen";
import { Button } from "../../components/ui/Button";

import a from "./arcade.module.css";

/**
 * A locked game's card on the ARCADE page (#793), dimmed: an account's
 * opens the story scene that unlocks it, a guest's opens sign-in, as a
 * guest keeps no cleared scenes.
 */
export function LockedCard({
  scene,
  children,
}: {
  scene: UnlockScene;
  children: ReactNode;
}) {
  const { account, openSignIn } = useMenuScreen();
  const className = `${a.card} ${a.off}`;

  return account.user ? (
    <Link href={`/story/${scene}`} className={className}>
      {children}
    </Link>
  ) : (
    <Button className={className} onClick={openSignIn}>
      {children}
    </Button>
  );
}
