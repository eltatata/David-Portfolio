'use client';

import type { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { PATHS } from '@/lib/translations/languages';
import { cn } from '@/lib/utils';

const LANGUAGES = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'es', label: 'ES', name: 'Español' },
] as const;

/** Changes the language in place, which a navigation would restart the page for. */
function switchInPlace(event: MouseEvent<HTMLAnchorElement>) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const { pathname } = event.currentTarget;
  window.history.replaceState(null, '', pathname + window.location.hash);
}

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();

  return (
    <div
      role="group"
      aria-label={t('nav.language')}
      className="flex h-11.5 items-center border border-hairline"
    >
      {LANGUAGES.map(({ code, label, name }) => {
        const isActive = i18n.language === code;
        return (
          <a
            key={code}
            href={PATHS[code]}
            hrefLang={code}
            lang={code}
            onClick={switchInPlace}
            aria-current={isActive ? 'true' : undefined}
            className={cn(
              'type-label flex h-full min-w-11 items-center justify-center px-2.5 transition-colors',
              isActive
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {label}
            <span className="sr-only"> {name}</span>
          </a>
        );
      })}
    </div>
  );
}
