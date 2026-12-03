'use client';

import { useEffect, useRef } from 'react';

/**
 * Instant-start Hero Video Background:
 * - Renders immediately at full opacity with 20KB poster frame (zero hydration delay)
 * - Uses `preload="auto"` on the 1.35MB faststart H.264 MP4
 * - Pauses via IntersectionObserver when scrolled out of view
 * - Respects `prefers-reduced-motion: reduce`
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

    // Trigger playback immediately in case autoplay was deferred during hydration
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
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#050507]"
    >
      <video
        ref={videoRef}
        src="/background/hero-optimized.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/background/hero-poster.jpg"
        className="h-full w-full scale-[1.03] object-cover opacity-80 will-change-transform"
      />

      {/* Editorial dark scrim & radial vignette for luxury contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 70% at 50% 40%, rgba(5,5,7,0.16) 0%, rgba(5,5,7,0.62) 78%, rgba(5,5,7,0.92) 100%)',
        }}
      />
      {/* Seamless top & bottom dissolve into #050507 */}
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#050507]/80 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#050507] via-[#050507]/75 to-transparent" />
    </div>
  );
}
