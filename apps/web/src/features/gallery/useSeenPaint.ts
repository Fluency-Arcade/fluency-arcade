import { useEffect, useState, useSyncExternalStore } from "react";

import { parseSeen, type SeenPaint, storedSeen, writeSeen } from "./seenPaint";

/** Nothing to listen for: the stored paint is read once a visit, and another tab's visit doesn't change this one. */
const never = () => () => undefined;

/**
 * The paint this browser saw at its last visit to the pack's gallery
 * (#1292), and this visit's (`now`, as `seenText` writes it) stored in its
 * place. What was stored when the visit opened is held while the page stays
 * open, so the pixels new since then keep their `+n` until it is left. Empty
 * on the server, on a first visit and where storage is blocked.
 */
export function useSeenPaint(packId: string, now: string): SeenPaint {
  // Undefined on the server and while hydrating: not read yet, told apart from nothing stored (null).
  const stored = useSyncExternalStore(
    never,
    () => storedSeen(packId),
    () => undefined,
  );
  const [opened, setOpened] = useState<{
    packId: string;
    raw: string | null;
  } | null>(null);

  if (stored !== undefined && opened?.packId !== packId) {
    setOpened({ packId, raw: stored });
  }

  const read = opened?.packId === packId;

  useEffect(() => {
    // Only once the last visit's is held, so this visit's never replaces it unread.
    if (read) {
      writeSeen(packId, now);
    }
  }, [read, packId, now]);

  return read ? parseSeen(opened.raw) : {};
}
