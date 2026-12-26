import type { IconType } from 'react-icons';

export interface Tech {
  name: string;
  icon: IconType;
}

export interface Experience {
  period: string;
  title: string;
  company: string;
  description: string[];
  techStack: readonly Tech[];
  current: boolean;
}

export interface Project {
  title: string;
  description: string;
  image: string;
  link?: string;
  github: string;
  techStack: readonly Tech[];
}
