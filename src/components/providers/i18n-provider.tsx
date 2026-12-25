'use client';

import { useEffect, type ReactNode } from 'react';
import i18n from '@/lib/translations/i18n';

export function I18nProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const onLanguage = (language: string) => {
      document.documentElement.lang = language;
    };
    i18n.on('languageChanged', onLanguage);
    return () => i18n.off('languageChanged', onLanguage);
  }, []);

  return children;
}
