'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { FaLinkedinIn } from 'react-icons/fa';
import { SectionHeader } from '@/components/craft/section-header';
import { Reveal } from '@/components/craft/reveal';
import SlicedText from '@/components/kokonutui/sliced-text';

export function Contact() {
  const { t } = useTranslation();

  const channels = [
    {
      href: 'https://www.linkedin.com/in/david-tabares-seguro/',
      icon: FaLinkedinIn,
      label: 'LinkedIn',
      handle: 'david-tabares-seguro',
    },
    {
      href: 'https://github.com/eltatata',
      icon: SiGithub,
      label: 'GitHub',
      handle: 'eltatata',
    },
  ];

  return (
    <section id="contact" className="gutter pt-16 pb-16 sm:pt-24 lg:pt-32">
      <SectionHeader title={t('contact.title')} legend={t('contact.label')} />

      <Reveal className="mt-12 max-w-2xl">
        <p className="type-lead">{t('contact.description')}</p>
      </Reveal>

      <Reveal className="mt-14 flex flex-col" stagger={0.08}>
        {channels.map((channel) => (
          <Link
            key={channel.label}
            href={channel.href}
            target="_blank"
            rel="noreferrer"
            className="group flex w-full items-center justify-between gap-6 border-t border-hairline py-6 last:border-b"
          >
            <span className="flex items-center gap-4">
              <channel.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <SlicedText
                text={channel.label}
                splitSpacing={5}
                className="type-display type-display-md"
              />
            </span>
            <span className="flex items-center gap-4">
              <span className="type-label hidden opacity-80 sm:block">
                {channel.handle}
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </span>
          </Link>
        ))}
      </Reveal>
    </section>
  );
}
