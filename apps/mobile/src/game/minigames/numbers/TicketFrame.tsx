import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { FitWidth } from "./FitWidth";

/** The perforation's dashes down the stub's edge: 4 points of ink, then 5 of gap. */
const PERF_DASHES = 12;

/** The barcode's bars, left to right, in points: ink then gap, repeated. */
const BARS = [3, 2, 1, 3] as const;

/**
 * A ticket (round 63, `Tk63Tickets`, as a phone draws it): its red stub
 * with the kind and its number, the perforation, the body with the question
 * over `children`, and the barcode. Without `ask` (folded: the keyboard up
 * on a short phone, #1173) it has neither question nor barcode, so the
 * boxes keep what width there is. `blank` is the ready screen's, greyed
 * out in the printer with its words hidden.
 */
export function TicketFrame({
  stub,
  no,
  ask,
  blank = false,
  children,
}: {
  stub: string;
  no: string;
  ask?: string;
  blank?: boolean;
  children: ReactNode;
}) {
  return (
    <View style={[styles.ticket, blank && styles.blank]}>
      <View style={[styles.stub, blank && styles.blankStub]}>
        <Text style={[styles.stubKind, blank && styles.hidden]}>{stub}</Text>
        <Text style={styles.stubNo}>{no}</Text>
      </View>
      <View style={styles.perf}>
        {/* Out of the flow: the stub and the body set the ticket's height, and the dashes are cut to it. */}
        <View style={styles.dashes}>
          {/* Index keys: the dashes are fixed. */}
          {Array.from({ length: PERF_DASHES }, (_, i) => (
            <View key={i} style={styles.dash} />
          ))}
        </View>
      </View>
      <View style={styles.body}>
        {ask !== undefined && (
          <Text style={[styles.ask, blank && styles.hidden]}>{ask}</Text>
        )}
        <FitWidth>{children}</FitWidth>
      </View>
      {ask !== undefined && (
        <View style={styles.barcode}>
          {/* Index keys: the bars are fixed. */}
          {Array.from({ length: 6 }, () => BARS)
            .flat()
            .map((w, i) => (
              <View
                key={i}
                style={{
                  width: w,
                  backgroundColor: i % 2 === 0 ? colors.ink : undefined,
                }}
              />
            ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ticket: {
    flexDirection: "row",
    alignSelf: "stretch",
    backgroundColor: colors.accentPale,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(6, colors.ink),
  },
  // In the printer, greyed out until START.
  blank: { opacity: 0.45, boxShadow: undefined },
  stub: {
    flexShrink: 0,
    justifyContent: "space-between",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: colors.rival,
  },
  blankStub: { backgroundColor: colors.line },
  stubKind: {
    fontFamily: fonts.pixelBold,
    fontSize: 14,
    letterSpacing: 2,
    color: colors.board,
  },
  stubNo: {
    fontFamily: fonts.pixelBold,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.board,
  },
  hidden: { opacity: 0 },
  perf: { width: 4, overflow: "hidden" },
  dashes: { position: "absolute", top: 0, right: 0, left: 0, gap: 5 },
  dash: { height: 4, backgroundColor: colors.ink },
  body: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 11,
  },
  ask: {
    alignSelf: "flex-start",
    fontFamily: fonts.pixelBold,
    fontSize: 14,
    letterSpacing: 1,
    color: colors.ink,
  },
  barcode: {
    flexDirection: "row",
    width: 24,
    marginVertical: 10,
    marginRight: 8,
    overflow: "hidden",
  },
});
