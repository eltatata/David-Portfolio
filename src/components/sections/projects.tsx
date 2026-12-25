'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { Still } from '@/components/ascii/still';
import { JourneyTitle } from '@/components/craft/journey-title';
import { TechList } from '@/components/craft/tech-list';
import { useJourney } from '@/hooks/use-journey';
import {
  cameraAt,
  clamp,
  LENGTH,
  PROJECTS,
  stopCentre,
  stopProgress,
  TITLE_AT,
  titleAt,
} from '@/lib/ascii/score';
import { GITHUB_URL } from '@/lib/info/profile';
import { getProjects } from '@/lib/info/projects-info';

/** The four projects, then the invitation to see the rest. */
const JOURNEY = { ...PROJECTS, count: PROJECTS.count + 1 };
const END = PROJECTS.intro + PROJECTS.step * PROJECTS.count + PROJECTS.finale;

export function Projects() {
  const { t } = useTranslation();
  const projects = getProjects(t);
  const root = useRef<HTMLElement>(null);

  useJourney('projects', root, (x) => {
    const leaving = clamp((x - END + 0.15) / 0.3);
    return {
      camera: cameraAt(x, JOURNEY) + leaving * 0.4,
      title: titleAt(x),
      progress: (i) => stopProgress(x, i, JOURNEY),
      // Forward, not sideways: what comes is small and what goes is large.
      travel: (distance) => `scale(${clamp(1 - distance * 0.5, 0.6, 1.5)})`,
      frame: 0,
    };
  });

  return (
    <section
      ref={root}
      id="projects"
      className="journey"
      style={
        {
          '--length': LENGTH.projects,
          '--title-at': TITLE_AT,
        } as React.CSSProperties
      }
    >
      <div data-stage className="stage">
        <div
          data-figure="projects"
          className="absolute inset-x-[3%] top-20 hidden h-[46svh] lg:inset-x-auto lg:top-[11svh] lg:left-[2vw] lg:h-[78svh] lg:w-[50vw] pinned:block"
        />

        <JourneyTitle
          title={t('projects.title')}
          legend={t('projects.label')}
        />

        {projects.map((project, i) => (
          <article
            key={project.image}
            data-panel
            data-stop={stopCentre(i, JOURNEY)}
            className="panel gutter py-12 pinned:inset-x-0 pinned:top-16 pinned:bottom-12 pinned:flex pinned:flex-col pinned:justify-end pinned:overflow-clip pinned:py-3 lg:pinned:left-auto lg:pinned:w-[46vw] lg:pinned:justify-center"
          >
            <Still
              section="projects"
              at={stopCentre(i, JOURNEY)}
              className="mb-8"
            />

            <div
              aria-hidden="true"
              className="hidden min-h-[max(9.5rem,20svh)] flex-1 pinned:max-lg:block"
            />

            <div data-window className="pinned:min-h-0 pinned:overflow-clip">
              <div data-details>
                <div className="relative aspect-2/1 w-full max-w-2xl overflow-clip border border-hairline bg-surface pinned:max-h-[34svh] pinned:max-w-none">
                  <Image
                    src={project.image}
                    alt={`${project.title} — interface screenshot`}
                    fill
                    sizes="(max-width: 1023px) 92vw, 44vw"
                    className="object-contain pinned:object-cover pinned:object-[50%_calc(var(--read,0)*100%)]"
                  />
                </div>

                <span
                  className="type-label mt-4 mb-2 block lg:mt-5 text-muted-foreground"
                  data-numeric
                >
                  {String(i + 1).padStart(2, '0')} /{' '}
                  {String(projects.length).padStart(2, '0')}
                </span>
                <h3 className="type-display type-display-md mb-3 text-primary">
                  {project.title}
                </h3>
                <p className="mb-4 max-w-[62ch] text-[0.8125rem] leading-[1.55] text-foreground/85 lg:text-sm min-[100rem]:text-base">
                  {project.description}
                </p>
                <TechList items={project.techStack} />

                <div className="mt-4 flex flex-wrap gap-2 lg:mt-5">
                  {project.link ? (
                    <Link
                      href={project.link}
                      target="_blank"
                      rel="noreferrer"
                      className="type-label inline-flex h-11 items-center gap-2 bg-primary px-4 sm:px-5 font-medium text-primary-foreground transition-colors hover:bg-foreground"
                    >
                      {t('projects.live')}
                      <ArrowUpRight
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </Link>
                  ) : null}
                  <Link
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="type-label inline-flex h-11 items-center gap-2 border border-hairline bg-background px-4 sm:px-5 transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
                  >
                    <SiGithub className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('projects.code')}
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))}

        <div
          data-panel
          data-stop={stopCentre(projects.length, JOURNEY)}
          className="panel gutter py-16 pinned:inset-x-0 pinned:top-16 pinned:bottom-12 pinned:flex pinned:items-end pinned:py-10 lg:pinned:left-auto lg:pinned:w-[46vw] lg:pinned:items-center"
        >
          <Link
            data-details
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex flex-col gap-4"
          >
            <span className="type-display type-display-lg text-primary">
              {t('projects.viewProject')}
            </span>
            <span className="type-label inline-flex items-center gap-2 text-muted-foreground">
              <SiGithub className="h-4 w-4" aria-hidden="true" />
              github.com/eltatata
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                aria-hidden="true"
              />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
