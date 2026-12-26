'use client';

import { useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';
import { Still } from '@/components/ascii/still';
import { JourneySection } from '@/components/craft/journey-section';
import { useJourney } from '@/hooks/use-journey';
import { CONTACT } from '@/lib/ascii/score';
import {
  GITHUB_HANDLE,
  GITHUB_URL,
  LINKEDIN_HANDLE,
  LINKEDIN_URL,
} from '@/lib/info/profile';
import { ramp } from '@/lib/math';

const CHANNELS = [
  {
    href: LINKEDIN_URL,
    icon: FaLinkedinIn,
    label: 'LinkedIn',
    handle: LINKEDIN_HANDLE,
  },
  {
    href: GITHUB_URL,
    icon: SiGithub,
    label: 'GitHub',
    handle: GITHUB_HANDLE,
  },
];

export function Contact({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const root = useRef<HTMLElement>(null);

  useJourney('contact', root, (x) => {
    const arrived = ramp(x, 0, 0.5);
    return {
      camera: arrived - 1,
      travel: () => 'none',
      frameOpacity: arrived,
    };
  });

  return (
    <JourneySection
      ref={root}
      id="contact"
      section="contact"
      titleAt={CONTACT.gather}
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
              {CHANNELS.map((channel) => (
                <a
                  key={channel.label}
                  translate="no"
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
                </a>
              ))}
            </div>
          </div>
        </div>

        <div data-frame className="panel pinned:inset-x-0 pinned:bottom-0">
          {children}
        </div>
      </div>
    </JourneySection>
  );
}
