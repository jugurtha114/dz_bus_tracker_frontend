import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { I18nManager } from 'react-native';
import i18next from '@i18n/index';
import { SUPPORTED_LOCALES, LOCALE_LABELS, type SupportedLocale } from '@i18n/index';
import { useUIStore } from '@stores/ui.store';

export function LanguagePicker() {
  const { locale, setLocale } = useUIStore();

  const changeLocale = (l: SupportedLocale) => {
    i18next.changeLanguage(l);
    setLocale(l);
    if (l === 'ar') {
      I18nManager.forceRTL(true);
    } else {
      I18nManager.forceRTL(false);
    }
  };

  return (
    <View className="flex-row gap-2">
      {SUPPORTED_LOCALES.map((l) => (
        <TouchableOpacity
          key={l}
          onPress={() => changeLocale(l)}
          className={`px-3 py-2 rounded-lg min-h-[44px] justify-center ${locale === l ? 'glass-primary' : 'glass-card'}`}
          accessibilityLabel={LOCALE_LABELS[l]}
        >
          <Text className={`text-sm font-semibold ${locale === l ? 'text-primary' : 'text-text-secondary'}`}>
            {LOCALE_LABELS[l]}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
