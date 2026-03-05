# Internationalization setup

- Supported locales: `ru`, `ty`, `mn`, `en`, `zh`. Default locale: `ru`.
- Messages live in `src/i18n/messages`. Only Russian is filled; other locales are empty placeholders for translators.
- Runtime context: `I18nProvider` from `src/providers/I18nProvider.tsx` (already wired in `src/app/layout.tsx`).
- Hook: `useI18n()` returns `{ locale, setLocale, translate }`.
- Optional UI: `LanguageSwitcher` component (`src/components/language-switcher.tsx`) that calls `setLocale` and persists the choice in `localStorage`.

## Adding translations

1) Add keys to `src/i18n/messages/ru.ts`.  
2) Copy the same keys into other locale files with translated values.  
3) Use `translate('your.key')` in client components. Prefer typed constants for keys where possible.  
4) Ant Design locale switches automatically for `ru`, `en`, `zh`; other locales fall back to Russian until Ant Design locales are added.

