import type { LanguagePack } from "../../packs/types.ts";
import type { FocusKind } from "./focusKinds.ts";

/** The interface text keys a focus kind's name reads. */
export type FocusKey =
  "practice.directionWay" | `wordbook.focus.kinds.${"gap" | "matching"}`;

/** A focus kind's interface text: an app's translator (next-intl's on the web, use-intl's in the mobile app), which reads these keys. */
type FocusCopy = (key: FocusKey, values?: Record<string, string>) => string;

/** A prompt kind as players see it: "Korean to English", "Gap sentences". */
export function focusKindName(
  kind: FocusKind,
  pack: Pick<LanguagePack, "meta">,
  t: FocusCopy,
): string {
  const { base, target } = pack.meta;

  switch (kind) {
    case "toBase":
      return t("practice.directionWay", { from: target.name, to: base.name });
    case "toTarget":
      return t("practice.directionWay", { from: base.name, to: target.name });
    case "gap":
    case "matching":
      return t(`wordbook.focus.kinds.${kind}`);
  }
}
