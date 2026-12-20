import { en } from "@fluency-arcade/core/i18n/en";
import * as Sentry from "@sentry/nextjs";

import { EVENTS_PER_PAGE_LOAD, SENTRY_OPTIONS } from "@/config/sentry";
import { eventCap } from "@/lib/eventCap";

const allow = eventCap(EVENTS_PER_PAGE_LOAD);
const text = en.feedback;

Sentry.init({
  ...SENTRY_OPTIONS,
  // Noise we can't fix: browser quirks and requests cut off while offline.
  ignoreErrors: [
    "ResizeObserver loop",
    // Exact, so "Failed to fetch dynamically imported module" (a tab on an older deploy) still reports.
    /^Failed to fetch$/,
    "NetworkError when attempting to fetch resource",
    "Load failed",
    "AbortError",
  ],
  // Errors thrown by browser extensions, not by the game.
  denyUrls: [/^(chrome|moz|safari(-web)?)-extension:\/\//],
  beforeSend: (event) => (allow() ? event : null),
  integrations: [
    // User Feedback, opened from the account menu's SEND FEEDBACK row (ADR 0020).
    // The bundled one, so nothing loads from Sentry's CDN when it opens.
    Sentry.feedbackIntegration({
      autoInject: false,
      // Only the account id the user context holds: no name or email.
      showName: false,
      showEmail: false,
      showBranding: false,
      colorScheme: "light",
      formTitle: text.formTitle,
      messageLabel: text.messageLabel,
      messagePlaceholder: text.messagePlaceholder,
      isRequiredLabel: text.isRequiredLabel,
      submitButtonLabel: text.submit,
      cancelButtonLabel: text.cancel,
      successMessageText: text.success,
      addScreenshotButtonLabel: text.addScreenshot,
      removeScreenshotButtonLabel: text.removeScreenshot,
      confirmButtonLabel: text.confirm,
      highlightToolText: text.highlight,
      hideToolText: text.hide,
      removeHighlightText: text.removeHighlight,
      errorEmptyMessageText: text.errors.emptyMessage,
      errorNoClientText: text.errors.noClient,
      errorTimeoutText: text.errors.timeout,
      errorForbiddenText: text.errors.forbidden,
      errorGenericText: text.errors.generic,
    }),
  ],
});
