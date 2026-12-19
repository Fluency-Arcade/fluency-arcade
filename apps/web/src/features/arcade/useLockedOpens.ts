import type { UnlockScene } from "@fluency-arcade/core/features/arcade/arcadeUnlocks";

import { useMenuScreen } from "../../components/MenuScreen";

/** What a locked game's card opens: an address to go to, or an action. */
type Opens = { href: `/story/${string}` } | { onOpen: () => void };

/**
 * What a locked game's card, and its number key, open (#793): the scene
 * that unlocks it for an account, sign-in for a guest, who keeps no
 * cleared scenes.
 */
export function useLockedOpens(): (scene: UnlockScene) => Opens {
  const { account, openSignIn } = useMenuScreen();

  return (scene) =>
    account.user ? { href: `/story/${scene}` } : { onOpen: openSignIn };
}
