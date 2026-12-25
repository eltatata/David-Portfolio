'use client';

import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Still } from '@/components/ascii/still';
import { JourneyTitle } from '@/components/craft/journey-title';
import { TechList } from '@/components/craft/tech-list';
import { scrollToStop, useJourney } from '@/hooks/use-journey';
import {
  cameraAt,
  clamp,
  EXPERIENCE,
  LENGTH,
  stopCentre,
  stopProgress,
  TITLE_AT,
  titleAt,
  window4,
} from '@/lib/ascii/score';
import { getExperiences } from '@/lib/info/experience-info';
import { cn } from '@/lib/utils';

const END = EXPERIENCE.intro + EXPERIENCE.step * EXPERIENCE.count;

export function Experience() {
  const { t } = useTranslation();
  const experiences = getExperiences(t);
  const root = useRef<HTMLElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useJourney('experience', root, (x) => {
    const camera = cameraAt(x, EXPERIENCE);
    const leaving = clamp((x - END + 0.2) / 0.35);
    const done = clamp((x - EXPERIENCE.intro) / (END - EXPERIENCE.intro));
    progress.current?.style.setProperty('scale', `${done} 1`);
    setActive(clamp(Math.round(camera), 0, EXPERIENCE.count - 1));
    return {
      camera: camera + leaving * 0.4,
      title: titleAt(x),
      progress: (i) => stopProgress(x, i, EXPERIENCE),
      travel: (distance) => `translate3d(${distance * 16}vw,0,0)`,
      frame: window4(x, 0.6, 0.95, END - 0.2, END + 0.1),
    };
  });

  return (
    <section
      ref={root}
      id="experience"
      className="journey"
      style={
        {
          '--length': LENGTH.experience,
          '--title-at': TITLE_AT,
        } as React.CSSProperties
      }
    >
      <div data-stage className="stage">
        <div
          data-figure="experience"
          className="absolute inset-x-[3%] top-[12.5rem] hidden h-[42svh] lg:inset-x-auto lg:top-[13svh] lg:right-[3vw] lg:h-[62svh] lg:w-[47vw] pinned:block"
        />

        <JourneyTitle
          title={t('experience.title')}
          legend={t('experience.label')}
        />

        {experiences.map((item, i) => (
          <article
            key={item.company}
            data-panel
            className="panel gutter py-12 pinned:inset-x-0 pinned:top-16 pinned:bottom-3 pinned:flex pinned:flex-col pinned:overflow-clip pinned:py-4 lg:pinned:bottom-28 lg:pinned:justify-center"
          >
            <Still
              section="experience"
              at={stopCentre(i, EXPERIENCE)}
              className="mb-8"
            />

            <header data-calm className="lg:max-w-[42vw]">
              <div className="type-label mb-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground lg:mb-3">
                <span>{String(i + 1).padStart(2, '0')}</span>
                <time>{item.period}</time>
                {item.period.toLowerCase().includes('present') ? (
                  <span className="bg-primary px-2 py-0.5 font-medium text-primary-foreground">
                    {t('experience.current')}
                  </span>
                ) : null}
              </div>
              <h3 className="type-display type-display-md mb-1.5 text-primary">
                {item.company}
              </h3>
              <p className="text-sm font-medium text-foreground lg:text-base">
                {item.title}
              </p>
            </header>

            <div
              aria-hidden="true"
              className="hidden min-h-[max(10rem,22svh)] flex-1 pinned:max-lg:block"
            />

            <div
              data-window
              className="mt-5 pinned:max-lg:mt-2 lg:max-w-[42vw] pinned:min-h-0 pinned:overflow-clip"
            >
              <div data-details>
                <ul className="mb-5 space-y-2 lg:space-y-2.5">
                  {item.description.map((line) => (
                    <li
                      key={line}
                      className="grid grid-cols-[auto_1fr] gap-3 text-[0.8125rem] leading-[1.5] text-foreground/85 lg:text-sm min-[100rem]:text-base"
                    >
                      <span aria-hidden="true" className="text-primary">
                        -
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <TechList items={item.techStack} />
              </div>
            </div>
          </article>
        ))}

        <div
          data-frame
          className="panel gutter hidden pinned:inset-x-0 lg:pinned:block pinned:bottom-0 pinned:pt-0 pinned:pb-6"
        >
          <span aria-hidden="true" className="block h-px bg-hairline">
            <span
              ref={progress}
              className="block h-px origin-left bg-primary"
            />
          </span>
          <ol className="grid grid-cols-6 gap-4">
            {experiences.map((item, i) => (
              <li key={item.company} data-stop={stopCentre(i, EXPERIENCE)}>
                <button
                  type="button"
                  onClick={() =>
                    scrollToStop(
                      root.current,
                      'experience',
                      stopCentre(i, EXPERIENCE),
                    )
                  }
                  aria-current={i === active ? 'true' : undefined}
                  className={cn(
                    'type-label block w-full cursor-pointer pt-3 text-left transition-colors',
                    i === active
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <span className="block">
                    {t('experience.counter')} {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="block">{item.period}</span>
                  <span className="mt-1 line-clamp-2 block font-medium">
                    {item.company}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
