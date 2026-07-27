import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export const EASE = {
  out: 'expo.out',
} as const;

export const DUR = {
  base: 0.7,
} as const;

export { gsap, ScrollTrigger };
