'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { getMessages, messagesByLocale } from '@/i18n/messages';
import { DEFAULT_LOCALE, type Locale, SUPPORTED_LOCALES } from '@/i18n/locales';

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  translate: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, updateLocale] = useState<Locale>(DEFAULT_LOCALE);
  useEffect(() => {
    const savedLocale = typeof window === 'undefined' ? undefined : window.localStorage.getItem('locale');
    if (savedLocale && SUPPORTED_LOCALES.includes(savedLocale as Locale)) {
      updateLocale(savedLocale as Locale);
    }
  }, []);
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);
  const setLocale = useCallback((nextLocale: Locale) => {
    if (!SUPPORTED_LOCALES.includes(nextLocale)) {
      return;
    }
    updateLocale(nextLocale);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('locale', nextLocale);
      document.documentElement.lang = nextLocale;
    }
  }, []);
  const translate = useCallback(
    (key: string) => {
      const currentMessages = messagesByLocale[locale];
      if (currentMessages && currentMessages[key]) {
        return currentMessages[key];
      }
      const fallbackMessages = getMessages(DEFAULT_LOCALE);
      if (fallbackMessages[key]) {
        return fallbackMessages[key];
      }
      return key;
    },
    [locale],
  );
  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      translate,
    }),
    [locale, setLocale, translate],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return context;
}

