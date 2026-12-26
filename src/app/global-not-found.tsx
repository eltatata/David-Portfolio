import type { Metadata } from 'next';
import { NAME } from '@/lib/info/profile';
import { i18n } from '@/lib/translations/i18n';
import { PATHS } from '@/lib/translations/languages';
import { jetbrainsMono } from './font';
import './globals.css';

export const metadata: Metadata = {
  title: `${i18n.en.t('notFound.title')} — ${NAME}`,
};

// The address doesn't say which language to use, so it speaks both.
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className={`${jetbrainsMono.variable} antialiased`}>
        <main className="gutter flex min-h-svh flex-col justify-center gap-12">
          <section>
            <h1 className="type-display type-display-lg">
              {i18n.en.t('notFound.title')}
            </h1>
            <a
              href={PATHS.en}
              className="type-label mt-4 inline-block py-3 text-primary underline"
            >
              {i18n.en.t('notFound.home')}
            </a>
          </section>
          <section lang="es">
            <h2 className="type-display type-display-lg">
              {i18n.es.t('notFound.title')}
            </h2>
            <a
              href={PATHS.es}
              className="type-label mt-4 inline-block py-3 text-primary underline"
            >
              {i18n.es.t('notFound.home')}
            </a>
          </section>
        </main>
      </body>
    </html>
  );
}
