import { TOPICS } from "@fluency-arcade/core/packs/topics";
import { getTranslations } from "next-intl/server";

import { GalleryHead } from "./GalleryHead";
import { Picture } from "./Picture";

import styles from "../duel/game.module.css";
import g from "./gallery.module.css";

/**
 * The gallery while it loads (#1292): its frames with blank canvases, and
 * flat blocks where each name, line and STUDY will be, built from the
 * loaded frame's own parts so nothing moves when the numbers arrive.
 * `shell` is the static page's, before the pack is read: it stands in its
 * own `<main>`, with a frame per topic, as every pack offers them all today.
 */
export async function GallerySkeleton({
  language = null,
  frames = TOPICS.length,
  shell = false,
}: {
  /** The pack's target language; null in the page's shell. */
  language?: string | null;
  /** How many topics the pack offers. */
  frames?: number;
  shell?: boolean;
}) {
  const t = await getTranslations();

  const skeleton = (
    <>
      <p className={styles.srOnly} role="status">
        {t("gallery.loading")}
      </p>
      <div className={g.skeleton} inert>
        <GalleryHead language={language} done={null} />
        <ul className={g.frames}>
          {Array.from({ length: frames }, (_, i) => (
            <li key={i} className={g.frame}>
              <span className={g.wood}>
                <Picture cells={[]} />
              </span>
              <span className={`${g.name} ${g.block} ${g.nameBlock}`} />
              <span className={`${g.line} ${g.block} ${g.lineBlock}`}>
                &nbsp;
              </span>
              <span className={g.studyRow}>
                <span className={`${g.block} ${g.studyBlock}`} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );

  return shell ? <main className={g.body}>{skeleton}</main> : skeleton;
}
