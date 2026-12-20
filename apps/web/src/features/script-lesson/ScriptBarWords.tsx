import type { AskedScript } from "@fluency-arcade/core/features/level-check/levelCheck";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import n from "../../components/nav.module.css";
import l from "../level-check/level.module.css";

/**
 * The script lesson bar after BACK: the LEARN … strip, then the corner
 * with GROUP n OF 8 (n/8 on a phone, `group` 0-based) and `skip`. Shared by
 * the bar and its fallback, so the fallback's words are the screen's and
 * take the same room.
 */
export function ScriptBarWords({
  script,
  group,
  of,
  skip,
}: {
  script: AskedScript;
  group: number;
  of: number;
  skip: ReactNode;
}) {
  const t = useTranslations();

  return (
    <>
      <h1 className={`${n.areaTitle} ${l.strip}`}>
        {t(`script.${script}.title`)}
      </h1>
      <div className={n.barCorner}>
        <span className={l.stepText}>
          <span className={l.wide}>
            {t("script.group", { n: group + 1, of })}
          </span>
          <span className={l.narrow}>
            {t("script.groupShort", { n: group + 1, of })}
          </span>
        </span>
        {skip}
      </div>
    </>
  );
}
