import type { TFunction } from 'i18next';
import type { Project } from '@/lib/interfaces';
import { TECH } from './tech';

export const getProjects = (t: TFunction): Project[] => [
  {
    title: t('projects.items.felipe.title'),
    description: t('projects.items.felipe.description'),
    image: '/images/felipe.webp',
    link: 'https://nextjs-langchain-retrieval-qa.vercel.app/',
    github: 'https://github.com/eltatata/Nextjs-langchain-retrievalQA',
    techStack: [
      TECH.nextjs,
      TECH.typescript,
      TECH.langchain,
      TECH.aiSdk,
      TECH.mongodb,
      TECH.tailwind,
    ],
  },
  {
    title: t('projects.items.ecommerce.title'),
    description: t('projects.items.ecommerce.description'),
    image: '/images/ecommerce.webp',
    github: 'https://github.com/eltatata/Nodejs-Scalable-Ecommerce',
    techStack: [
      TECH.nodejs,
      TECH.express,
      TECH.typescript,
      TECH.kafka,
      TECH.docker,
      TECH.stripe,
      TECH.mongodb,
      TECH.cloudinary,
    ],
  },
  {
    title: t('projects.items.reume.title'),
    description: t('projects.items.reume.description'),
    image: '/images/reume.webp',
    link: 'https://reume-frontend.vercel.app',
    github: 'https://github.com/eltatata/Reume-Frontend',
    techStack: [
      TECH.bun,
      TECH.typescript,
      TECH.nextjs,
      TECH.authjs,
      TECH.nodejs,
      TECH.express,
      TECH.prisma,
      TECH.postgresql,
      TECH.jest,
      TECH.swagger,
      TECH.aws,
      TECH.tailwind,
    ],
  },
  {
    title: t('projects.items.tasktraker.title'),
    description: t('projects.items.tasktraker.description'),
    image: '/images/tasktraker.webp',
    link: 'https://tasktraker-ten.vercel.app',
    github: 'https://github.com/eltatata/TASKTRAKER',
    techStack: [
      TECH.nextjs,
      TECH.typescript,
      TECH.tailwind,
      TECH.prisma,
      TECH.mongodb,
      TECH.clerk,
    ],
  },
];
