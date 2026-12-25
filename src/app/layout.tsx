import React from 'react';
import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { I18nProvider } from '@/components/providers/i18n-provider';
import { SmoothScroll } from '@/components/providers/smooth-scroll';
import './globals.css';

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono-code',
  subsets: ['latin'],
  display: 'swap',
});

const SITE_URL = 'https://david-portfolio-eltatata.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'David Tabares Seguro — Full Stack & AI Engineer',
    template: '%s · David Tabares Seguro',
  },
  description:
    'Full Stack Software Engineer and AI Engineer with 3+ years of experience across Microsoft, Globant and Tres Pi. TypeScript, Node.js, React, Python, Azure and AWS — with Generative AI shipped to production. Ask the portfolio directly: it runs a RAG over my own résumé.',
  authors: [
    { name: 'David Tabares Seguro', url: 'https://github.com/eltatata' },
  ],
  creator: 'David Tabares Seguro',
  keywords: [
    'Full Stack Engineer',
    'AI Engineer',
    'TypeScript',
    'Node.js',
    'React',
    'Next.js',
    'Python',
    'Azure',
    'AWS',
    'LangChain',
    'RAG',
    'Medellín',
  ],
  openGraph: {
    type: 'website',
    url: SITE_URL,
    title: 'David Tabares Seguro — Full Stack & AI Engineer',
    description:
      'Portfolio with a retrieval-augmented assistant running on my own résumé. Microsoft, Globant, Tres Pi. TypeScript, Python, Azure, AWS.',
    siteName: 'David Tabares Seguro',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'David Tabares Seguro — Full Stack & AI Engineer',
    description:
      'Portfolio with a retrieval-augmented assistant running on my own résumé.',
  },
};

export const viewport: Viewport = {
  themeColor: '#000000',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${jetbrainsMono.variable} antialiased`}>
        <I18nProvider>
          <SmoothScroll />
          <a
            href="#main"
            className="type-label sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          {children}
        </I18nProvider>
        {/* Their scripts only exist on Vercel; elsewhere they are two 404s. */}
        {process.env.VERCEL ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  );
}
