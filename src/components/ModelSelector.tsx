'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ShieldCheck, Flame, Sparkles, Lock, Search } from 'lucide-react';
import type { AIModel } from '@/shared/models';

interface ModelSelectorProps {
  models: AIModel[];
  selectedId: string;
  onSelect: (id: string) => void;
  compact?: boolean;
}

interface MenuPosition {
  left: number;
  top?: number;
  bottom?: number;
  width: number;
}

export function ModelSelector({ models, selectedId, onSelect, compact }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'uncensored' | 'private' | 'free'>('all');
  const [query, setQuery] = useState('');
  const [pos, setPos] = useState<MenuPosition | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selected = models.find((m) => m.id === selectedId) ?? models[0];

  const computePosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuWidth = Math.min(410, window.innerWidth - 24);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - menuWidth - 12));
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    if (spaceBelow < 400 && spaceAbove > spaceBelow) {
      setPos({
        left,
        bottom: window.innerHeight - rect.top + 8,
        width: menuWidth,
      });
    } else {
      setPos({
        left,
        top: rect.bottom + 8,
        width: menuWidth,
      });
    }
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    computePosition();

    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    }

    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }

    window.addEventListener('resize', computePosition);
    window.addEventListener('scroll', computePosition, true);
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);

    return () => {
      window.removeEventListener('resize', computePosition);
      window.removeEventListener('scroll', computePosition, true);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, computePosition]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return models.filter((m) => {
      if (filter === 'uncensored' && m.censorship !== 'uncensored') return false;
      if (filter === 'private' && m.privacy !== 'private' && m.privacy !== 'e2ee' && m.privacy !== 'local')
        return false;
      if (filter === 'free' && !m.isFree) return false;
      if (q) {
        const hay = `${m.name} ${m.apiModelId} ${m.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [models, filter, query]);

  if (!selected) return null;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 rounded-full border transition ${
          compact
            ? 'border-white/[0.08] bg-white/[0.05] px-2.5 py-1 text-xs text-zinc-200 hover:bg-white/[0.09]'
            : 'border-white/[0.08] bg-[#14161a]/90 px-3 py-1.5 text-xs text-zinc-100 hover:border-white/15 hover:bg-[#1a1d23]'
        }`}
      >
        {selected.censorship === 'uncensored' ? (
          <Flame className="h-3.5 w-3.5 shrink-0 text-[#d6b47c]" />
        ) : (
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-400" />
        )}
        <span className="max-w-[180px] truncate font-medium">{selected.name}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open &&
        pos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              left: pos.left,
              top: pos.top,
              bottom: pos.bottom,
              width: pos.width,
            }}
            className="z-[9999] rounded-2xl border border-white/[0.12] bg-[#0e1015]/98 p-2.5 shadow-[0_24px_70px_rgba(0,0,0,0.88)] backdrop-blur-2xl"
          >
            {/* Search Input */}
            <div className="mb-2 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-black/40 px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Buscar entre ${models.length} modelos (Venice, Qwen, DeepSeek, Lustify...)`}
                className="w-full bg-transparent text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
              />
            </div>

            {/* Filter Pills */}
            <div className="mb-2 flex items-center justify-between gap-1 border-b border-white/[0.07] pb-2">
              <div className="flex items-center gap-1">
                {(
                  [
                    ['all', 'Todos'],
                    ['uncensored', 'Sin Censura'],
                    ['private', 'Private'],
                    ['free', 'Gratis ($0)'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                      filter === key
                        ? 'bg-[#d6b47c]/20 text-[#e8cba0]'
                        : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="text-[10px] font-mono text-zinc-500">{filtered.length}</span>
            </div>

            {/* Scrollable List */}
            <div className="max-h-[300px] space-y-1 overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <p className="py-6 text-center text-xs text-zinc-500">
                  No se encontraron modelos con ese filtro.
                </p>
              ) : (
                filtered.map((m) => {
                  const active = m.id === selected.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onSelect(m.id);
                        setOpen(false);
                      }}
                      className={`w-full rounded-xl border p-2.5 text-left transition ${
                        active
                          ? 'border-[#d6b47c]/40 bg-[#d6b47c]/10'
                          : 'border-transparent hover:border-white/[0.08] hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display truncate text-[13px] font-semibold text-zinc-100">
                          {m.name}
                        </span>
                        <div className="flex shrink-0 items-center gap-1">
                          {m.isFree && (
                            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                              $0
                            </span>
                          )}
                          {m.censorship === 'uncensored' ? (
                            <span className="inline-flex items-center gap-0.5 rounded bg-[#d6b47c]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#e8cba0]">
                              <Flame className="h-2.5 w-2.5" /> Uncensored
                            </span>
                          ) : (
                            <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-medium text-sky-300">
                              Alineado
                            </span>
                          )}
                          {m.privacy === 'private' || m.privacy === 'local' || m.privacy === 'e2ee' ? (
                            <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                              <Lock className="h-2.5 w-2.5" />{' '}
                              {m.privacy === 'local'
                                ? 'Local'
                                : m.privacy === 'e2ee'
                                ? 'E2EE'
                                : 'Private'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                              <ShieldCheck className="h-2.5 w-2.5" /> Anon
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-zinc-400">
                        {m.description}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
