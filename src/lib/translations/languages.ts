import type { Language } from './translations';

export const PATHS: Record<Language, string> = { en: '/', es: '/es' };

export const languageAt = (pathname: string): Language =>
  pathname === PATHS.es ? 'es' : 'en';

export async function languageOf(params: Promise<{ lang?: string[] }>) {
  const { lang = [] } = await params;
  return languageAt(`/${lang.join('/')}`);
}
