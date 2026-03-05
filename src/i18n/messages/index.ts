import { DEFAULT_LOCALE, type Locale } from '../locales';
import ruMessages from './ru';

export const messagesByLocale: Record<Locale, Record<string, string>> = {
  ru: ruMessages,
  ty: {},
  mn: {},
  en: {},
  zh: {},
};

export function getMessages(locale: Locale): Record<string, string> {
  return messagesByLocale[locale] && Object.keys(messagesByLocale[locale]).length > 0
    ? messagesByLocale[locale]
    : messagesByLocale[DEFAULT_LOCALE];
}

