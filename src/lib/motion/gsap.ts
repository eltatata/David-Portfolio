import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export const MOTION_OK = '(prefers-reduced-motion: no-preference)';

export const EASE = {
  out: 'expo.out',
} as const;

export { gsap, ScrollTrigger };
