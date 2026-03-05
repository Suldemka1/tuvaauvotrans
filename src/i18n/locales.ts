export const SUPPORTED_LOCALES = ['ru', 'ty', 'mn', 'en', 'zh'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'ru';

export const localeLabels: Record<Locale, string> = {
  ru: 'Русский',
  ty: 'Тыва дыл',
  mn: 'Монгол',
  en: 'English',
  zh: '中国人',
};

export function isLocale(value: string): value is Locale {
  return SUPPORTED_LOCALES.includes(value as Locale);
}

