'use client';

import { useEffect, useRef } from 'react';
import { withBasePath } from '@/lib/base-path';

/**
 * Instant-start Hero Video Background:
 * - Renders immediately with 24 KB poster frame (zero hydration delay)
 * - Uses the 1.41 MB faststart H.264 MP4 (< 1.5 MB budget)
 * - Pauses via IntersectionObserver when scrolled out of view
 * - Respects `prefers-reduced-motion: reduce`
 * - Layered dark obsidian scrim ensures WCAG 2.2 AA contrast over every frame
 */
export function HeroVideoBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      video.pause();
      return;
    }

    void video.play().catch(() => {});

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#070709]"
    >
      <video
        ref={videoRef}
        src={withBasePath('/background/hero-optimized.mp4')}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={withBasePath('/background/hero-poster.jpg')}
        className="h-full w-full scale-[1.03] object-cover opacity-75 will-change-transform"
      />

      {/* Directional contrast scrim: deeper behind left copy column, breathing room over right depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(95deg, rgba(7,7,9,0.86) 0%, rgba(7,7,9,0.62) 48%, rgba(7,7,9,0.44) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 70% at 62% 38%, rgba(7,7,9,0.08) 0%, rgba(7,7,9,0.58) 76%, rgba(7,7,9,0.94) 100%)',
        }}
      />

      {/* Seamless top & bottom dissolve into #070709 */}
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#070709]/85 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#070709] via-[#070709]/80 to-transparent" />
    </div>
  );
}
