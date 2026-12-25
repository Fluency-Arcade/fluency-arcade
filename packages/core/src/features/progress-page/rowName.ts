import { type LangText, langText } from "../../game/types.ts";
import type { Topic } from "../../packs/topics.ts";
import type { GrammarItem, LanguagePack } from "../../packs/types.ts";
import { type FocusKey, focusKindName } from "../wordbook/focusKindName.ts";
import type { RowKey } from "./breakdown.ts";

/** A row's interface text: an app's translator (next-intl's on the web, use-intl's in the mobile app), which reads these keys. */
type RowCopy = (
  key:
    | FocusKey
    | `modes.${Extract<RowKey, { by: "game" }>["key"]}`
    | `difficulty.names.${Extract<RowKey, { by: "difficulty" }>["key"]}`
    | `topics.names.${Topic}`
    | `progressPage.breakdown.skills.${Extract<RowKey, { by: "skill" }>["key"]}`
    | `progressPage.breakdown.${"inGame" | "inDifficulty" | "inPrompt" | "inTopic" | "forGrammar" | "forSkill"}`,
  values?: Record<string, string>,
) => string;

/** A breakdown row's name: as the row shows it, in words for accessibility labels (`spoken`), and as its charts' captions name it (`where`, "in Word Strike"). */
type RowName = { name: string; spoken: string; where: string };

/** How the BREAKDOWN table names a skill, game, difficulty, prompt kind or topic row; a grammar row is named by its grammar point. */
export function rowName(
  k: Exclude<RowKey, { by: "grammar" }>,
  pack: Pick<LanguagePack, "meta">,
  t: RowCopy,
): RowName {
  switch (k.by) {
    // Kept as it reads in a sentence ("other words", German's "Nomen"), so only the row's name is in capitals.
    case "skill": {
      const name = t(`progressPage.breakdown.skills.${k.key}`);

      return {
        name: name.toUpperCase(),
        spoken: name,
        where: t("progressPage.breakdown.forSkill", { name }),
      };
    }

    case "game": {
      const name = t(`modes.${k.key}`);

      return {
        name: name.toUpperCase(),
        spoken: name,
        where: t("progressPage.breakdown.inGame", { name }),
      };
    }

    case "difficulty": {
      const name = t(`difficulty.names.${k.key}`);

      return {
        name,
        spoken: name,
        where: t("progressPage.breakdown.inDifficulty", {
          name: name.toLowerCase(),
        }),
      };
    }

    case "prompt": {
      const name = focusKindName(k.key, pack, t);

      return {
        name: name.toUpperCase(),
        spoken: name,
        where:
          k.key === "gap" || k.key === "matching"
            ? t("progressPage.breakdown.inGame", { name: name.toLowerCase() })
            : t("progressPage.breakdown.inPrompt", { name }),
      };
    }

    case "topic": {
      const name = t(`topics.names.${k.key}`);

      return {
        name,
        spoken: name.toLowerCase(),
        where: t("progressPage.breakdown.inTopic", {
          name: name.toLowerCase(),
        }),
      };
    }
  }
}

/**
 * How the BREAKDOWN table names a grammar row (#1032): its form in the
 * target language and its meaning in capitals in the base language
 * (`은/는 TOPIC PARTICLE`), in words meaning first ("Topic particle 은/는"),
 * and its charts' captions by its form ("for 은/는").
 */
export function grammarRowName(
  point: Pick<GrammarItem, "target" | "base">,
  pack: Pick<LanguagePack, "meta">,
  t: RowCopy,
): { form: LangText; meaning: LangText; spoken: string; where: string } {
  const { target, base } = pack.meta;

  return {
    form: langText(target, point.target),
    meaning: langText(base, point.base.toUpperCase()),
    spoken: `${point.base.charAt(0).toUpperCase()}${point.base.slice(1)} ${point.target}`,
    where: t("progressPage.breakdown.forGrammar", { name: point.target }),
  };
}
