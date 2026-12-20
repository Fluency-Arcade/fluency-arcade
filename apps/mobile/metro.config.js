// Sentry's Expo config: Expo's default Metro config, plus the debug ids that
// match a release build's source maps to its crash reports (ADR 0020).
const { getSentryExpoConfig } = require("@sentry/react-native/metro");

module.exports = getSentryExpoConfig(__dirname);
