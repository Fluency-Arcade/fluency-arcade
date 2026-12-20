import type { LangText } from "@fluency-arcade/core/game/types";
import { Fragment } from "react";

/**
 * A grammar point's forms (`mon/ma/mes/…`, one long word) tagged with their
 * language, a line free to break after each slash before anywhere else.
 */
export function GrammarForm({
  t,
  className,
}: {
  t: LangText;
  className?: string;
}) {
  return (
    <span lang={t.lang} dir={t.dir} className={className}>
      {t.text.split("/").map((part, i) => (
        // Index keys: the text is fixed while shown.
        <Fragment key={i}>
          {i > 0 && (
            <>
              /<wbr />
            </>
          )}
          {part}
        </Fragment>
      ))}
    </span>
  );
}
