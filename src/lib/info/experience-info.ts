import type { TFunction } from 'i18next';
import type { Experience } from '@/lib/interfaces';
import { TECH } from './tech';

/** Newest first, like the `jobs` in the translations. */
const ROLES = [
  {
    job: 'job1',
    title: 'appDeveloper',
    current: true,
    techStack: [
      TECH.react,
      TECH.typescript,
      TECH.python,
      TECH.fastapi,
      TECH.databricks,
      TECH.git,
      TECH.github,
    ],
  },
  {
    job: 'job2',
    title: 'azureAIEngineer',
    current: false,
    techStack: [
      TECH.typescript,
      TECH.nodejs,
      TECH.react,
      TECH.python,
      TECH.dotnet,
      TECH.azureDatabricks,
      TECH.sqlServer,
      TECH.azure,
      TECH.azureDevops,
      TECH.azureOpenai,
    ],
  },
  {
    job: 'job3',
    title: 'fullStackDeveloper',
    current: false,
    techStack: [
      TECH.nodejs,
      TECH.typescript,
      TECH.express,
      TECH.python,
      TECH.fastapi,
      TECH.mongodb,
      TECH.docker,
      TECH.azureOpenai,
      TECH.azureDevops,
      TECH.git,
      TECH.github,
    ],
  },
  {
    job: 'job4',
    title: 'nodeJSDeveloper',
    current: false,
    techStack: [
      TECH.nodejs,
      TECH.nextjs,
      TECH.typescript,
      TECH.shadcn,
      TECH.tailwind,
      TECH.mongodb,
      TECH.postgresql,
      TECH.git,
      TECH.github,
      TECH.inngest,
      TECH.aws,
    ],
  },
  {
    job: 'job5',
    title: 'fullStackDeveloper',
    current: false,
    techStack: [
      TECH.nextjs,
      TECH.nestjs,
      TECH.typescript,
      TECH.tailwind,
      TECH.shadcn,
      TECH.postgresql,
      TECH.git,
      TECH.github,
    ],
  },
  {
    job: 'job6',
    title: 'fullStackDeveloper',
    current: false,
    techStack: [
      TECH.typescript,
      TECH.openai,
      TECH.langchain,
      TECH.pinecone,
      TECH.nextjs,
      TECH.tailwind,
      TECH.docker,
      TECH.git,
      TECH.github,
    ],
  },
] as const;

export const getExperiences = (t: TFunction): Experience[] =>
  ROLES.map(({ job, title, current, techStack }) => ({
    current,
    title: t(`experience.${title}`),
    period: t(`experience.jobs.${job}.period`),
    company: t(`experience.jobs.${job}.company`),
    description: t(`experience.jobs.${job}.description`, {
      returnObjects: true,
    }),
    techStack,
  }));
