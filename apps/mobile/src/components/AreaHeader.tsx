import { type Href, useRouter } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { PixelButton } from "@/components/ui/PixelButton";
import { SoundButton } from "@/features/sound/SoundButton";
import { goBack } from "@/lib/goBack";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/** The most the device's font size grows a title in the bar: up to 1.5 times text the longest beside the sound button (LEKTIONEN) keeps one line on a 320dp phone; at twice, its letter spacing, which isn't capped, breaks it onto a second. */
const BAR_TITLE_MAX_SCALE = 1.2;

/**
 * An area's top: BACK and the sound button, then the area's title on a strip
 * in its colour (`strip`), with its shadow (`shadow`, black by default), on
 * its own row; `inBar`, for a short title, puts it beside BACK instead
 * (round 77, the web's `.areaTitleInline`). BACK goes to the screen the player came from, or to `back`
 * (the hub by default) when the app opened straight onto this one, unless
 * `onBack` says otherwise (a flashcard session's BACK, to the shelf, read
 * out as `backLabel`). `status` sits beside the sound button (the
 * session's card count). The Wordbook's screens have no sound button
 * (`sound`).
 */
export function AreaHeader({
  title,
  strip,
  shadow = colors.shadow,
  inBar = false,
  back = "/",
  onBack,
  backLabel,
  status,
  sound = true,
}: {
  title: string;
  strip: string;
  shadow?: string;
  inBar?: boolean;
  back?: Href;
  onBack?: () => void;
  backLabel?: string;
  status?: ReactNode;
  sound?: boolean;
}) {
  const t = useTranslations();
  const router = useRouter();

  return (
    <>
      <View style={styles.bar}>
        <PixelButton
          variant="quiet"
          label="<"
          accessibilityLabel={backLabel ?? t("nav.backAria")}
          onPress={onBack ?? (() => goBack(router, back))}
          style={styles.back}
        />
        {inBar && (
          <View
            style={[
              styles.barTitle,
              { backgroundColor: strip, boxShadow: pixelShadow(5, shadow) },
            ]}
          >
            <Text
              accessibilityRole="header"
              maxFontSizeMultiplier={BAR_TITLE_MAX_SCALE}
              style={styles.barTitleText}
            >
              {title}
            </Text>
          </View>
        )}
        <View style={styles.side}>
          {status}
          {sound && <SoundButton />}
        </View>
      </View>
      {!inBar && (
        <Text
          accessibilityRole="header"
          style={[
            styles.title,
            {
              backgroundColor: strip,
              borderColor: strip,
              boxShadow: pixelShadow(6, shadow),
            },
          ]}
        >
          {title}
        </Text>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    gap: 10,
    // In line with the title strip's right edge, clear of its shadow.
    marginRight: 8,
  },
  // One width at every font size, so large text leaves the title its room.
  back: { width: 44, paddingHorizontal: 0 },
  side: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginLeft: "auto",
  },
  barTitle: {
    flexShrink: 1,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 14,
  },
  barTitleText: {
    fontFamily: fonts.pixelBold,
    fontSize: 16,
    letterSpacing: 3,
    color: colors.ink,
  },
  title: {
    marginTop: 14,
    // Room for the strip's shadow.
    marginRight: 8,
    paddingVertical: 8,
    fontFamily: fonts.pixelBold,
    fontSize: 18,
    letterSpacing: 5,
    color: colors.ink,
    textAlign: "center",
    borderWidth: BORDER,
  },
});
