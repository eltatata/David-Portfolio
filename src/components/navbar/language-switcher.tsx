'use client';

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

const LANGUAGES = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'es', label: 'ES', name: 'Español' },
] as const;

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const current = i18n.resolvedLanguage?.split('-')[0] ?? 'en';

  return (
    <div
      role="group"
      aria-label="Language"
      className="flex h-11.5 items-center border border-hairline"
    >
      {LANGUAGES.map((language) => {
        const isActive = mounted && current === language.code;
        return (
          <button
            key={language.code}
            type="button"
            onClick={() => i18n.changeLanguage(language.code)}
            aria-pressed={isActive}
            aria-label={language.name}
            className={cn(
              'type-label h-full min-w-11 cursor-pointer px-2.5 transition-colors',
              isActive
                ? 'bg-foreground text-background'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {language.label}
          </button>
        );
      })}
    </div>
  );
}
