'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUp } from 'lucide-react';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="gutter border-t border-hairline py-7">
      <div className="type-label flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <p className="opacity-80">{t('footer.copyright')}</p>
        <p className="hidden opacity-80 lg:block">{t('footer.builtWith')}</p>
        <a
          href="#about-me"
          className="inline-flex items-center gap-2 transition-opacity hover:opacity-70"
        >
          {t('footer.backToTop')}
          <ArrowUp className="h-3 w-3" />
        </a>
      </div>
    </footer>
  );
}
