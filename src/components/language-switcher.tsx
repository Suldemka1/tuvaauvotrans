'use client';

import { useMemo } from 'react';

import { Select } from 'antd';

import { localeLabels, SUPPORTED_LOCALES, type Locale } from '@/i18n/locales';
import { useI18n } from '@/providers/I18nProvider';

export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();
  const options = useMemo(
    () =>
      SUPPORTED_LOCALES.map((item) => ({
        value: item,
        label: localeLabels[item],
      })),
    [],
  );
  return (
    <Select
      size="small"
      value={locale}
      onChange={(value) => setLocale(value as Locale)}
      options={options}
      style={{ width: 160 }}
    />
  );
}

