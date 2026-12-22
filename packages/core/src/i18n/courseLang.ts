import { getPackShell } from "../packs/index.ts";
import { type InterfaceLang, interfaceLangOf } from "./interfaceLangs.ts";

/** A course's interface language: its base language (ADR 0001); the default before one is chosen. */
export const courseLang = (packId: string | null): InterfaceLang =>
  interfaceLangOf(packId == null ? null : getPackShell(packId).meta.base.code);
