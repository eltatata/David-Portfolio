'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';
import { Still } from '@/components/ascii/still';
import { Footer } from '@/components/sections/footer';
import { useJourney } from '@/hooks/use-journey';
import { CONTACT, LENGTH, ramp } from '@/lib/ascii/score';
import { GITHUB_URL, LINKEDIN_URL } from '@/lib/info/profile';

const channels = [
  {
    href: LINKEDIN_URL,
    icon: FaLinkedinIn,
    label: 'LinkedIn',
    handle: 'david-tabares-seguro',
  },
  {
    href: GITHUB_URL,
    icon: SiGithub,
    label: 'GitHub',
    handle: 'eltatata',
  },
];

export function Contact() {
  const { t } = useTranslation();
  const root = useRef<HTMLElement>(null);

  useJourney('contact', root, (x) => {
    const arrived = ramp(x, 0, 0.5);
    return {
      camera: arrived - 1,
      title: 0,
      progress: () => 1,
      travel: () => 'none',
      frame: arrived,
    };
  });

  return (
    <section
      ref={root}
      id="contact"
      className="journey"
      style={
        {
          '--length': LENGTH.contact,
          '--title-at': CONTACT.gather,
        } as React.CSSProperties
      }
    >
      <div
        data-stage
        data-stop={CONTACT.gather}
        className="stage flex min-h-svh flex-col"
      >
        <div
          data-figure="contact"
          className="absolute inset-x-[4%] top-[9svh] hidden h-[34svh] lg:inset-x-auto lg:top-[12svh] lg:right-[3vw] lg:h-[70svh] lg:w-[50vw] pinned:block"
        />

        <div
          data-panel
          className="panel gutter flex flex-1 flex-col justify-end py-16 pinned:inset-x-0 pinned:top-16 pinned:bottom-28 pinned:py-4 lg:pinned:bottom-20 lg:pinned:justify-center"
        >
          <Still section="contact" at={CONTACT.gather} className="mb-8" />

          <div data-details className="lg:max-w-[42vw]">
            <h2 className="type-display type-display-lg">
              {t('contact.title')}
            </h2>
            <p className="type-label mt-3 text-muted-foreground">
              {t('contact.label')}
            </p>
            <p className="type-body mt-6 text-foreground/85">
              {t('contact.description')}
            </p>

            <div className="mt-8 flex flex-col">
              {channels.map((channel) => (
                <Link
                  key={channel.label}
                  href={channel.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex w-full items-center justify-between gap-6 border-t border-hairline py-5 transition-colors last:border-b hover:text-primary"
                >
                  <span className="flex items-center gap-4">
                    <channel.icon
                      className="h-5 w-5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="type-display type-display-md">
                      {channel.label}
                    </span>
                  </span>
                  <span className="flex items-center gap-4">
                    <span className="type-label hidden text-muted-foreground sm:block">
                      {channel.handle}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div data-frame className="panel pinned:inset-x-0 pinned:bottom-0">
          <Footer />
        </div>
      </div>
    </section>
  );
}
