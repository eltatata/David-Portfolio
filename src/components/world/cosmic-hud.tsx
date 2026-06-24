'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, ArrowDown, ExternalLink } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { scrollState } from '@/lib/scroll/scroll-store';
import type { StationDef } from '@/components/three/stations';
import type { Experience, Project } from '@/lib/interfaces';
import type { PortfolioContent } from './use-portfolio-content';

/* ------------------------------------------------------------------ */
/* Shared HUD chrome                                                   */
/* ------------------------------------------------------------------ */

function CornerBrackets() {
  const base = 'pointer-events-none absolute h-5 w-5 border-[var(--accent)]/70';
  return (
    <>
      <span className={`${base} left-0 top-0 border-l-2 border-t-2`} />
      <span className={`${base} right-0 top-0 border-r-2 border-t-2`} />
      <span className={`${base} bottom-0 left-0 border-b-2 border-l-2`} />
      <span className={`${base} bottom-0 right-0 border-b-2 border-r-2`} />
    </>
  );
}

function TechTags({
  stack,
}: {
  stack: { name: string; icon: React.ComponentType<{ className?: string }> }[];
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {stack.map((tech, i) => {
        const Icon = tech.icon;
        return (
          <span
            key={i}
            className="inline-flex items-center gap-1 rounded-md border border-[var(--accent)]/25 bg-[var(--accent)]/5 px-2 py-0.5 text-xs text-foreground/90"
          >
            <Icon className="h-3 w-3" />
            {tech.name}
          </span>
        );
      })}
    </div>
  );
}

function HudLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--accent)]/30 bg-background/40 text-muted-foreground transition-colors hover:border-[var(--accent)] hover:text-foreground"
    >
      {children}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Per-station readouts (same content as before, HUD styling)          */
/* ------------------------------------------------------------------ */

