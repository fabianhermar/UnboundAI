'use client';

import { useId } from 'react';

interface UnboundLogoProps {
  size?: number;
  className?: string;
  withGlow?: boolean;
}

/**
 * UnboundAI Signature Emblem:
 * - Broken orbital ring (symbolizing zero boundaries)
 * - Sculpted champagne-gold "U" wings rising upward
 * - Luminous 4-point neural spark ascending freely at the apex
 */
export function UnboundLogo({ size = 44, className = '', withGlow = false }: UnboundLogoProps) {
  const uid = useId().replace(/:/g, '');
  const goldGrad = `unbound-gold-${uid}`;
  const silverGrad = `unbound-silver-${uid}`;
  const sparkGrad = `unbound-spark-${uid}`;
  const glowGrad = `unbound-glow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="UnboundAI Logo"
    >
      <defs>
        <linearGradient id={goldGrad} x1="12" y1="10" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FAF0DA" />
          <stop offset="38%" stopColor="#DEC08A" />
          <stop offset="72%" stopColor="#B89154" />
          <stop offset="100%" stopColor="#7C5C2C" />
        </linearGradient>

        <linearGradient id={silverGrad} x1="8" y1="8" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#A1A1AA" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.18" />
        </linearGradient>

        <linearGradient id={sparkGrad} x1="32" y1="7" x2="32" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F8EBD0" />
          <stop offset="100%" stopColor="#D6B47C" />
        </linearGradient>

        <radialGradient id={glowGrad} cx="50%" cy="38%" r="48%">
          <stop offset="0%" stopColor="#E6C994" stopOpacity="0.32" />
          <stop offset="55%" stopColor="#D6B47C" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#D6B47C" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ambient Aura */}
      {withGlow && <circle cx="32" cy="30" r="30" fill={`url(#${glowGrad})`} />}

      {/* Open / Unbound Orbital Arc (broken at top to symbolize liberation) */}
      <path
        d="M 15.2 14.8 A 24.5 24.5 0 1 0 48.8 14.8"
        stroke={`url(#${silverGrad})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Sculpted Left Wing of the Unbound "U" */}
      <path
        d="M 17 20 C 17 36.5 22.5 47.5 32 51.5 C 25.8 45.2 23.2 35.8 23.2 23.5 L 17 20 Z"
        fill={`url(#${goldGrad})`}
      />

      {/* Sculpted Right Wing of the Unbound "U" */}
      <path
        d="M 47 20 C 47 36.5 41.5 47.5 32 51.5 C 38.2 45.2 40.8 35.8 40.8 23.5 L 47 20 Z"
        fill={`url(#${goldGrad})`}
      />

      {/* Inner Architectural V-Chevrons (Depth & Precision) */}
      <path
        d="M 21.5 28.5 C 22.8 39.2 26.8 46 32 49 C 37.2 46 41.2 39.2 42.5 28.5"
        stroke="#FAF0DA"
        strokeOpacity="0.55"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Ascending 4-Point Neural Spark (Intelligence Unbound) */}
      <path
        d="M 32 8 C 33.1 16.2 35.8 18.9 44 20 C 35.8 21.1 33.1 23.8 32 32 C 30.9 23.8 28.2 21.1 20 20 C 28.2 18.9 30.9 16.2 32 8 Z"
        fill={`url(#${sparkGrad})`}
      />

      {/* Micro Diamond Core */}
      <circle cx="32" cy="20" r="1.8" fill="#FFFFFF" />
    </svg>
  );
}
