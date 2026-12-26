import type { RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import { clamp } from '@/lib/math';
import { gsap } from '@/lib/motion/gsap';
import { Cast, type Cue } from '@/lib/motion/panels';
import { PINNED, scrollToY, voyage } from '@/lib/motion/voyage';
import { LENGTH, type SectionKey } from '@/lib/ascii/score';

export function useJourney(
  section: SectionKey,
  root: RefObject<HTMLElement | null>,
  score: (x: number) => Cue,
) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(PINNED, () => {
        const element = root.current;
        if (!element) return;
        const cast = new Cast(element, section);
        const at = { x: 0 };

        const move = () => {
          cast.place(score(at.x));
          voyage.at[section] = at.x;
        };

        gsap.to(at, {
          x: LENGTH[section],
          ease: 'none',
          onUpdate: move,
          scrollTrigger: {
            trigger: element,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            onRefresh: () => {
              cast.measure();
              move();
            },
          },
        });

        // Links can take the focus while their moment is not on stage.
        const follow = ({ target }: FocusEvent) => {
          if (!(target instanceof Element)) return;
          if (!target.matches(':focus-visible')) return;
          const stop = target.closest<HTMLElement>('[data-stop]');
          if (stop) scrollToY(yOf(element, section, Number(stop.dataset.stop)));
        };
        element.addEventListener('focusin', follow);

        return () => {
          element.removeEventListener('focusin', follow);
          cast.release();
          voyage.at[section] = 0;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );
}

function yOf(root: HTMLElement, section: SectionKey, x: number) {
  const { top, height } = root.getBoundingClientRect();
  const length = height - window.innerHeight;
  return window.scrollY + top + length * clamp(x / LENGTH[section]);
}

export function scrollToStop(
  root: HTMLElement | null,
  section: SectionKey,
  x: number,
) {
  if (root) scrollToY(yOf(root, section, x));
}
