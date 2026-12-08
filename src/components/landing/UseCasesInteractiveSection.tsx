'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { LANDING_CONTENT } from '@/content/landing';

export function UseCasesInteractiveSection() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const items = LANDING_CONTENT.useCases.items;
  const active = items[selectedIndex];

  return (
    <div className="grid overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0F1116] lg:grid-cols-12">
      {/* Left Role Rail */}
      <div
        role="tablist"
        aria-label="Perfiles de uso"
        className="divide-y divide-white/[0.06] border-b border-white/[0.08] lg:col-span-5 lg:border-b-0 lg:border-r"
      >
        {items.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <button
              key={item.role}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedIndex(idx)}
              className={`group flex w-full cursor-pointer items-start gap-4 px-6 py-5 text-left transition-colors ${
                isSelected
                  ? 'bg-[#DEC08A]/[0.08] text-[#F5F2EB]'
                  : 'text-[#B4B4BC] hover:bg-white/[0.03] hover:text-[#F5F2EB]'
              }`}
            >
              <span
                className={`mt-1 font-mono text-[12px] ${
                  isSelected ? 'text-[#DEC08A]' : 'text-[#8B8B95]'
                }`}
              >
                0{idx + 1}
              </span>
              <div className="flex-1">
                <div className="font-display text-[20px] font-semibold tracking-[-0.02em]">
                  {item.role}
                </div>
                <p className="mt-1 text-[13px] leading-[1.55] text-[#A1A1AA]">{item.summary}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right Stage */}
      <div
        role="tabpanel"
        className="relative flex flex-col justify-between bg-[#0B0D11] p-7 sm:p-10 lg:col-span-7"
        style={{
          background:
            'radial-gradient(80% 70% at 85% 0%, rgba(214, 180, 124, 0.1), transparent 60%), #0B0D11',
        }}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
            <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#DEC08A]">
              {active.role}
            </span>
            <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#8B8B95]">
              Prompt listo
            </span>
          </div>

          <blockquote className="font-display text-[24px] font-semibold leading-[1.3] tracking-[-0.02em] text-[#F5F2EB] sm:text-[28px]">
            &ldquo;{active.prompt}&rdquo;
          </blockquote>

          <p className="max-w-lg text-[15px] leading-[1.65] text-[#B4B4BC]">{active.summary}</p>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-6">
          <span className="text-[13px] text-[#A1A1AA]">
            Se abre prellenado en el compositor del chat.
          </span>
          <Link
            href={`/chat?prompt=${encodeURIComponent(active.prompt)}`}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-[14px] bg-[#D6B47C] px-5 py-2.5 text-[14px] font-semibold text-[#050507] transition-colors hover:bg-[#DEC08A]"
          >
            <span>Probar en el chat</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
