import type { GalleryTopic } from "@fluency-arcade/core/features/gallery/galleryTopics";
import { getTranslations } from "next-intl/server";

import { AccountGate } from "../wordbook/AccountGate";
import { GalleryHead } from "./GalleryHead";
import { Picture } from "./Picture";

import g from "./gallery.module.css";

/**
 * A guest's gallery (#1292): the pack's frames blank and dimmed, each with
 * its topic's name and words, so they show what there is to earn, and the
 * Wordbook's sign-in ask laid over them: under the first row where they are
 * two across, so a phone still shows a row of frames. No STUDY: its row
 * keeps its room, so the frames stay where the skeleton drew them.
 */
export async function GuestGallery({
  language,
  topics,
}: {
  language: string;
  /** The pack's offered topics, nothing met. */
  topics: readonly GalleryTopic[];
}) {
  const t = await getTranslations();

  return (
    <>
      <div className={g.dimmed} inert>
        <GalleryHead
          language={language}
          done={t("gallery.done", { done: 0, of: topics.length })}
        />
      </div>
      <ul className={`${g.frames} ${g.guestFrames}`}>
        {topics.map((at) => (
          <li key={at.topic} className={`${g.frame} ${g.dimmed}`} inert>
            <span className={g.wood}>
              <Picture cells={[]} />
            </span>
            <h2 className={g.name}>{t(`topics.names.${at.topic}`)}</h2>
            <span className={g.line}>
              {t("gallery.painted", { painted: 0, words: at.words })}
            </span>
            <span className={g.studyRow} />
          </li>
        ))}
        <li className={g.ask}>
          {/* Nothing behind the gate: an account's frames come from the server instead. */}
          <AccountGate>{null}</AccountGate>
        </li>
      </ul>
    </>
  );
}
