'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { IconButton } from '@/components/navbar/icon-button';
import { NAME } from '@/lib/info/profile';
import { EASE, gsap, MOTION_OK } from '@/lib/motion/gsap';
import { NAV_ITEMS } from '@/lib/sections';
import { twoDigits } from '@/lib/utils';

interface MobileMenuProps {
  onClose: () => void;
  children: ReactNode;
}

export function MobileMenu({ onClose, children }: MobileMenuProps) {
  const { t } = useTranslation();
  const overlay = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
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
    { scope: overlay },
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;

      const focusables =
        overlay.current?.querySelectorAll<HTMLElement>('a, button');
      if (!focusables?.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const [edge, opposite] = event.shiftKey ? [first, last] : [last, first];
      if (document.activeElement !== edge) return;
      event.preventDefault();
      opposite.focus();
    };

    const desktop = window.matchMedia('(width >= 64rem)');
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onClose);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onClose);
    };
  }, [onClose]);

  return (
    <div
      ref={overlay}
      role="dialog"
      aria-modal="true"
      aria-label={t('nav.menu')}
      className="fixed inset-0 z-60 flex flex-col overscroll-contain bg-background lg:hidden"
    >
      <div className="gutter flex h-16 shrink-0 items-center justify-between border-b border-hairline">
        <span translate="no" className="type-label">
          {NAME}
        </span>
        <div className="flex items-center gap-2">
          {children}
          <IconButton onClick={onClose} aria-label={t('nav.close')} autoFocus>
            <X className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      <nav
        aria-label={t('nav.sections')}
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
                onClick={onClose}
                className="type-display type-display-md flex items-baseline gap-4 py-5 transition-colors hover:text-primary"
              >
                <span className="type-label text-muted-foreground">
                  {twoDigits(i + 1)}
                </span>
                {t(`nav.${item.key}`)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
