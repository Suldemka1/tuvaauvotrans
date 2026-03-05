'use client';

import { useMemo } from 'react';

import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ConfigProvider, App, theme as antdTheme, type ThemeConfig } from 'antd';
import enUS from 'antd/locale/en_US';
import ruRU from 'antd/locale/ru_RU';
import zhCN from 'antd/locale/zh_CN';

import type { Locale } from '@/i18n/locales';
import { useI18n } from './I18nProvider';
import { useTheme } from './ThemeProvider';

export function AntdProvider({ children }: { children: React.ReactNode }) {
  const { locale } = useI18n();
  const { theme } = useTheme();
  const antdLocale = useMemo(() => {
    const localeMap: Partial<Record<Locale, typeof ruRU>> = {
      ru: ruRU,
      en: enUS,
      zh: zhCN,
    };
    return localeMap[locale] ?? ruRU;
  }, [locale]);
  const themeConfig = useMemo<ThemeConfig>(() => {
    const isDark = theme === 'dark';
    return {
      algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      token: {
        colorPrimary: '#6366F1',
        colorBgBase: isDark ? '#0F172A' : '#f5f7fb',
        colorTextBase: isDark ? '#E2E8F0' : '#0F172A',
        colorBorder: isDark ? 'rgba(255, 255, 255, 0.24)' : 'rgba(15, 23, 42, 0.12)',
        borderRadius: 10,
        fontFamily: 'system-ui, -apple-system, sans-serif',
      },
      components: {
        Card: {
          colorBgContainer: isDark ? 'rgba(255, 255, 255, 0.06)' : '#ffffff',
          boxShadow: isDark ? '0 12px 32px rgba(0, 0, 0, 0.45)' : '0 18px 34px rgba(15, 23, 42, 0.12)',
        },
        Button: {
          borderRadius: 10,
        },
        Input: {
          controlHeight: 44,
          colorBorder: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(15, 23, 42, 0.12)',
          colorBgContainer: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.03)',
        },
        Select: {
          colorBorder: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(15, 23, 42, 0.12)',
          colorBgContainer: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.03)',
          borderRadius: 10,
        },
        Pagination: {
          colorPrimary: '#6366F1',
        },
      },
    };
  }, [theme]);
  return (
    <AntdRegistry>
      <ConfigProvider
        // @ts-expect-error несовпадение типов Locale в antd
        locale={antdLocale}
        theme={themeConfig}
      >
        <App>{children}</App>
      </ConfigProvider>
    </AntdRegistry>
  );
}
