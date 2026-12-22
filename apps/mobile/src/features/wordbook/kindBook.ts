import {
  type BookKind,
  cutToKind,
  kindList,
  kindOfItem,
} from "@fluency-arcade/core/features/wordbook/bookKinds";
import type { WordbookGroups } from "@fluency-arcade/core/features/wordbook/wordbook";
import { findItem } from "@fluency-arcade/core/packs/index";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";

/**
 * The chosen kind's list from the app's whole Wordbook (#1048), by the web's
 * split (`kindList`): each group's items of that kind and their counts, for
 * `shownGroups` to cut and filter.
 */
export function kindBook(
  pack: LanguagePack,
  book: WordbookGroups,
  kind: BookKind,
) {
  const kindOf = (itemId: string) => kindOfItem(findItem(pack, itemId));

  return kindList(cutToKind(book, kind, kindOf, "all"), kind, kindOf);
}
