import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';


import enTranslation from './locales/en/translation.json';
import hiTranslation from './locales/hi/translation.json';
import arbTranslation from './locales/ar/translation.json';


const resources = {
  en: { translation: enTranslation },
  hi: { translation: hiTranslation },
  ar: { translation: arbTranslation },
};

const detectionOptions = {

  order: ['localStorage', 'navigator', 'htmlTag'],

  caches: ['localStorage'],

  lookupLocalStorage: 'i18nextLng',
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    detection: detectionOptions,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
