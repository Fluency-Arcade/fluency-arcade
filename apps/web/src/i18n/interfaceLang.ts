import {
  type InterfaceLang,
  interfaceLangOf,
} from "@fluency-arcade/core/i18n/interfaceLangs";
import { getPackShell } from "@fluency-arcade/core/packs/index";

/** A course's interface language: its base language (ADR 0001); the default before one is chosen. */
export const courseLang = (packId: string | null): InterfaceLang =>
  interfaceLangOf(packId == null ? null : getPackShell(packId).meta.base.code);

/**
 * The time zone next-intl is told, the same on the server and the client.
 * Its date formatting goes unused.
 */
export const INTL_TIME_ZONE = "UTC";
