'use client';

import { useMemo } from 'react';

import { Button, Dropdown } from 'antd';

import { localeLabels, SUPPORTED_LOCALES, type Locale } from '@/i18n/locales';
import { useI18n } from '@/providers/I18nProvider';

export function LanguageButton() {
    const { locale, setLocale } = useI18n();
    const items = useMemo(
        () =>
            SUPPORTED_LOCALES.map((item) => ({
                key: item,
                label: localeLabels[item],
                onClick: () => setLocale(item as Locale),
            })),
        [setLocale],
    );
    const label = localeLabels[locale];
    return (
        <Dropdown menu={{ items }} trigger={['click']}>
            <Button
                aria-label={label}
                // icon={icon}
                // onClick={toggleTheme}
                shape="round"
                type="default"
                size="middle"
            >
                {label}
            </Button>
        </Dropdown>
    );
}

