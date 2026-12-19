import {
  type MissedSet,
  studyMissedHref,
} from "@fluency-arcade/core/features/study/missedLink";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { BookIcon } from "../../components/icons/BookIcon";
import { buttonClass } from "../../components/ui/Button";

import styles from "./studyMissed.module.css";

/**
 * A game over's STUDY MISSED (N) (#925): study mode on the words the run
 * missed (`missedStudyIds`), for a guest too, who finds the deck locked
 * there. START's pixel button in teal (#946); the screen's class sets its
 * height. Nothing when the run missed none.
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
        className={buttonClass(`${styles.studyMissed} ${className}`, "primary")}
      >
        <BookIcon className={styles.book} />
        {t("studyMissed", { n })}
      </Link>
    )
  );
}
