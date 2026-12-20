import { langText } from "@fluency-arcade/core/game/types";
import type {
  GrammarItem,
  LanguagePack,
} from "@fluency-arcade/core/packs/types";
import { useTranslations } from "next-intl";
import { use } from "react";

import { LangSpan } from "../../components/LangSpan";
import { Button } from "../../components/ui/Button";
import { FocusStart } from "../duel/ReadyStart";

import c from "./chips.module.css";

/**
 * The grammar point a Learn page chose (#1031), at the end of the ready
 * screen's row: its form and name, and a × that goes back to the player's own
 * settings, putting focus on START as it goes.
 */
export function GrammarChip({
  pack,
  point,
  onClear,
}: {
  pack: LanguagePack;
  point: GrammarItem;
  onClear: () => void;
}) {
  const t = useTranslations();
  const focusStart = use(FocusStart);
  const name = langText(pack.meta.base, point.base.toUpperCase());

  return (
    <div className={`${c.chip} ${c.grammar}`}>
      <LangSpan
        t={langText(pack.meta.target, point.target)}
        className={c.grammarForm}
      />
      <LangSpan t={name} />
      <Button
        className={c.grammarClear}
        aria-label={t("readyChips.grammarClear", {
          form: point.target,
          name: point.base,
        })}
        onClick={() => {
          focusStart();
          onClear();
        }}
      >
        ×
      </Button>
    </div>
  );
}
