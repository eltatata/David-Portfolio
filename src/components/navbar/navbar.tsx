'use client';

import { useCallback, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { useTranslation } from 'react-i18next';
import { Menu } from 'lucide-react';
import { IconButton } from '@/components/navbar/icon-button';
import { LanguageSwitcher } from '@/components/navbar/language-switcher';
import { MobileMenu } from '@/components/navbar/mobile-menu';
import { MotionToggle } from '@/components/navbar/motion-toggle';
import { NAME } from '@/lib/info/profile';
import { ScrollTrigger } from '@/lib/motion/gsap';
import { PINNED, voyage } from '@/lib/motion/voyage';
import { NAV_ITEMS } from '@/lib/sections';
import { cn } from '@/lib/utils';

export function Navbar() {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState<string>(NAV_ITEMS[0].id);
  const [paused, setPaused] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  useGSAP(() => {
    const pinned = () => window.matchMedia(PINNED).matches;
    const stops = NAV_ITEMS.map(({ id }) => ({
      id,
      trigger: ScrollTrigger.create({
        trigger: document.getElementById(id),
        start: () => (pinned() ? 'top top+=1' : 'top 45%'),
      }),
    }));

    const update = (self: ScrollTrigger) => {
      const y = self.scroll();
      const current = stops.findLast(({ trigger }) => y >= trigger.start);
      setActive(current?.id ?? NAV_ITEMS[0].id);
    };
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: update,
      onRefresh: update,
    });
  });

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    opener.current?.focus();
  }, []);

  const togglePaused = () => {
    voyage.paused = !paused;
    setPaused(!paused);
  };

  const motionToggle = <MotionToggle paused={paused} onToggle={togglePaused} />;

  return (
    <>
      <a
        href="#main"
        className="type-label sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
      >
        {t('nav.skip')}
      </a>

      <header className="veiled fixed inset-x-0 top-0 z-50 bg-background pinned:bg-background/70">
        <div className="gutter flex h-16 items-center justify-between gap-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <a
            href="#about-me"
            className="flex items-center gap-2.5 py-3 lg:justify-self-start"
          >
            <span
              className="h-1.5 w-1.5 shrink-0 bg-primary"
              aria-hidden="true"
            />
            <span
              translate="no"
              className="type-label whitespace-nowrap text-foreground"
            >
              <span className="sm:hidden">David Tabares</span>
              <span className="hidden sm:inline">{NAME}</span>
              <span className="sr-only sm:hidden"> Seguro</span>
            </span>
          </a>

          <nav aria-label={t('nav.sections')} className="hidden lg:block">
            <ul className="flex items-center gap-7">
              {NAV_ITEMS.map((item) => (
                <li key={item.key} className="flex">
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

          <div className="flex items-center gap-2 lg:justify-self-end">
            <div className="hidden lg:block">{motionToggle}</div>
            <LanguageSwitcher />
            <IconButton
              ref={opener}
              onClick={() => setMenuOpen(true)}
              aria-label={t('nav.menu')}
              aria-expanded={menuOpen}
              className="lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <MobileMenu onClose={closeMenu}>{motionToggle}</MobileMenu>
      ) : null}
    </>
  );
}
