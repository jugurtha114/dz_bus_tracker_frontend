import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import en from './locales/en.json';
import fr from './locales/fr.json';
import ar from './locales/ar.json';

const languageDetector = {
  type: 'languageDetector' as const,
  async: false,
  detect: () => {
    const locale = Localization.getLocales()[0]?.languageCode ?? 'fr';
    if (locale.startsWith('ar')) return 'ar';
    if (locale.startsWith('en')) return 'en';
    return 'fr';
  },
  init: () => {},
  cacheUserLanguage: () => {},
};

i18next
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'fr',
    resources: {
      en: { translation: en },
      fr: { translation: fr },
      ar: { translation: ar },
    },
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

export default i18next;
export { i18next };

export type SupportedLocale = 'en' | 'fr' | 'ar';
export const SUPPORTED_LOCALES: SupportedLocale[] = ['en', 'fr', 'ar'];
export const LOCALE_LABELS: Record<SupportedLocale, string> = {
  en: 'English',
  fr: 'Français',
  ar: 'العربية',
};
export const RTL_LOCALES: SupportedLocale[] = ['ar'];
export const isRTL = (locale: SupportedLocale) => RTL_LOCALES.includes(locale);
