'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowDown, ArrowUpRight, Download } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';
import { Still } from '@/components/ascii/still';
import { Magnetic } from '@/components/craft/magnetic';
import { Marquee } from '@/components/craft/marquee';
import { useJourney } from '@/hooks/use-journey';
import { ABOUT, LENGTH } from '@/lib/ascii/score';
import { logosInfo } from '@/lib/info/logos-info';
import { GITHUB_URL, LINKEDIN_URL } from '@/lib/info/profile';
import { cn } from '@/lib/utils';

const iconLink =
  'inline-flex h-12 w-12 items-center justify-center border border-hairline bg-background transition-colors hover:border-foreground hover:bg-foreground hover:text-background';

export function Hero() {
  const { t } = useTranslation();
  const root = useRef<HTMLElement>(null);

  const display = t('about.display', { returnObjects: true }) as {
    lines: string[];
    accent: number;
  };

  useJourney('about', root, (x) => ({
    camera: x < ABOUT.hold * 0.6 ? 0 : (x - ABOUT.hold * 0.6) * 0.65,
    title: 0,
    progress: () => 1,
    travel: (distance) => `translate3d(0,${distance * 8}svh,0)`,
    frame: 0,
  }));

  return (
    <section
      ref={root}
      id="about-me"
      className="journey"
      style={{ '--length': LENGTH.about } as React.CSSProperties}
    >
      <div data-stage data-stop={0} className="stage">
        <div
          data-panel
          className="pointer-events-auto relative flex min-h-svh flex-col pt-20 lg:pt-[13svh] pinned:h-full"
        >
          <div
            data-curtain
            aria-hidden="true"
            className="curtain pointer-events-none absolute inset-0 z-10"
          />

          <h1 className="curtained gutter type-display type-display-xl relative z-1">
            {display.lines.map((line, i) => (
              <span
                key={line}
                data-calm
                className={cn(
                  'block w-fit',
                  i === display.accent && 'text-primary',
                )}
              >
                {line}
              </span>
            ))}
          </h1>

          <div
            data-figure="about"
            className="mx-[4%] hidden flex-1 lg:absolute lg:top-[37svh] lg:right-[3vw] lg:mx-0 lg:h-[45svh] lg:w-[45vw] pinned:block"
          />
          <Still
            section="about"
            at={0}
            className="my-8 lg:absolute lg:top-[37svh] lg:right-0 lg:my-0 lg:h-[45svh] lg:w-[52vw] lg:mask-l-from-80%"
          />

          <div className="curtained gutter lg:mt-[7svh]">
            <div data-calm className="lg:max-w-[42vw] xl:max-w-[36vw]">
              <p className="type-body text-foreground/85">
                {t('about.description')}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 lg:mt-8">
                <Magnetic>
                  <Link
                    href="/docs/CV David Tabares Seguro 2025-3.pdf"
                    download
                    prefetch={false}
                    className="type-label inline-flex h-12 items-center gap-2.5 bg-primary px-5 font-medium text-primary-foreground transition-colors hover:bg-foreground"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('about.downloadCV')}
                  </Link>
                </Magnetic>

                <Magnetic>
                  <Link
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    className={iconLink}
                  >
                    <FaLinkedinIn className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Magnetic>

                <Magnetic>
                  <Link
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub"
                    className={iconLink}
                  >
                    <SiGithub className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Magnetic>
              </div>
            </div>
          </div>

          <div data-calm className="curtained mt-5 lg:mt-auto lg:pt-8">
            <div className="gutter type-label mb-3 flex items-center justify-between text-muted-foreground">
              <span className="flex items-center gap-2">
                <ArrowDown className="h-3 w-3" aria-hidden="true" />
                {t('about.scroll')}
              </span>
              <span>{t('about.stackLabel')}</span>
            </div>

            <div className="rule py-3.5 lg:py-5">
              <Marquee speed={38}>
                {logosInfo.map((logo) => (
                  <span
                    key={logo.name}
                    className="flex items-center gap-3 px-6 text-muted-foreground"
                    title={logo.name}
                  >
                    <span className="text-[1.25rem] leading-none">
                      <logo.icon />
                    </span>
                    <span className="type-label">{logo.name}</span>
                    <ArrowUpRight className="ml-2 h-3 w-3 opacity-40" />
                  </span>
                ))}
              </Marquee>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
