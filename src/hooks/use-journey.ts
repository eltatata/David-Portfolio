import type { RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@/lib/motion/gsap';
import { Cast, type Cue } from '@/lib/motion/panels';
import { PINNED, scrollToY, voyage } from '@/lib/motion/voyage';
import { clamp, LENGTH, SECTIONS, type SectionKey } from '@/lib/ascii/score';

/**
 * Ties a pinned section to the scroll. `score` turns a position, in screens
 * from the start of the section, into what its text does; the canvas reads
 * the same position from `voyage`. Does nothing on a page that flows.
 */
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
          // Worked out from every section each time, so it is right after any
          // jump, whatever the order in which the sections catch up.
          voyage.at[section] = at.x;
          voyage.section =
            SECTIONS.findLast((key) => voyage.at[key] > 0) ?? SECTIONS[0];
          voyage.x = voyage.at[voyage.section];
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

        // Every link is in the tab order even when its moment is not on
        // stage, so the journey goes to wherever the keyboard is.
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
          voyage.section = SECTIONS[0];
          voyage.x = 0;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );
}

/** Page position of a point of a pinned section, given in screens. */
function yOf(root: HTMLElement, section: SectionKey, x: number) {
  const { top, height } = root.getBoundingClientRect();
  const length = height - window.innerHeight;
  return window.scrollY + top + length * clamp(x / LENGTH[section]);
}

/** Scrolls to a point of a pinned section, given in screens. */
export function scrollToStop(
  root: HTMLElement | null,
  section: SectionKey,
  x: number,
) {
  if (root) scrollToY(yOf(root, section, x));
}
