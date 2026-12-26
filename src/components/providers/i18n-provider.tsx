'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { I18nextProvider } from 'react-i18next';
import { i18n } from '@/lib/translations/i18n';
import { languageAt } from '@/lib/translations/languages';

export function I18nProvider({ children }: { children: ReactNode }) {
  const language = languageAt(usePathname());

  // The switcher changes the address without loading the other page.
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = i18n[language].t('meta.title');
  }, [language]);

  return <I18nextProvider i18n={i18n[language]}>{children}</I18nextProvider>;
}
