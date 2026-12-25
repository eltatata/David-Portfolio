import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { translations } from './translations';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: { common: typeof translations.en };
  }
}

i18n.use(initReactI18next).init({
  resources: {
    en: { common: translations.en },
    es: { common: translations.es },
  },
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  interpolation: { escapeValue: false },
});

export default i18n;
