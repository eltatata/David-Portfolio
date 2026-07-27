'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { useGSAP } from '@gsap/react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, ArrowUpRight, Download } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';
import { gsap, EASE } from '@/lib/motion/gsap';
import { SplitText } from '@/components/craft/split-text';
import { Magnetic } from '@/components/craft/magnetic';
import { Marquee } from '@/components/craft/marquee';
import { logosInfo } from '@/lib/info/logos-info';
import { cn } from '@/lib/utils';

export function Hero() {
  const { t } = useTranslation();
  const root = useRef<HTMLElement>(null);

  const display = t('about.display', { returnObjects: true }) as {
    lines: string[];
    accent: number;
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-hero-tail] > *', {
          opacity: 0,
          y: 20,
          duration: 0.9,
          ease: EASE.out,
          stagger: 0.08,
          delay: 0.55,
        });

        gsap.to('[data-hero-display]', {
          yPercent: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.4,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="about-me"
      className="relative flex min-h-[88svh] flex-col pt-16 pb-6 sm:min-h-[100svh]"
    >
      <div className="my-auto">
        <div className="gutter">
          <h1 data-hero-display className="type-display type-display-xl">
            {display.lines.map((line, i) => (
              <SplitText
                key={line}
                as="span"
                text={line}
                immediate
                delay={i * 0.18}
                widthAxis={i === 0}
                className={cn('block', i === display.accent && 'text-primary')}
              />
            ))}
          </h1>
        </div>

        <div
          data-hero-tail
          className="gutter grid gap-8 pt-7 sm:pt-9 lg:grid-cols-12 lg:items-end lg:gap-10"
        >
          <p className="type-lead text-muted-foreground lg:col-span-7 xl:col-span-6">
            {t('about.description')}
          </p>

          <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end xl:col-span-6">
            <Magnetic>
              <Link
                href="/docs/CV David Tabares Seguro 2025-3.pdf"
                download
                className="type-label group inline-flex h-12 items-center gap-2.5 bg-primary px-6 text-primary-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                <Download className="h-3.5 w-3.5" />
                {t('about.downloadCV')}
              </Link>
            </Magnetic>

            <Magnetic>
              <Link
                href="https://www.linkedin.com/in/david-tabares-seguro/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="inline-flex h-12 w-12 items-center justify-center border border-hairline transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
              >
                <FaLinkedinIn className="h-4 w-4" />
              </Link>
            </Magnetic>

            <Magnetic>
              <Link
                href="https://github.com/eltatata"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="inline-flex h-12 w-12 items-center justify-center border border-hairline transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
              >
                <SiGithub className="h-4 w-4" />
              </Link>
            </Magnetic>
          </div>
        </div>
      </div>

      <div className="pt-8 sm:pt-16">
        <div className="gutter type-label mb-4 flex items-center justify-between text-muted-foreground">
          <span className="flex items-center gap-2">
            <ArrowDown className="h-3 w-3" />
            {t('about.scroll')}
          </span>
          <span>{t('about.stackLabel')}</span>
        </div>

        <div className="rule py-5">
          <Marquee speed={38}>
            {logosInfo.map((logo) => (
              <span
                key={logo.title}
                className="flex items-center gap-3 px-6 text-muted-foreground"
                title={logo.title}
              >
                <span className="text-[1.35rem] leading-none">{logo.node}</span>
                <span className="type-label">{logo.title}</span>
                <ArrowUpRight className="ml-2 h-3 w-3 opacity-40" />
              </span>
            ))}
          </Marquee>
        </div>
      </div>
    </section>
  );
}
