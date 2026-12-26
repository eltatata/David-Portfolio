import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/info/profile';
import { PATHS } from '@/lib/translations/languages';

const absolute = (path: string) => new URL(path, SITE_URL).href;

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = {
    en: absolute(PATHS.en),
    es: absolute(PATHS.es),
    'x-default': absolute(PATHS.en),
  };
  return Object.values(PATHS).map((path) => ({
    url: absolute(path),
    alternates: { languages },
  }));
}
