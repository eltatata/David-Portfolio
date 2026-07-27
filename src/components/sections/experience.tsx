'use client';

import React, { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { useTranslation } from 'react-i18next';
import { gsap, ScrollTrigger, EASE } from '@/lib/motion/gsap';
import { SectionHeader } from '@/components/craft/section-header';
import { getExperiences } from '@/lib/info/experience-info';
import { cn } from '@/lib/utils';

export function Experience() {
  const { t } = useTranslation();
  const experiences = getExperiences(t);
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px)', () => {
        const items = gsap.utils.toArray<HTMLElement>('[data-exp-detail]');
        const triggers = items.map((item, i) =>
          ScrollTrigger.create({
            trigger: item,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: (self) => self.isActive && setActive(i),
          }),
        );
        return () => triggers.forEach((trigger) => trigger.kill());
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const items = gsap.utils.toArray<HTMLElement>('[data-exp-detail]');
        items.forEach((item) => {
          gsap.from(item.querySelectorAll('[data-exp-line]'), {
            opacity: 0,
            y: 22,
            duration: 0.75,
            ease: EASE.out,
            stagger: 0.05,
            scrollTrigger: { trigger: item, start: 'top 82%', once: true },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="experience"
      className="gutter py-16 sm:py-24 lg:py-32"
    >
      <SectionHeader
        title={t('experience.title')}
        legend={t('experience.label')}
      />

      <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-14">
        <aside className="hidden lg:col-span-5 lg:block">
          <ol className="sticky top-28 space-y-1">
            {experiences.map((item, i) => {
              const isActive = i === active;
              return (
                <li key={item.company}>
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById(`experience-${i}`)
                        ?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'center',
                        })
                    }
                    aria-current={isActive ? 'true' : undefined}
                    className="group block w-full cursor-pointer border-t border-hairline py-4 text-left"
                  >
                    <span className="type-label mb-2 flex items-center justify-between text-muted-foreground">
                      <span>
                        {t('experience.counter')}{' '}
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{item.period}</span>
                    </span>
                    <span
                      className={cn(
                        'type-display type-display-sm block text-balance transition-[color,font-variation-settings] duration-500',
                        isActive
                          ? 'text-primary [--wdth:106]'
                          : 'text-muted-foreground [--wdth:92] group-hover:text-foreground',
                      )}
                    >
                      {item.company}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        <div className="lg:col-span-7">
          {experiences.map((item, i) => (
            <article
              key={item.company}
              id={`experience-${i}`}
              data-exp-detail
              className="border-t border-hairline py-10 first:border-t-0 first:pt-0 last:pb-0 lg:py-14 lg:last:pb-0"
            >
              <header data-exp-line className="mb-6">
                <div className="type-label mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground">
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <time>{item.period}</time>
                  {item.period.toLowerCase().includes('present') ||
                  item.period.toLowerCase().includes('presente') ? (
                    <span className="bg-primary px-2 py-1 text-primary-foreground">
                      {t('experience.current')}
                    </span>
                  ) : null}
                </div>

                <h3 className="type-display type-display-md mb-2 lg:hidden">
                  {item.company}
                </h3>
                <p className="text-lg font-semibold tracking-tight text-foreground lg:text-xl">
                  {item.title}
                </p>
              </header>

              <ul className="mb-8 space-y-3">
                {item.description.map((line, li) => (
                  <li
                    key={li}
                    data-exp-line
                    className="grid grid-cols-[auto_1fr] gap-3 text-[0.9375rem] leading-relaxed text-muted-foreground"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-px w-4 bg-primary"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div data-exp-line className="flex flex-wrap gap-x-4 gap-y-2">
                {item.techStack.map((tech) => (
                  <span
                    key={tech.name}
                    className="type-label flex items-center gap-1.5 text-muted-foreground"
                  >
                    <tech.icon className="h-3 w-3" aria-hidden="true" />
                    {tech.name}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
