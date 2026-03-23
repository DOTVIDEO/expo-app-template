import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from '../locales/en.json';
import fr from '../locales/fr.json';

const LANGUAGE_KEY = '@app_language';

export const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
];

const resources = { en, fr };

const getInitialLanguage = async () => {
  try {
    const saved = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (saved && resources[saved]) return saved;
  } catch (e) {
    // ignore
  }

  const systemLang = Localization.getLocales()?.[0]?.languageCode || 'en';
  return resources[systemLang] ? systemLang : 'en';
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    compatibilityJSON: 'v4',
  });

export const initI18n = async () => {
  const lang = await getInitialLanguage();
  await i18n.changeLanguage(lang);
  return lang;
};

export const changeLanguage = async (langCode) => {
  await i18n.changeLanguage(langCode);
  await AsyncStorage.setItem(LANGUAGE_KEY, langCode);
};

export const getCurrentLanguage = () => i18n.language;

export default i18n;
