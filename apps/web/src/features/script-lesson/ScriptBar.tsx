"use client";

import type { AskedScript } from "@fluency-arcade/core/features/level-check/levelCheck";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { EscapeBack } from "../../components/EscapeBack";
import { buttonClass } from "../../components/ui/Button";
import { ScriptBarWords } from "./ScriptBarWords";

import n from "../../components/nav.module.css";
import l from "../level-check/level.module.css";
import s from "./script.module.css";

/**
 * The script lesson's top bar, in the level check's style: BACK, the LEARN
 * … strip, GROUP n OF 8 (n/8 on a phone) and SKIP, which leaves as BACK
 * does. `group` is 0-based.
 */
export function ScriptBar({
  script,
  group,
  of,
  leave,
}: {
  script: AskedScript;
  group: number;
  of: number;
  leave: "/" | "/arcade";
}) {
  const t = useTranslations();

  return (
    <header className={`${n.bar} ${l.bar}`}>
      <div className={n.barLead}>
        <EscapeBack href={leave} />
        <Link href={leave} className={n.back} aria-label={t("nav.backAria")}>
          &lt;<span className={n.backLabel}> {t("nav.back")}</span>
        </Link>
      </div>
      <ScriptBarWords
        script={script}
        group={group}
        of={of}
        skip={
          <Link
            href={leave}
            className={buttonClass(`${l.skip} ${s.link}`, "outlined")}
          >
            {t("script.skip")}
          </Link>
        }
      />
    </header>
  );
}
