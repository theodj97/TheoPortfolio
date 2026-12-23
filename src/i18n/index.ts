import { en, type Dictionary } from './en';
import { es } from './es';
import { fr } from './fr';

export type { Dictionary };

export const locales = ['en', 'es', 'fr'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

/** French puts a space before : ; ! ? and that space must never break the line. */
function frenchSpacing<T>(value: T): T {
  if (typeof value === 'string') return value.replace(/ ([:;!?])/g, '\u202f$1') as T;
  if (Array.isArray(value)) return value.map(frenchSpacing) as T;
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, frenchSpacing(v)])) as T;
  }
  return value;
}

export const dictionaries: Record<Locale, Dictionary> = { en, es, fr: frenchSpacing(fr) };

export const localeNames: Record<Locale, string> = { en: 'English', es: 'Español', fr: 'Français' };

export function localePath(locale: Locale): string {
  return locale === defaultLocale ? '/' : `/${locale}/`;
}
