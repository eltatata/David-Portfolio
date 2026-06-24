'use client';

import React from 'react';
import { ContactPanel, HeroPanel, JobPanel, ProjectPanel } from './panels';
import type { PortfolioContent } from './use-portfolio-content';

/**
 * Reduced-motion / low-power layout. Renders the exact same content panels as
 * the 3D world, but stacked in a normal scrollable page over the CSS cosmic
 * backdrop — no WebGL, no heavy motion, all information intact.
 */
export function FallbackPage({ content }: { content: PortfolioContent }) {
  return (
    <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center gap-16 px-4 py-28">
      <section id="about-me" className="flex w-full justify-center pt-8">
        <HeroPanel content={content} />
      </section>

      <section
        id="experience"
        className="flex w-full flex-col items-center gap-8"
      >
        {content.jobs.map((job, i) => (
          <JobPanel
            key={i}
            job={job}
            index={i}
            total={content.jobs.length}
            title={i === 0 ? content.experienceTitle : undefined}
          />
        ))}
      </section>

      <section
        id="projects"
        className="flex w-full flex-col items-center gap-8"
      >
        {content.projects.map((project, i) => (
          <ProjectPanel
            key={i}
            project={project}
            title={i === 0 ? content.projectsTitle : undefined}
          />
        ))}
      </section>

      <section id="contact" className="flex w-full justify-center pb-8">
        <ContactPanel content={content} />
      </section>
    </div>
  );
}
