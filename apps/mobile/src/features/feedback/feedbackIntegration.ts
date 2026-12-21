import { en } from "@fluency-arcade/core/i18n/en";
import * as Sentry from "@sentry/react-native";

import { BORDER, colors, fonts } from "@/theme/theme";

const text = en.feedback;

/** An ink edge with square corners, as every board in the pixel style has. */
const EDGE = {
  borderWidth: BORDER,
  borderColor: colors.ink,
  borderRadius: 0,
};

const BUTTON_TEXT = {
  fontFamily: fonts.pixelBold,
  fontSize: 17,
  letterSpacing: 2,
  color: colors.ink,
};

/**
 * Sentry's User Feedback form, opened from the account menu's SEND FEEDBACK
 * (ADR 0020), with Sentry's defaults except: only the account id the user
 * context holds (no name or email field), no branding, the light scheme,
 * the interface text from core and the pixel style through its theme and
 * `styles`.
 * Screenshots and shake-to-report stay off, their defaults.
 */
export const feedbackIntegration = Sentry.feedbackIntegration({
  showName: false,
  showEmail: false,
  showBranding: false,
  colorScheme: "light",
  // The sheet the form sits in takes the theme's colours, not `styles`: the
  // whole sheet in the board colour. Its 16dp top corners are fixed in the SDK.
  themeLight: { background: colors.board, foreground: colors.ink },
  formTitle: text.formTitle,
  messageLabel: text.messageLabel,
  // None, not Sentry's English default: the form sets no placeholder colour,
  // and Android's under the app's dark theme is near-white on the board. The
  // label above already asks the question.
  messagePlaceholder: "",
  isRequiredLabel: text.isRequiredLabel,
  submitButtonLabel: text.submit,
  cancelButtonLabel: text.cancel,
  successMessageText: text.success,
  errorTitle: text.errors.title,
  // The message is the form's only field, so an empty one is its only form error.
  formError: text.errors.emptyMessage,
  genericError: text.errors.appGeneric,
  styles: {
    container: { backgroundColor: colors.board },
    title: {
      fontFamily: fonts.pixelBold,
      fontWeight: "normal",
      fontSize: 22,
      letterSpacing: 2,
      color: colors.ink,
    },
    label: {
      fontFamily: fonts.pixel,
      fontSize: 15,
      color: colors.ink,
    },
    input: {
      ...EDGE,
      backgroundColor: colors.board,
      fontFamily: fonts.pixel,
      fontSize: 16,
      color: colors.ink,
    },
    submitButton: { ...EDGE, backgroundColor: colors.accent },
    submitText: BUTTON_TEXT,
    cancelButton: { ...EDGE, backgroundColor: colors.board },
    cancelText: BUTTON_TEXT,
  },
});
