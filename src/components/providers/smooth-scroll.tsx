'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import i18n from '@/lib/translations/i18n';
import { gsap, MOTION_OK, ScrollTrigger } from '@/lib/motion/gsap';
import { jumpToY, PINNED, scrollToY, setLenis } from '@/lib/motion/voyage';

export function SmoothScroll() {
  useEffect(() => {
    let cancelled = false;

    const refresh = () =>
      requestAnimationFrame(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });

    document.fonts.ready.then(refresh);
    i18n.on('languageChanged', refresh);

    return () => {
      cancelled = true;
      i18n.off('languageChanged', refresh);
    };
  }, []);

  // A pinned page is measured in screens, so after a resize the same pixel is
  // another moment of the journey. This keeps the moment instead.
  useEffect(() => {
    let y = window.scrollY;
    let length = ScrollTrigger.maxScroll(window);
    let width = window.innerWidth;
    let moment: number | null = null;

    const onScroll = () => {
      if (moment === null) y = window.scrollY;
    };
    const onResize = () => {
      // On phones only the browser bar changes the height: nothing moves.
      if (ScrollTrigger.isTouch === 1 && window.innerWidth === width) return;
      width = window.innerWidth;
      if (window.matchMedia(PINNED).matches) moment ??= y / length;
    };
    const onRefresh = () => {
      length = ScrollTrigger.maxScroll(window) || 1;
      if (moment === null) return;
      y = moment * length;
      moment = null;
      jumpToY(y);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    ScrollTrigger.addEventListener('refresh', onRefresh);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      ScrollTrigger.removeEventListener('refresh', onRefresh);
    };
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      const lenis = new Lenis({
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - 2 ** (-10 * t)),
        smoothWheel: true,
        allowNestedScroll: true,
      });
      setLenis(lenis);

      lenis.on('scroll', ScrollTrigger.update);

      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      const onClick = (event: MouseEvent) => {
        if (!(event.target instanceof Element)) return;
        const anchor = event.target.closest('a[href^="#"]');
        const id = anchor?.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector<HTMLElement>(id);
        if (!target) return;
        event.preventDefault();
        window.history.pushState(null, '', id);
        const margin = parseFloat(getComputedStyle(target).scrollMarginTop);
        scrollToY(window.scrollY + target.getBoundingClientRect().top - margin);
        // The native jump this replaces also takes the keyboard there.
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      };

      document.addEventListener('click', onClick);

      return () => {
        document.removeEventListener('click', onClick);
        gsap.ticker.remove(raf);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
        setLenis(null);
      };
    });

    return () => mm.revert();
  }, []);

  return null;
}
