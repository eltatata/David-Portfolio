'use client';

import React, { useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from 'next-themes';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { useGSAP } from '@gsap/react';
import { useReducedExperience } from '@/hooks/use-reduced-experience';
import { setPointer, setProgress } from '@/lib/scroll/scroll-store';
import { buildStations, progressForSection } from '@/components/three/stations';
import { usePortfolioContent } from './use-portfolio-content';
import { CosmicHud } from './cosmic-hud';
import { CosmicFallback } from './cosmic-fallback';
import { FallbackPage } from './fallback-page';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, useGSAP);

const CosmicScene = dynamic(
  () => import('@/components/three/cosmic-scene'),
  { ssr: false },
);

export function CosmicWorld() {
  const root = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const reduced = useReducedExperience();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== 'light';

  const content = usePortfolioContent();
  const stations = useMemo(
    () => buildStations(content.jobs.length, content.projects.length),
    [content.jobs.length, content.projects.length],
  );

  const showCanvas = reduced === false;

  useGSAP(
    () => {
      // Navbar -> navigate (works in both modes)
      const onNav = (e: Event) => {
        const id = (e as CustomEvent<{ id: string }>).detail?.id;
        if (!id) return;

        if (showCanvas) {
          const target = progressForSection(stations, id);
          const max =
            document.documentElement.scrollHeight - window.innerHeight;
          gsap.to(window, {
            duration: 1.2,
            ease: 'power3.inOut',
            scrollTo: { y: target * max },
          });
        } else {
          document
            .getElementById(id)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
      window.addEventListener('nav-go', onNav);

      // Pointer parallax (normalized -1..1) feeds the 3D camera + crystal
      const onPointer = (e: PointerEvent) => {
        setPointer(
          (e.clientX / window.innerWidth) * 2 - 1,
          -((e.clientY / window.innerHeight) * 2 - 1),
        );
      };
      window.addEventListener('pointermove', onPointer);

      let trigger: ScrollTrigger | undefined;
      if (showCanvas && spacer.current) {
        // Master driver: page scroll -> normalized progress flown by the camera
        trigger = ScrollTrigger.create({
          trigger: spacer.current,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => setProgress(self.progress),
        });
      }

      return () => {
        window.removeEventListener('nav-go', onNav);
        window.removeEventListener('pointermove', onPointer);
        trigger?.kill();
      };
    },
    { scope: root, dependencies: [showCanvas, stations] },
  );

  return (
    <div ref={root}>
      {/* Fixed cosmos backdrop / stage */}
      <div className="fixed inset-0 -z-10 h-full w-full">
        {showCanvas ? (
          <CosmicScene stations={stations} isDark={isDark} />
        ) : (
          <CosmicFallback />
        )}
      </div>

      {showCanvas ? (
        <>
          {/* Holographic targeting HUD — reads out the active station's content
              as a screen-space game UI, layered over the 3D world. */}
          <CosmicHud content={content} stations={stations} />

          {/* Empty scroll track: its height drives the camera flight through
              the stations. */}
          <div
            ref={spacer}
            style={{ height: `${stations.length * 125}vh` }}
            aria-hidden="true"
          />
        </>
      ) : (
        <FallbackPage content={content} />
      )}
    </div>
  );
}
