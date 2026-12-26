import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { I18nProvider } from '@/components/providers/i18n-provider';
import { SmoothScroll } from '@/components/providers/smooth-scroll';
import { GITHUB_URL, NAME, SITE_URL } from '@/lib/info/profile';
import { i18n } from '@/lib/translations/i18n';
import { languageOf, PATHS } from '@/lib/translations/languages';
import { jetbrainsMono } from '../font';
import shareEn from './share-en.png';
import shareEs from './share-es.png';
import '../globals.css';

const SHARE_IMAGES = { en: shareEn, es: shareEs };
const LOCALES = { en: 'en_US', es: 'es_CO' };

export const dynamicParams = false;

export const generateStaticParams = () => [{ lang: [] }, { lang: ['es'] }];

type RootLayoutProps = LayoutProps<'/[[...lang]]'>;

export async function generateMetadata({
  params,
}: RootLayoutProps): Promise<Metadata> {
  const language = await languageOf(params);
  const { t } = i18n[language];
  const { src, width, height } = SHARE_IMAGES[language];
  const title = t('meta.title');
  const description = t('meta.description');

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    authors: [{ name: NAME, url: GITHUB_URL }],
    creator: NAME,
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
    alternates: {
      canonical: PATHS[language],
      languages: { ...PATHS, 'x-default': PATHS.en },
    },
    openGraph: {
      type: 'website',
      url: PATHS[language],
      title,
      description,
      siteName: NAME,
      locale: LOCALES[language],
      alternateLocale: Object.values(LOCALES).filter(
        (locale) => locale !== LOCALES[language],
      ),
      images: { url: src, width, height, alt: t('meta.shareAlt') },
    },
    twitter: { card: 'summary_large_image' },
  };
}

export const viewport: Viewport = {
  themeColor: '#000000',
  colorScheme: 'dark',
};

export default async function RootLayout({
  children,
  params,
}: RootLayoutProps) {
  return (
    <html lang={await languageOf(params)}>
      <body className={`${jetbrainsMono.variable} antialiased`}>
        <I18nProvider>
          <SmoothScroll />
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
