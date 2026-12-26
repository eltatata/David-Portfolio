import { getExperiences } from '@/lib/info/experience-info';
import { logosInfo } from '@/lib/info/logos-info';
import { GITHUB_URL, LINKEDIN_URL, NAME, SITE_URL } from '@/lib/info/profile';
import { i18n } from '@/lib/translations/i18n';
import { PATHS } from '@/lib/translations/languages';
import type { Language } from '@/lib/translations/translations';

const SITE_ID = `${SITE_URL}/#website`;
const PERSON_ID = `${SITE_URL}/#person`;

export function structuredData(language: Language) {
  const { t } = i18n[language];
  const url = SITE_URL + PATHS[language];
  const [jobTitle] = t('about.display.lines', { returnObjects: true });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': SITE_ID,
        url: SITE_URL,
        name: NAME,
        inLanguage: Object.keys(PATHS),
      },
      {
        '@type': 'ProfilePage',
        '@id': `${url}#webpage`,
        url,
        name: t('meta.title'),
        description: t('meta.description'),
        inLanguage: language,
        isPartOf: { '@id': SITE_ID },
        mainEntity: { '@id': PERSON_ID },
      },
      {
        '@type': 'Person',
        '@id': PERSON_ID,
        name: NAME,
        url: SITE_URL,
        jobTitle,
        description: t('about.description'),
        sameAs: [LINKEDIN_URL, GITHUB_URL],
        worksFor: getExperiences(t)
          .filter(({ current }) => current)
          .map(({ company }) => ({ '@type': 'Organization', name: company })),
        knowsAbout: logosInfo.map(({ name }) => name),
      },
    ],
  };
}
