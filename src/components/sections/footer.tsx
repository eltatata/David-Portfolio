'use client';

import { useTranslation } from 'react-i18next';
import { ArrowUp } from 'lucide-react';

export function Footer({ year }: { year: number }) {
  const { t } = useTranslation();

  return (
    <footer className="gutter border-t border-hairline bg-background/80 py-2">
      <div className="type-label flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-muted-foreground">
        <p>{t('footer.copyright', { year })}</p>
        <p className="hidden lg:block">{t('footer.builtWith')}</p>
        <a
          href="#about-me"
          className="inline-flex items-center gap-2 py-3.5 text-foreground transition-colors hover:text-primary"
        >
          {t('footer.backToTop')}
          <ArrowUp className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
