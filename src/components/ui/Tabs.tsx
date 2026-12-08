'use client';

import { useId, type KeyboardEvent, type ReactNode } from 'react';

export interface TabOption<T extends string> {
  id: T;
  label: string;
  icon?: ReactNode;
}

interface TabsProps<T extends string> {
  ariaLabel: string;
  options: ReadonlyArray<TabOption<T>>;
  activeId: T;
  onChange: (id: T) => void;
  children: (activeId: T) => ReactNode;
}

export function Tabs<T extends string>({
  ariaLabel,
  options,
  activeId,
  onChange,
  children,
}: TabsProps<T>) {
  const baseId = useId();

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = options[(index + 1) % options.length];
      onChange(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = options[(index - 1 + options.length) % options.length];
      onChange(prev.id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      onChange(options[0].id);
    } else if (e.key === 'End') {
      e.preventDefault();
      onChange(options[options.length - 1].id);
    }
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-wrap gap-2 border-b border-white/[0.08] pb-3"
      >
        {options.map((tab, idx) => {
          const selected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors duration-150 ${
                selected
                  ? 'border-[#d4b47c]/40 bg-[#d4b47c]/12 text-[#f5e6c8]'
                  : 'border-white/[0.08] bg-[#0d0e13] text-[#a8aebc] hover:border-white/16 hover:text-[#f5f6f8]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div
        id={`${baseId}-panel-${activeId}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${activeId}`}
        className="mt-6"
      >
        {children(activeId)}
      </div>
    </div>
  );
}
