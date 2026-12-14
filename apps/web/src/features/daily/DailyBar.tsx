import Link from "next/link";
import { useTranslations } from "next-intl";

import { EscapeBack } from "../../components/EscapeBack";
import { FlameIcon } from "../../components/icons/FlameIcon";
import { TopBar } from "../../components/TopBar";

import n from "../../components/nav.module.css";
import l from "./dailyLearn.module.css";

/**
 * The learn screen's top bar (board Dl60A*): BACK to the hub, the DAILY
 * strip, the streak (just its number on a phone) and the sound button. The
 * streak is null in the page's fallback, before the account is read: its
 * place is held empty.
 */
export function DailyBar({ streak }: { streak: number | null }) {
  const t = useTranslations();

  return (
    <TopBar
      lead={
        <>
          <EscapeBack href="/" />
          <Link href="/" className={n.back} aria-label={t("nav.backAria")}>
            &lt;<span className={n.backLabel}> {t("nav.back")}</span>
          </Link>
        </>
      }
      title={
        <h1 className={`${n.areaTitle} ${n.areaDaily} ${n.areaTitleInline}`}>
          {t("daily.tag")}
        </h1>
      }
      status={
        <span
          className={`${l.streak} ${streak == null ? l.waiting : ""}`}
          aria-label={
            streak == null
              ? undefined
              : t("daily.learn.streakAria", { n: streak })
          }
        >
          <FlameIcon className={l.flame} />
          <span aria-hidden="true">
            <span className={l.streakLong}>
              {t("daily.learn.streak", { n: streak ?? 0 })}
            </span>
            <span className={l.streakShort}>{streak ?? 0}</span>
          </span>
        </span>
      }
      account={null}
    />
  );
}
