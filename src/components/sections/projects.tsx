'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useGSAP } from '@gsap/react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { gsap, EASE } from '@/lib/motion/gsap';
import { SectionHeader } from '@/components/craft/section-header';
import { Magnetic } from '@/components/craft/magnetic';
import { getProjects } from '@/lib/info/projects-info';

export function Projects() {
  const { t } = useTranslation();
  const projects = getProjects(t);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        () => {
          const el = track.current;
          if (!el) return;

          const distance = () =>
            Math.max(0, el.scrollWidth - window.innerWidth);

          const tween = gsap.to(el, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: {
              trigger: stage.current,
              pin: true,
              scrub: 0.6,
              start: 'center center+=32',
              end: () => `+=${distance()}`,
              invalidateOnRefresh: true,
              anticipatePin: 1,
              refreshPriority: 1,
              onUpdate: (self) =>
                gsap.set('[data-projects-progress]', { scaleX: self.progress }),
            },
          });

          const plates = gsap.utils.toArray<HTMLElement>(
            '[data-project-plate]',
          );
          plates.forEach((plate) => {
            gsap.fromTo(
              plate,
              { xPercent: -6 },
              {
                xPercent: 6,
                ease: 'none',
                scrollTrigger: {
                  trigger: plate.parentElement,
                  containerAnimation: tween,
                  start: 'left right',
                  end: 'right left',
                  scrub: true,
                },
              },
            );
          });

          return () => tween.kill();
        },
      );

      mm.add(
        '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
        () => {
          gsap.utils
            .toArray<HTMLElement>('[data-project-panel]')
            .forEach((panel) => {
              gsap.from(panel, {
                opacity: 0,
                y: 32,
                duration: 0.8,
                ease: EASE.out,
                scrollTrigger: { trigger: panel, start: 'top 85%', once: true },
              });
            });
        },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="projects" className="py-16 sm:py-24 lg:py-32">
      <div className="gutter">
        <SectionHeader
          title={t('projects.title')}
          legend={t('projects.label')}
        />

        <div className="mt-6 flex items-center justify-between gap-6">
          <span className="type-label hidden items-center gap-2 text-muted-foreground md:flex">
            {t('projects.hint')}
            <ArrowRight className="h-3 w-3" />
          </span>
          <div className="hidden h-px flex-1 bg-hairline md:block">
            <span
              data-projects-progress
              className="block h-px origin-left scale-x-0 bg-primary"
            />
          </div>
          <span className="type-label text-muted-foreground" data-numeric>
            {String(projects.length).padStart(2, '0')}
          </span>
        </div>
      </div>

      <div ref={stage} className="mt-8 md:mt-10 md:overflow-clip">
        <div
          ref={track}
          className="flex flex-col gap-16 md:flex-row md:items-center md:gap-0 md:will-change-transform"
        >
          {projects.map((project, i) => (
            <article
              key={project.title}
              data-project-panel
              className="gutter flex w-full shrink-0 flex-col justify-center gap-6 md:w-[76vw] lg:w-[64vw] xl:w-[56vw]"
            >
              <div className="relative aspect-[16/10] overflow-clip border border-hairline bg-surface md:aspect-auto md:h-[42svh]">
                <div
                  data-project-plate
                  className="absolute inset-0 scale-[1.14]"
                >
                  <Image
                    src={project.image}
                    alt={`${project.title} — interface screenshot`}
                    fill
                    sizes="(max-width: 768px) 92vw, 60vw"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="grid gap-x-8 gap-y-5 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <span
                    className="type-label mb-2.5 block text-muted-foreground"
                    data-numeric
                  >
                    {String(i + 1).padStart(2, '0')} /{' '}
                    {String(projects.length).padStart(2, '0')}
                  </span>

                  <h3 className="type-display type-display-sm mb-2.5">
                    {project.title}
                  </h3>

                  <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>
                </div>

                <div className="flex flex-col gap-5 lg:col-span-5">
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech.name}
                        className="type-label flex items-center gap-1.5 text-muted-foreground"
                      >
                        <tech.icon className="h-3 w-3" aria-hidden="true" />
                        {tech.name}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto flex flex-wrap gap-2.5">
                    {project.link ? (
                      <Link
                        href={project.link}
                        target="_blank"
                        rel="noreferrer"
                        className="type-label inline-flex h-11 items-center gap-2 bg-foreground px-5 text-background transition-colors hover:bg-primary hover:text-primary-foreground"
                      >
                        {t('projects.live')}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : null}
                    <Link
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      className="type-label inline-flex h-11 items-center gap-2 border border-hairline px-5 transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
                    >
                      <SiGithub className="h-3.5 w-3.5" />
                      {t('projects.code')}
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}

          <div
            data-project-panel
            className="gutter flex w-full shrink-0 items-center md:w-[46vw] lg:w-[36vw]"
          >
            <Magnetic>
              <Link
                href="https://github.com/eltatata"
                target="_blank"
                rel="noreferrer"
                className="group inline-flex flex-col gap-4"
              >
                <span className="type-display type-display-md text-primary">
                  {t('projects.viewProject')}
                </span>
                <span className="type-label inline-flex items-center gap-2 text-muted-foreground">
                  <SiGithub className="h-4 w-4" />
                  github.com/eltatata
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </span>
              </Link>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
