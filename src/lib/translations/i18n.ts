import { createInstance } from 'i18next';
import { translations, type Language } from './translations';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: { common: typeof translations.en };
  }
}

const create = (lng: Language) => {
  const instance = createInstance({
    resources: { [lng]: { common: translations[lng] } },
    lng,
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    initAsync: false,
  });
  void instance.init();
  return instance;
};

/** One fixed instance per language: a shared one would mix them on the server. */
export const i18n = { en: create('en'), es: create('es') };