function HudHero({ content }: { content: PortfolioContent }) {
  const { about, logos } = content;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl">
        {about.greeting}
      </h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {about.description}
      </p>

      <div className="flex items-center gap-3">
        <Button
          asChild
          className="h-11 rounded-xl px-5 text-sm font-medium transition-opacity hover:opacity-90"
          style={{ backgroundColor: 'var(--accent)', color: '#1a1205' }}
        >
          <Link className="flex items-center" href={about.cvHref} download>
            <Download className="mr-2 h-4 w-4" />
            {about.downloadCV}
          </Link>
        </Button>
        <HudLink href={about.linkedin} label="LinkedIn">
          <FaLinkedinIn className="h-4 w-4" />
        </HudLink>
        <HudLink href={about.github} label="GitHub">
          <SiGithub className="h-4 w-4" />
        </HudLink>
      </div>

      <div>
        <p className="mb-2 font-mono text-[10px] tracking-[0.3em] text-[var(--accent)]/70">
          [ SYSTEMS ]
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xl text-muted-foreground/70 [&_svg]:transition-colors hover:[&_svg]:text-foreground">
          {logos.map((logo, i) => (
            <span
              key={i}
              title={logo.title}
              className="hover:text-[var(--accent)]"
            >
              {logo.node}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 pt-1 text-muted-foreground/50">
        <ArrowDown className="h-4 w-4 animate-bounce" />
        <span className="font-mono text-[10px] tracking-[0.3em]">
          SCROLL TO LAUNCH
        </span>
      </div>
    </div>
  );
}

function HudJob({
  job,
  index,
  total,
}: {
  job: Experience;
  index: number;
  total: number;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xl font-bold tracking-tight">{job.company}</h3>
        <span className="shrink-0 font-mono text-[10px] tracking-widest text-muted-foreground/50">
          {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-foreground">
          {job.title}
        </span>
        <span className="text-xs text-muted-foreground">•</span>
        <Badge variant="secondary" className="rounded-lg text-xs font-medium">
          {job.period}
        </Badge>
      </div>
      <ul className="space-y-1.5 text-sm leading-relaxed text-muted-foreground">
        {job.description.map((line, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-1.5 shrink-0 text-[var(--accent)]">▸</span>
            <span>{line}</span>
          </li>
        ))}
      </ul>
      <TechTags stack={job.techStack} />
    </div>
  );
}

function HudProject({ project }: { project: Project }) {
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-[var(--accent)]/20">
        <div className="aspect-video bg-muted">
          <img
            src={project.image || '/placeholder.svg'}
            alt={project.title}
            className="h-full w-full object-cover"
          />
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold tracking-tight">
          {project.title}
        </h3>
        <div className="flex items-center gap-1.5">
          {project.link && (
            <HudLink href={project.link} label="Live application">
              <ExternalLink className="h-3.5 w-3.5" />
            </HudLink>
          )}
          <HudLink href={project.github} label="Source code on GitHub">
            <SiGithub className="h-3.5 w-3.5" />
          </HudLink>
        </div>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {project.description}
      </p>
      <TechTags stack={project.techStack} />
    </div>
  );
}

function HudContact({ content }: { content: PortfolioContent }) {
  const { contact, socials, moreProjects, moreProjectsHref, footer } = content;
  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold tracking-tight">{contact.title}</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {contact.description}
      </p>
      <div className="flex items-center gap-3">
        {socials.map((link) => (
          <HudLink key={link.label} href={link.href} label={link.label}>
            <link.icon className="h-5 w-5" />
          </HudLink>
        ))}
      </div>
      <Link
        className="inline-flex items-center rounded-xl border border-[var(--accent)]/30 bg-background/40 px-5 py-2.5 text-sm font-medium transition-colors hover:border-[var(--accent)] hover:bg-muted"
        href={moreProjectsHref}
        target="_blank"
      >
        <SiGithub className="mr-2 h-4 w-4" />
        {moreProjects}
      </Link>
      <p className="pt-2 text-[11px] text-muted-foreground/60">{footer}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* HUD shell                                                           */
/* ------------------------------------------------------------------ */

const SECTOR_LABEL: Record<StationDef['kind'], string> = {
  about: 'ORIGIN',
  job: 'FLIGHT LOG',
  project: 'CARGO',
  contact: 'DOCKING BAY',
};

function targetName(station: StationDef, content: PortfolioContent): string {
  switch (station.kind) {
    case 'about':
      return content.about.badge;
    case 'job':
      return content.jobs[station.dataIndex]?.company ?? '';
    case 'project':
      return content.projects[station.dataIndex]?.title ?? '';
    case 'contact':
      return content.contact.title;
  }
}

interface CosmicHudProps {
  content: PortfolioContent;
  stations: StationDef[];
}

/**
 * Screen-space holographic interface that "scans" whatever station the camera
 * is dwelling on and reads out its content — like a ship's targeting computer.
 * Lives OUTSIDE the R3F <Canvas>; it samples the shared scroll store every
 * frame (no React churn) and only re-renders when the active station changes.
 */
export function CosmicHud({ content, stations }: CosmicHudProps) {
  const [active, setActive] = useState(0);
  const lastIdx = useRef(0);
  const barRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const idx = Math.min(
        Math.max(scrollState.activeStation, 0),
        stations.length - 1,
      );
      if (idx !== lastIdx.current) {
        lastIdx.current = idx;
        setActive(idx);
      }
      const pct = Math.round(scrollState.progress * 100);
      if (barRef.current) barRef.current.style.width = `${pct}%`;
      if (pctRef.current) pctRef.current.textContent = `${pct}%`;
      if (statusRef.current) {
        statusRef.current.textContent =
          scrollState.scan > 0.82 ? 'TARGET LOCKED' : 'SCANNING…';
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stations.length]);

  const station = stations[active];
  if (!station) return null;
  const accent = station.accent;
  // Keep the readout clear of its body: the object sits on the right when the
  // station's x ≥ 0, so the card goes left — and vice versa.
  const cardOnRight = station.x < 0;

  let body: React.ReactNode = null;
  if (station.kind === 'about') body = <HudHero content={content} />;
  else if (station.kind === 'job')
    body = (
      <HudJob
        job={content.jobs[station.dataIndex]}
        index={station.dataIndex}
        total={content.jobs.length}
      />
    );
  else if (station.kind === 'project')
    body = <HudProject project={content.projects[station.dataIndex]} />;
  else if (station.kind === 'contact') body = <HudContact content={content} />;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-20 flex items-center px-4 sm:px-10 ${
        cardOnRight ? 'justify-end' : 'justify-start'
      }`}
      style={{ '--accent': accent } as React.CSSProperties}
    >
      <motion.div
        layout="position"
        transition={{ layout: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
        className="relative w-full max-w-[92vw] sm:max-w-[520px] lg:max-w-[560px]"
      >
        {/* outer frame */}
        <div className="pointer-events-auto relative overflow-hidden rounded-2xl border border-[var(--accent)]/30 bg-card/70 p-6 shadow-[0_0_60px_-15px_var(--accent)] backdrop-blur-xl">
          <CornerBrackets />

          {/* scanline overlay */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, var(--accent) 0px, var(--accent) 1px, transparent 1px, transparent 4px)',
            }}
          />

          {/* header */}
          <div className="relative mb-4 flex items-center justify-between font-mono text-[10px] tracking-[0.3em]">
            <span className="text-[var(--accent)]">
              SECTOR {String(active + 1).padStart(2, '0')} ·{' '}
              {SECTOR_LABEL[station.kind]}
            </span>
            <span className="flex items-center gap-1.5 text-muted-foreground/70">
              <span
                className="inline-block h-1.5 w-1.5 animate-pulse rounded-full"
                style={{ backgroundColor: accent }}
              />
              <span ref={statusRef}>SCANNING…</span>
            </span>
          </div>

          {/* target line */}
          <div className="relative mb-4 flex items-baseline justify-between gap-2 border-b border-[var(--accent)]/15 pb-3">
            <div className="flex min-w-0 items-baseline gap-2">
              <span className="font-mono text-[10px] text-muted-foreground/60">
                {'>'} TARGET
              </span>
              <span className="truncate text-sm font-semibold text-foreground">
                {targetName(station, content)}
              </span>
            </div>
            <span className="shrink-0 font-mono text-[10px] tracking-[0.2em] text-[var(--accent)]">
              {station.bodyName}
            </span>
          </div>

          {/* animated body */}
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={station.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                {body}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* footer progress */}
          <div className="relative mt-5 flex items-center gap-3 border-t border-[var(--accent)]/15 pt-3 font-mono text-[10px] tracking-widest text-muted-foreground/60">
            <span>NAV</span>
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/10">
              <div
                ref={barRef}
                className="h-full rounded-full"
                style={{ width: '0%', backgroundColor: accent }}
              />
            </div>
            <span ref={pctRef}>0%</span>
          </div>
        </div>

        {/* station dots */}
        <div className="mt-3 flex items-center justify-center gap-2">
          {stations.map((s, i) => (
            <span
              key={s.id}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: i === active ? 18 : 6,
                backgroundColor:
                  i === active ? accent : 'rgba(148,163,184,0.35)',
              }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
