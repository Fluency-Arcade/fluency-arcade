"use client";

import type { UnlockScene } from "@fluency-arcade/core/features/arcade/arcadeUnlocks";
import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "../../components/ui/Button";
import { useLockedOpens } from "./useLockedOpens";

import a from "./arcade.module.css";

/**
 * A locked game's card on the ARCADE page (#793), dimmed: a link to the
 * scene that unlocks it, or a button opening sign-in (`useLockedOpens`).
 */
export function LockedCard({
  scene,
  children,
}: {
  scene: UnlockScene;
  children: ReactNode;
}) {
  const opens = useLockedOpens()(scene);
  const className = `${a.card} ${a.off}`;

  return "href" in opens ? (
    <Link href={opens.href} className={className}>
      {children}
    </Link>
  ) : (
    <Button className={className} onClick={opens.onOpen}>
      {children}
    </Button>
  );
}
