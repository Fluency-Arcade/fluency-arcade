import { recallOrder } from "@fluency-arcade/core/features/arcade/arcadeWords";
import type { ArcadeBook } from "@fluency-arcade/core/game/types";
import { useQuery } from "@tanstack/react-query";

import { authClient } from "@/features/account/authClient";
import { useSettings } from "@/features/settings/SettingsProvider";
import { wordbookQuery } from "@/features/wordbook/wordbookQueries";

/**
 * The arcade's words for this pack (#1247), as the web's `useArcadeBook`:
 * a signed-in account's Wordbook most due first and the device's word
 * level. A guest, and an account whose Wordbook couldn't be read (offline),
 * deal with no Wordbook (`book: null`). `waiting` while the Wordbook is
 * read, so a quick START doesn't deal a guest's words.
 */
export function useArcadeBook(packId: string): {
  arcade: ArcadeBook;
  waiting: boolean;
} {
  const signedIn = authClient.useSession().data != null;
  const { wordLevel } = useSettings();
  const { data, isPending } = useQuery({
    ...wordbookQuery(packId),
    enabled: signedIn,
    // As the web's query: one retry, so a failed read soon deals a guest's.
    retry: 1,
  });

  return {
    arcade: {
      book: signedIn && data ? recallOrder(data.book.groups) : null,
      level: wordLevel,
    },
    waiting: signedIn && isPending,
  };
}
