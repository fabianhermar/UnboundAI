import type { ReactNode } from 'react';

interface CardProps {
  className?: string;
  elevated?: boolean;
  children: ReactNode;
}

export function Card({ className = '', elevated = false, children }: CardProps) {
  const surface = elevated
    ? 'bg-[#14161e] border-white/12'
    : 'bg-[#0d0e13] border-white/[0.08]';

  return (
    <div
      className={`rounded-2xl border p-6 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset] ${surface} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
