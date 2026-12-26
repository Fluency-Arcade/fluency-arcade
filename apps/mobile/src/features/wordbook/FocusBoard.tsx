import type { DueNow } from "@fluency-arcade/core/features/wordbook/dueToday";
import type { FocusToday } from "@fluency-arcade/core/features/wordbook/wordbook";
import type { LanguagePack } from "@fluency-arcade/core/packs/types";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";

import { boardStyles } from "./boardStyles";
import { DuePractice } from "./DuePractice";
import { focusStyles } from "./focusStyles";
import { MixedUp } from "./MixedUp";
import { RightButSlow } from "./RightButSlow";
import { TripsYouUp } from "./TripsYouUp";
import { TroubleWords } from "./TroubleWords";
import { WeakestTopic } from "./WeakestTopic";

/**
 * FOCUS TODAY (round 56, option F, board Wb56FPhone), as the web's: one
 * wide PRACTISE N DUE over the DUE items, then the trouble words and the
 * weakest topic (#1056), the way that trips the player up (#1211), and
 * the words mixed up and slow (#1213), each left out when there is none. A new
 * account, with nothing answered: a line and LESSONS, where a word is
 * shown before it is asked (#1342).
 */
export function FocusBoard({
  pack,
  today,
  due,
}: {
  pack: LanguagePack;
  /** Null for a new account. */
  today: FocusToday | null;
  /** The DUE items the search and filters match; null for a new account. */
  due: DueNow | null;
}) {
  const t = useTranslations();
  const router = useRouter();

  return (
    <View style={boardStyles.board}>
      <View style={boardStyles.head}>
        <Text accessibilityRole="header" style={boardStyles.title}>
          {t("wordbook.focus.title")}
        </Text>
      </View>
      {today && due ? (
        <>
          <DuePractice pack={pack} due={due} answerMs={today.answerMs} />
          <TroubleWords pack={pack} trouble={today.trouble} />
          {today.weakTopic && <WeakestTopic weak={today.weakTopic} />}
          {today.weakWay && <TripsYouUp pack={pack} weak={today.weakWay} />}
          {today.mixedUp && <MixedUp pack={pack} pair={today.mixedUp} />}
          {today.slow && <RightButSlow pack={pack} slow={today.slow} />}
        </>
      ) : (
        <>
          <Text style={boardStyles.text}>
            {t("wordbook.focus.nothingLessons")}
          </Text>
          <PixelButton
            label={t("lessons.title")}
            onPress={() => router.push("/study/lessons")}
            style={focusStyles.action}
            labelStyle={focusStyles.actionLabel}
          />
        </>
      )}
    </View>
  );
}
