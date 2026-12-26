import { LABELS } from "@fluency-arcade/core/features/wordbook/itemLabel";
import { getTranslations } from "next-intl/server";

import { ChevronIcon } from "../../components/icons/ChevronIcon";
import { Bar } from "../../components/Skeleton";
import { DueBlock } from "./DuePractice";
import { LABEL_CLASS, LabelMeter } from "./GroupHead";
import { ProgressChartsSkeleton } from "./ProgressCharts";

import b from "./boards.module.css";
import w from "./wordbook.module.css";

/** Trouble word and meaning widths in px, as round 56's loading board draws them. */
const ROWS = [
  [70, 210],
  [84, 150],
  [64, 230],
  [76, 140],
  [56, 190],
] as const;

/** The trouble words' box: a row per word, flat blocks for it and its meaning, and its figures' own text unseen, so they take the lines the language needs. */
async function TroubleBoxSkeleton() {
  const t = await getTranslations();

  return (
    <div className={b.troubleBox}>
      {ROWS.map(([word, meaning]) => (
        <span key={word} className={b.troubleRow}>
          <span className={b.troubleWord}>
            <span
              className={`${b.block} ${b.wordBlock}`}
              style={{ width: word }}
            />
            <span
              className={`${b.block} ${b.meaningBlock}`}
              style={{ width: meaning }}
            />
          </span>
          <span className={b.troubleStat}>
            <span className={`${b.troubleRight} ${b.block} ${b.unseen}`}>
              {t("wordbook.focus.troubleRight", { right: 0, total: 0 })}
            </span>
            <span className={`${b.troubleMissed} ${b.block} ${b.unseen}`}>
              {t("wordbook.focus.troubleMissed", { n: 0 })}
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}

/** WEAKEST TOPIC's, TRIPS YOU UP's, MIXED UP's (`pair`, its room for two words) or RIGHT BUT SLOW's caption, flat blocks for its name and figure line, and its button (STUDY or PLAY). */
function NamePart({
  caption,
  action,
  pair = false,
}: {
  caption: string;
  action: string;
  pair?: boolean;
}) {
  return (
    <div className={b.part}>
      <span className={`${b.caption} ${b.partTitle}`}>{caption}</span>
      <span className={pair ? `${b.weakRow} ${b.pairRow}` : b.weakRow}>
        <span className={b.weakTopic}>
          <span className={`${b.block} ${b.nameBlock}`} />
          <span className={`${b.block} ${b.solidBlock}`} />
        </span>
        <span className={`${w.gold} ${b.action}`}>{action}</span>
      </span>
    </div>
  );
}

/** FOCUS TODAY while it loads: its two groups, as `FocusBoard` lays them out. */
async function FocusSkeleton() {
  const t = await getTranslations();
  const play = t("wordbook.play");

  return (
    <section className={`${b.board} ${b.focus}`}>
      <div className={b.boardHead}>
        <h2 className={b.title}>{t("wordbook.focus.title")}</h2>
      </div>
      <div className={b.focusMain}>
        <div className={b.due}>
          <span className={`${b.caption} ${b.partTitle}`}>
            {t("wordbook.focus.dueTitle")}
          </span>
          <DueBlock />
        </div>
        <div className={b.part}>
          <span className={`${b.caption} ${b.partTitle}`}>
            {t("wordbook.focus.troubleTitle")}
          </span>
          <TroubleBoxSkeleton />
        </div>
      </div>
      <div className={b.focusSide}>
        <NamePart
          caption={t("wordbook.focus.weakTopicTitle")}
          action={t("study.study")}
        />
        <NamePart caption={t("wordbook.focus.tripsTitle")} action={play} />
        <NamePart
          caption={t("wordbook.focus.mixedTitle")}
          action={t("study.study")}
          pair
        />
        <NamePart
          caption={t("wordbook.focus.slowTitle")}
          action={t("study.study")}
        />
      </div>
    </section>
  );
}

/**
 * FOCUS TODAY and PROGRESS while they load (rounds 52 and 56, loading):
 * their headings and labels in place, flat blocks where the numbers, bars,
 * PRACTISE, the trouble words, the weakest topic, TRIPS YOU UP, MIXED UP and RIGHT BUT SLOW go, in the boards' own classes so nothing moves when they
 * arrive. Inside the Wordbook's inert skeleton.
 */
export async function BoardsSkeleton() {
  const t = await getTranslations();

  return (
    <div className={b.band}>
      <FocusSkeleton />
      <section className={`${b.board} ${b.progress}`}>
        <div className={b.boardHead}>
          <h2 className={b.title}>{t("wordbook.progress.title")}</h2>
          <span className={b.since}>
            <Bar width={12} />
          </span>
        </div>
        <div className={b.counts}>
          {LABELS.map((label) => (
            <span key={label} className={`${b.count} ${LABEL_CLASS[label]}`}>
              <span className={b.countName}>
                <LabelMeter label={label} />
                {t(`wordbook.labels.${label}`)}
              </span>
              <span className={`${b.block} ${b.countBlock}`} />
              {label === "due" && (
                <span className={b.tomorrow}>
                  <span className={`${b.block} ${b.tomorrowBlock}`} />
                </span>
              )}
            </span>
          ))}
        </div>
        <ProgressChartsSkeleton />
        <span className={b.allProgress}>
          {t("wordbook.progress.allProgress")}
          <ChevronIcon className={b.allProgressIcon} />
        </span>
      </section>
    </div>
  );
}
