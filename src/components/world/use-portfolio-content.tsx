'use client';

import type React from 'react';
import { useTranslation } from 'react-i18next';
import { Mail } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';
import { getExperiences } from '@/lib/info/experience-info';
import { getProjects } from '@/lib/info/projects-info';
import { logosInfo } from '@/lib/info/logos-info';
import type { Experience, Project } from '@/lib/interfaces';

export interface SocialLink {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}

export interface PortfolioContent {
  about: {
    badge: string;
    greeting: string;
    description: string;
    downloadCV: string;
    cvHref: string;
    linkedin: string;
    github: string;
  };
  logos: { node: React.ReactNode; title: string }[];
  experienceTitle: string;
  jobs: Experience[];
  projectsTitle: string;
  projects: Project[];
  moreProjects: string;
  moreProjectsHref: string;
  contact: { title: string; description: string };
  socials: SocialLink[];
  footer: string;
}

/**
 * Builds all translated portfolio content in one place — OUTSIDE the R3F
 * <Canvas> — so React Three Fiber's separate reconciler never needs the i18n
 * context. The resolved data is passed as plain props into both the in-world
 * 3D panels and the reduced-motion fallback page.
 */
export function usePortfolioContent(): PortfolioContent {
  const { t } = useTranslation();

  return {
    about: {
      badge: t('about.title'),
      greeting: t('about.greeting'),
      description: t('about.description'),
      downloadCV: t('about.downloadCV'),
      cvHref: '/docs/CV David Tabares Seguro 2025-3.pdf',
      linkedin: 'https://www.linkedin.com/in/david-tabares-seguro/',
      github: 'https://github.com/eltatata',
    },
    logos: logosInfo,
    experienceTitle: t('experience.title'),
    jobs: getExperiences(t),
    projectsTitle: t('projects.title'),
    projects: getProjects(t),
    moreProjects: t('projects.viewProject'),
    moreProjectsHref: 'https://github.com/eltatata',
    contact: {
      title: t('contact.title'),
      description: t('contact.description'),
    },
    socials: [
      {
        href: 'https://mail.google.com/mail/?view=cm&fs=1&to=davidtowo75@gmail.com&su=Hello%2C%20I%20come%20from%20your%20portfolio%20and%20I%20would%20like%20to%20contact%20you',
        icon: Mail,
        label: 'Email',
      },
      {
        href: 'https://www.linkedin.com/in/david-tabares-seguro/',
        icon: FaLinkedinIn,
        label: 'LinkedIn',
      },
      { href: 'https://github.com/eltatata', icon: SiGithub, label: 'GitHub' },
    ],
    footer: t('footer.copyright'),
  };
}
