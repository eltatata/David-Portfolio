'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';
import { gsap, ScrollTrigger, EASE } from '@/lib/motion/gsap';
import { AnimatedThemeToggler } from '@/components/navbar/animated-theme-toggler';
import { LanguageSwitcher } from '@/components/navbar/language-switcher';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { key: 'about', id: 'about-me' },
  { key: 'experience', id: 'experience' },
  { key: 'projects', id: 'projects' },
  { key: 'ai', id: 'david-ai' },
  { key: 'contact', id: 'contact' },
] as const;

export function Navbar() {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState<string>('about-me');
  const root = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const progress = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) =>
          gsap.set('[data-nav-progress]', { scaleX: self.progress }),
      });

      const sectionTriggers = NAV_ITEMS.map((item) => {
        const section = document.getElementById(item.id);
        if (!section) return null;
        return ScrollTrigger.create({
          trigger: section,
          start: 'top 45%',
          end: 'bottom 45%',
          onToggle: (self) => self.isActive && setActive(item.id),
        });
      }).filter(Boolean) as ScrollTrigger[];

      return () => {
        progress.kill();
        sectionTriggers.forEach((trigger) => trigger.kill());
      };
    },
    { scope: root },
  );

  useGSAP(
    () => {
      if (!menuOpen) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline()
          .from(overlay.current, {
            yPercent: -100,
            duration: 0.55,
            ease: EASE.out,
          })
          .from(
            '[data-menu-link]',
            {
              yPercent: 110,
              opacity: 0,
              duration: 0.6,
              ease: EASE.out,
              stagger: 0.06,
            },
            0.15,
          );
      });
      return () => mm.revert();
    },
    { dependencies: [menuOpen] },
  );

  useEffect(() => {
    if (!menuOpen) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;

      const focusables = overlay.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!focusables?.length) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const previouslyFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.();
    };
  }, [menuOpen]);

  return (
    <div ref={root}>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-hairline bg-background/80 backdrop-blur-xl">
        <div className="gutter flex h-16 items-center justify-between gap-6">
          <a href="#about-me" className="group flex items-center gap-2.5">
            <span
              className="h-1.5 w-1.5 shrink-0 bg-primary"
              aria-hidden="true"
            />
            <span
              translate="no"
              className="type-label whitespace-nowrap text-foreground"
            >
              <span className="sm:hidden">David Tabares</span>
              <span className="hidden sm:inline">David Tabares Seguro</span>
              <span className="sr-only sm:hidden"> Seguro</span>
            </span>
          </a>

          <nav aria-label="Sections" className="hidden lg:block">
            <ul className="flex items-center gap-7">
              {NAV_ITEMS.map((item) => (
                <li key={item.key}>
                  <a
                    href={`#${item.id}`}
                    aria-current={active === item.id ? 'true' : undefined}
                    className={cn(
                      'type-label relative py-2 transition-colors',
                      active === item.id
                        ? 'text-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {t(`nav.${item.key}`)}
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute -bottom-0.5 left-0 h-px w-full origin-left bg-primary transition-transform duration-300',
                        active === item.id ? 'scale-x-100' : 'scale-x-0',
                      )}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <AnimatedThemeToggler />
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t('nav.menu')}
              aria-expanded={menuOpen}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-hairline text-muted-foreground transition-colors hover:border-foreground hover:text-foreground lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>

        <span
          data-nav-progress
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-primary"
        />
      </header>

      {menuOpen ? (
        <div
          ref={overlay}
          role="dialog"
          aria-modal="true"
          aria-label={t('nav.menu')}
          className="fixed inset-0 z-60 flex flex-col overscroll-contain bg-background lg:hidden"
        >
          <div className="gutter flex h-16 shrink-0 items-center justify-between border-b border-hairline">
            <span className="type-label">David Tabares Seguro</span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label={t('nav.close')}
              autoFocus
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-hairline transition-colors hover:border-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav
            aria-label="Sections"
            className="gutter flex flex-1 flex-col justify-center"
          >
            <ul>
              {NAV_ITEMS.map((item, i) => (
                <li
                  key={item.key}
                  className="overflow-clip border-b border-hairline"
                >
                  <a
                    data-menu-link
                    href={`#${item.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="type-display type-display-md flex items-baseline gap-4 py-5 transition-colors hover:text-primary"
                  >
                    <span
                      className="type-label text-muted-foreground"
                      data-numeric
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {t(`nav.${item.key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
