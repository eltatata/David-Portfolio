import React from 'react';
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { ThemeProvider } from '@/components/providers/theme-provider';
import './globals.css';
import { I18nProvider } from '@/components/providers/i18n-provider';

const inter = Inter({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'David Portfolio',
  description:
    'Full Stack Developer portfolio showcasing modern web applications built with Next.js, TypeScript, and AI integration. Features interactive chat, multilingual support, dark/light themes, animated UI components, and a comprehensive showcase of professional experience and projects in software development.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <div className="relative z-10 w-full">
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <I18nProvider>
              {children}
              <Analytics />
              <SpeedInsights />
            </I18nProvider>
          </ThemeProvider>
        </div>
      </body>
    </html>
  );
}
