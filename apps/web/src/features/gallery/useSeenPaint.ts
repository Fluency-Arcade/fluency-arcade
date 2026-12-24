import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import {
  parseSeen,
  seenKey,
  type SeenPaint,
  storedSeen,
  writeSeen,
} from "./seenPaint";

/** Nothing to listen for: the stored paint is read once a visit, and another tab's visit doesn't change this one. */
const never = () => () => undefined;

/**
 * True when the document was loaded at this address, so the server sent the
 * page with every pixel painted. Read from the browser's own record of the
 * load, not from how React took the HTML over: a streamed part can be
 * hydrated or rendered afresh (WebKit on a phone did the second, #1292).
 */
function loadedHere(): boolean {
  const load = performance.getEntriesByType("navigation").at(0);

  return (
    load !== undefined &&
    new URL(load.name).pathname === window.location.pathname
  );
}

/**
 * What was stored when this visit opened; `draws` is false on the visit the
 * page was loaded with, as its HTML came with every pixel painted.
 */
type Visit = { key: string; raw: string | null; draws: boolean };

/**
 * The paint the account saw at its last visit to the pack's gallery in this
 * browser (#1292), and this visit's (`now`, as `seenText` writes it) stored
 * in its place. What was stored when the visit opened is held while the page
 * is on show, so the pixels new since then keep their `+n` until it is left;
 * leaving forgets it, as Next keeps the page and its state for the next
 * visit. `seen` is empty on the server, on a first visit and where storage
 * is blocked; `draws` says whether the new pixels draw in or only count.
 */
export function useSeenPaint(
  userId: string,
  packId: string,
  now: string,
): { seen: SeenPaint; draws: boolean } {
  const key = seenKey(userId, packId);
  // Undefined on the server and while hydrating: not read yet, told apart from nothing stored (null).
  const stored = useSyncExternalStore(
    never,
    () => storedSeen(key),
    () => undefined,
  );
  const loaded = useSyncExternalStore(never, loadedHere, () => true);
  const [visit, setVisit] = useState<Visit | null>(null);
  // Once the page has been left, a later visit is never the one it was loaded with.
  const [left, setLeft] = useState(false);

  if (stored !== undefined && visit?.key !== key) {
    setVisit({ key, raw: stored, draws: left || !loaded });
  }

  const open = visit?.key === key;
  const shown = useRef(false);

  // The page was left (Next hides it and keeps its state): the next visit
  // reads what this one stored. Strict Mode's rehearsed unmount shows the
  // page again in the same task, so only a page still hidden was left.
  useLayoutEffect(() => {
    shown.current = true;

    return () => {
      shown.current = false;
      queueMicrotask(() => {
        if (!shown.current) {
          setVisit(null);
          setLeft(true);
        }
      });
    };
  }, []);

  useEffect(() => {
    // Only once the last visit's is held, so this visit's never replaces it unread.
    if (open) {
      writeSeen(key, now);
    }
  }, [open, key, now]);

  return visit && open
    ? { seen: parseSeen(visit.raw), draws: visit.draws }
    : { seen: {}, draws: false };
}
