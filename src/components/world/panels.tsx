'use client';

import React from 'react';
import Link from 'next/link';
import { Download, ArrowDown, ExternalLink } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Experience, Project } from '@/lib/interfaces';
import type { PortfolioContent } from './use-portfolio-content';

/** Small monospaced sector tag used to label each station. */
export function SectionTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-[10px] tracking-[0.4em] text-primary/60">
      {children}
    </span>
  );
}

const panelShell =
  'backdrop-blur-xl bg-card/85 border border-border/60 rounded-3xl shadow-[0_0_50px_-12px] shadow-primary/30';

export function HeroPanel({ content }: { content: PortfolioContent }) {
  const { about, logos } = content;
  return (
    <div className={`${panelShell} w-[440px] max-w-[88vw] p-8 text-center`}>
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium mb-5">
        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        {about.badge}
      </div>

      <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
        {about.greeting}
      </h1>

      <p className="text-muted-foreground text-sm leading-relaxed mb-7">
        {about.description}
      </p>

      <div className="flex items-center justify-center gap-3 mb-7">
        <Button asChild className="rounded-xl px-5 h-11 text-sm font-medium">
          <Link className="flex items-center" href={about.cvHref} download>
            <Download className="mr-2 h-4 w-4" />
            {about.downloadCV}
          </Link>
        </Button>
        <Link
          className="h-11 w-11 flex items-center justify-center rounded-xl border border-border bg-background/60 hover:bg-muted transition-colors"
          href={about.linkedin}
          target="_blank"
        >
          <FaLinkedinIn className="h-4 w-4" />
        </Link>
        <Link
          className="h-11 w-11 flex items-center justify-center rounded-xl border border-border bg-background/60 hover:bg-muted transition-colors"
          href={about.github}
          target="_blank"
        >
          <SiGithub className="h-4 w-4" />
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xl text-muted-foreground/70 [&_svg]:transition-colors hover:[&_svg]:text-foreground">
        {logos.map((logo, i) => (
          <span key={i} title={logo.title} className="hover:text-primary">
            {logo.node}
          </span>
        ))}
      </div>

      <div className="mt-7 flex flex-col items-center gap-1.5">
        <span className="font-mono text-[10px] tracking-[0.3em] text-muted-foreground/50">
          SCROLL TO LAUNCH
        </span>
        <ArrowDown className="h-4 w-4 text-muted-foreground/50 animate-bounce" />
      </div>
    </div>
  );
}

export function JobPanel({
  job,
  index,
  total,
  title,
}: {
  job: Experience;
  index: number;
  total: number;
  title?: string;
}) {
  return (
    <div className={`${panelShell} w-[460px] max-w-[90vw] p-6`}>
      {title && (
        <div className="mb-4">
          <SectionTag>SECTOR 01 · FLIGHT LOG</SectionTag>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">{title}</h2>
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xl font-bold tracking-tight">{job.company}</h3>
        <span className="font-mono text-[10px] tracking-widest text-muted-foreground/50 shrink-0">
          {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-1 mb-3">
        <span className="text-sm font-semibold text-foreground">
          {job.title}
        </span>
        <span className="text-xs text-muted-foreground">•</span>
        <Badge variant="secondary" className="text-xs font-medium rounded-lg">
          {job.period}
        </Badge>
      </div>
      <ul className="space-y-1.5 text-sm text-muted-foreground leading-relaxed mb-4">
        {job.description.map((line, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-primary mt-1.5 shrink-0">▸</span>
            <span>{line}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-1.5">
        {job.techStack.map((tech, i) => (
          <Badge
            key={i}
            variant="secondary"
            className="flex items-center gap-1 text-xs rounded-md bg-muted/60 border-0"
          >
            <tech.icon className="w-3 h-3" />
            {tech.name}
          </Badge>
        ))}
      </div>
    </div>
  );
}

export function ProjectPanel({
  project,
  title,
}: {
  project: Project;
  title?: string;
}) {
  return (
    <div className={`${panelShell} w-[440px] max-w-[90vw] overflow-hidden`}>
      {title && (
        <div className="px-6 pt-6">
          <SectionTag>SECTOR 02 · ASTEROID FIELD</SectionTag>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">{title}</h2>
        </div>
      )}
      <div className="p-3">
        <div className="aspect-video bg-muted overflow-hidden rounded-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.image || '/placeholder.svg'}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
      <div className="px-6 pb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold tracking-tight">
            {project.title}
          </h3>
          <div className="flex items-center gap-1.5">
            {project.link && (
              <Link
                className="h-8 w-8 flex items-center justify-center rounded-lg border border-border/60 bg-background/60 hover:bg-muted transition-colors"
                href={project.link}
                target="_blank"
                aria-label="Live application"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
            <Link
              className="h-8 w-8 flex items-center justify-center rounded-lg border border-border/60 bg-background/60 hover:bg-muted transition-colors"
              href={project.github}
              target="_blank"
              aria-label="Source code on GitHub"
            >
              <SiGithub className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          {project.description}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {project.techStack.map((tech, i) => {
            const Icon = tech.icon;
            return (
              <Badge
                key={i}
                variant="secondary"
                className="flex items-center gap-1 text-xs rounded-md bg-muted/60 border-0"
              >
                <Icon className="h-3 w-3" />
                {tech.name}
              </Badge>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ContactPanel({ content }: { content: PortfolioContent }) {
  const { contact, socials, moreProjects, moreProjectsHref, footer } = content;
  return (
    <div className={`${panelShell} w-[440px] max-w-[90vw] p-8 text-center`}>
      <SectionTag>SECTOR 03 · DOCKING BAY</SectionTag>
      <h2 className="mt-2 text-3xl font-bold mb-4 tracking-tight">
        {contact.title}
      </h2>
      <p className="text-muted-foreground text-sm mb-7 leading-relaxed">
        {contact.description}
      </p>
      <div className="flex items-center justify-center gap-3 mb-6">
        {socials.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="h-12 w-12 flex items-center justify-center rounded-xl border border-border/60 bg-background/60 hover:bg-muted hover:border-primary/50 transition-all group"
            aria-label={link.label}
          >
            <link.icon className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
          </Link>
        ))}
      </div>
      <Link
        className="inline-flex items-center text-sm font-medium border border-border/60 rounded-xl py-2.5 px-5 bg-background/60 hover:bg-muted transition-colors"
        href={moreProjectsHref}
        target="_blank"
      >
        <SiGithub className="mr-2 h-4 w-4" />
        {moreProjects}
      </Link>
      <p className="mt-7 text-[11px] text-muted-foreground/60">{footer}</p>
    </div>
  );
}
