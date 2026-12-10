'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Smooth scrolling that stays in sync with GSAP ScrollTrigger.
// Skipped entirely when the visitor prefers reduced motion.
export default function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // Re-measure pinned sections whenever the page height changes (lazy 3D parts,
    // images and fonts all load after the first measurement).
    let refreshTimer;
    const ro = new ResizeObserver(() => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 250);
    });
    ro.observe(document.body);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return () => {
        clearTimeout(refreshTimer);
        ro.disconnect();
      };
    }

    const lenis = new Lenis({ duration: 1.1, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      clearTimeout(refreshTimer);
      ro.disconnect();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
