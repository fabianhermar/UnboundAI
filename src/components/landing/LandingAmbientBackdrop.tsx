'use client';

import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  tint: string;
  glow: boolean;
}

const TINTS = [
  '250, 240, 218', // Champagne Highlight
  '222, 192, 138', // Champagne Gold
  '214, 180, 124', // Warm Gold
  '94, 234, 212',  // Cyber Teal accent
  '184, 145, 84',  // Antique Bronze
] as const;

export function LandingAmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let width = window.innerWidth;
    let height = window.innerHeight;

    function resize() {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();

    const count = Math.min(150, Math.max(85, Math.floor((width * height) / 13000)));

    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: i % 6 === 0 ? 1.9 + Math.random() * 1.4 : 0.85 + Math.random() * 1.15,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -0.14 - Math.random() * 0.28,
      baseAlpha: i % 6 === 0 ? 0.58 + Math.random() * 0.34 : 0.28 + Math.random() * 0.36,
      phase: Math.random() * Math.PI * 2,
      speed: 0.014 + Math.random() * 0.022,
      tint: TINTS[i % TINTS.length],
      glow: i % 4 === 0,
    }));

    window.addEventListener('resize', resize);

    let rafId = 0;

    function drawFrame() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += p.speed;

          if (p.y < -16) {
            p.y = height + 16;
            p.x = Math.random() * width;
          }
          if (p.x < -16) p.x = width + 16;
          if (p.x > width + 16) p.x = -16;
        }

        const alpha = p.baseAlpha * (0.58 + 0.42 * Math.sin(p.phase));

        if (p.glow) {
          const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5.5);
          halo.addColorStop(0, `rgba(${p.tint}, ${(alpha * 0.5).toFixed(3)})`);
          halo.addColorStop(1, `rgba(${p.tint}, 0)`);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 5.5, 0, Math.PI * 2);
          ctx.fillStyle = halo;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.tint}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Futuristic obsidian-cyber atmosphere */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 48% at 78% 8%, rgba(214, 180, 124, 0.14), transparent 62%), radial-gradient(ellipse 55% 42% at 12% 48%, rgba(45, 212, 191, 0.065), transparent 68%), radial-gradient(ellipse 55% 45% at 86% 80%, rgba(167, 139, 250, 0.06), transparent 68%)',
        }}
      />
      {/* Pure floating quantum particles (no connecting web lines) */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="editorial-grain absolute inset-0" />
    </div>
  );
}
