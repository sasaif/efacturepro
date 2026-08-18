import { fr, type Messages } from "@/lib/i18n/fr";

/** Locale active. Remplacer par un cookie / header pour l’i18n réelle. */
export const defaultLocale = "fr" as const;
export type Locale = typeof defaultLocale;

export function getMessages(locale: Locale = defaultLocale): Messages {
  void locale;
  return fr;
}
