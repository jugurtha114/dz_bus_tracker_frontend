import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import { I18nManager } from 'react-native';

import en from './locales/en.json';
import fr from './locales/fr.json';
import ar from './locales/ar.json';

/**
 * Reads the persisted language from AsyncStorage synchronously-ish.
 * We fall back to the device locale if nothing is stored yet.
 */
function detectLanguage(): string {
  // expo-localization gives us the device locale
  const locale = Localization.getLocales()[0]?.languageCode ?? 'fr';
  if (locale.startsWith('ar')) return 'ar';
  if (locale.startsWith('en')) return 'en';
  return 'fr';
}

/**
 * Apply RTL layout direction for Arabic.
 * Must be called both on startup and whenever the language changes.
 */
function applyRTL(lang: string) {
  const isArabic = lang === 'ar';
  // allowRTL must be called before forceRTL
  I18nManager.allowRTL(isArabic);
  I18nManager.forceRTL(isArabic);
}

const detectedLanguage = detectLanguage();

// Apply RTL before the first render so the layout direction is correct from start
applyRTL(detectedLanguage);

const languageDetector = {
  type: 'languageDetector' as const,
  async: false,
  detect: () => detectedLanguage,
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

// Apply RTL whenever the language is changed at runtime (e.g. via LanguagePicker)
i18next.on('languageChanged', (lang: string) => {
  applyRTL(lang);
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
