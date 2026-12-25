import type { Tech } from '@/lib/interfaces';
import { TECH } from './tech';

export const logosInfo: Tech[] = [
  TECH.nodejs,
  TECH.express,
  { ...TECH.nestjs, name: 'NestJS' },
  TECH.typescript,
  TECH.nextjs,
  TECH.react,
  TECH.tailwind,
  TECH.git,
  TECH.mongodb,
  TECH.postgresql,
  TECH.prisma,
  TECH.docker,
  TECH.aws,
  TECH.vercel,
  TECH.langchain,
  TECH.databricks,
  TECH.jest,
];
