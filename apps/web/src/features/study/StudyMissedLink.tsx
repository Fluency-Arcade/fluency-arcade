import Link from "next/link";
import { useTranslations } from "next-intl";

import { buttonClass } from "../../components/ui/Button";
import { type MissedSet, studyMissedHref } from "./missedLink";

/**
 * A game over's STUDY MISSED (N) (#925): study mode on the words the run
 * missed (`missedStudyIds`), for a guest too, who finds the deck locked
 * there. Nothing when the run missed none.
 */
export function StudyMissedLink({
  missed,
  className,
}: {
  missed: MissedSet;
  className?: string;
}) {
  const t = useTranslations();
  const n = missed.itemIds.length;

  return (
    n > 0 && (
      <Link
        href={studyMissedHref(missed.itemIds, missed.from)}
        className={buttonClass(className, "outlined")}
      >
        {t("studyMissed", { n })}
      </Link>
    )
  );
}
