'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronDown,
  ShieldCheck,
  Flame,
  Lock,
  Search,
  Eye,
  Brain,
  Code2,
  Route,
  Crown,
} from 'lucide-react';
import { inferMakerFromId, type AIModel } from '@/shared/models';
import { MAKER_LABELS, ModelLogo } from './ModelLogo';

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

type FilterKey =
  | 'all'
  | 'free'
  | 'uncensored'
  | 'private'
  | 'venice'
  | 'openrouter'
  | 'reasoning'
  | 'vision'
  | 'code'
  | 'edit'
  | 't2v'
  | 'i2v'
  | 'r2v'
  | 'tts'
  | 'music';

interface ModelGroup {
  id: string;
  label: string;
  items: AIModel[];
}

function groupModels(models: AIModel[], modality: AIModel['modality'] | undefined): ModelGroup[] {
  const free: AIModel[] = [];
  const uncensored: AIModel[] = [];
  const priv: AIModel[] = [];
  const frontier: AIModel[] = [];
  const other: AIModel[] = [];

  for (const m of models) {
    if (m.isFree || m.provider === 'demo') {
      free.push(m);
    } else if (m.provider === 'custom') {
      other.push(m);
    } else if (m.censorship === 'uncensored') {
      uncensored.push(m);
    } else if (m.privacy === 'private' || m.privacy === 'e2ee') {
      priv.push(m);
    } else {
      frontier.push(m);
    }
  }

  const groups: ModelGroup[] = [];
  if (free.length > 0) {
    groups.push({ id: 'free', label: 'Gratis ($0) y Local', items: free });
  }
  if (uncensored.length > 0) {
    groups.push({
      id: 'uncensored',
      label: modality === 'text' ? 'Sin Censura · Venice y OpenRouter' : 'Sin Censura · Venice Studio',
      items: uncensored,
    });
  }
  if (priv.length > 0) {
    groups.push({ id: 'private', label: 'Privados y E2EE (TEE)', items: priv });
  }
  if (frontier.length > 0) {
    groups.push({
      id: 'frontier',
      label:
        modality === 'text'
          ? 'Frontera · Claude, GPT, Gemini, MiniMax (Venice + OpenRouter)'
          : 'Venice Studio · Anonimizado y Pro',
      items: frontier,
    });
  }
  if (other.length > 0) {
    groups.push({ id: 'other', label: 'Personalizado', items: other });
  }
  return groups;
}

export function ModelSelector({ models, selectedId, onSelect, compact }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [query, setQuery] = useState('');
  const [pos, setPos] = useState<MenuPosition | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selected = models.find((m) => m.id === selectedId) ?? models[0];
  const modality = selected?.modality;

  const computePosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuWidth = Math.min(480, window.innerWidth - 24);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - menuWidth - 12));
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    if (spaceBelow < 440 && spaceAbove > spaceBelow) {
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

  const filterPills = useMemo(() => {
    const base: Array<{ key: FilterKey; label: string }> = [
      { key: 'all', label: 'Todos' },
      { key: 'free', label: 'Gratis ($0)' },
      { key: 'uncensored', label: 'Sin Censura' },
      { key: 'private', label: 'Privados / E2EE' },
      { key: 'venice', label: 'Venice' },
    ];

    if (modality === 'text') {
      base.push(
        { key: 'openrouter', label: 'OpenRouter' },
        { key: 'reasoning', label: 'Razonamiento' },
        { key: 'vision', label: 'Visión' },
        { key: 'code', label: 'Código' }
      );
    } else if (modality === 'image') {
      base.push({ key: 'edit', label: 'Edición / Upscale' });
    } else if (modality === 'video') {
      base.push(
        { key: 't2v', label: 'Text-to-Video' },
        { key: 'i2v', label: 'Image-to-Video' },
        { key: 'r2v', label: 'Ref-to-Video' }
      );
    } else if (modality === 'audio') {
      base.push(
        { key: 'tts', label: 'Voz (TTS)' },
        { key: 'music', label: 'Música / SFX' }
      );
    }
    return base;
  }, [modality]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return models.filter((m) => {
      if (filter === 'free' && !m.isFree) return false;
      if (filter === 'uncensored' && m.censorship !== 'uncensored') return false;
      if (
        filter === 'private' &&
        m.privacy !== 'private' &&
        m.privacy !== 'e2ee' &&
        m.privacy !== 'local'
      ) {
        return false;
      }
      if (filter === 'venice' && m.provider !== 'venice') return false;
      if (filter === 'openrouter' && m.provider !== 'openrouter' && !m.openrouterModelId) {
        return false;
      }
      if (filter === 'reasoning' && !m.supportsReasoning) return false;
      if (filter === 'vision' && !m.supportsVision) return false;
      if (filter === 'code' && !m.supportsCode) return false;
      if (filter === 'edit' && m.subType !== 'edit' && m.subType !== 'upscale') return false;
      if (filter === 't2v' && m.subType !== 'text-to-video') return false;
      if (filter === 'i2v' && m.subType !== 'image-to-video') return false;
      if (filter === 'r2v' && m.subType !== 'reference-to-video' && m.subType !== 'video-to-video') {
        return false;
      }
      if (filter === 'tts' && m.subType !== 'tts' && m.subType !== 'transcription') return false;
      if (filter === 'music' && m.subType !== 'music' && m.subType !== 'sfx') return false;

      if (q) {
        const maker = m.maker ?? inferMakerFromId(m.apiModelId);
        const makerLabel = MAKER_LABELS[maker] ?? '';
        const hay = `${m.name} ${makerLabel} ${m.apiModelId} ${m.openrouterModelId ?? ''} ${m.description} ${m.subType ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [models, filter, query]);

  const grouped = useMemo(() => {
    if (filter !== 'all' || query.trim()) {
      return null;
    }
    return groupModels(filtered, modality);
  }, [filtered, filter, query, modality]);

  if (!selected) return null;

  const selectedMaker = selected.maker ?? inferMakerFromId(selected.apiModelId);

  const renderModelRow = (m: AIModel) => {
    const active = m.id === selected.id;
    const maker = m.maker ?? inferMakerFromId(m.apiModelId);
    const makerLabel = MAKER_LABELS[maker] ?? '';
    const hasOpenRouter = m.provider === 'openrouter' || Boolean(m.openrouterModelId);

    return (
      <button
        key={m.id}
        type="button"
        onClick={() => {
          onSelect(m.id);
          setOpen(false);
        }}
        className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
          active
            ? 'border-[#d6b47c]/45 bg-[#d6b47c]/10'
            : 'border-transparent hover:border-white/[0.08] hover:bg-white/[0.04]'
        }`}
      >
        {/* Left-side Model / Company Brand Logo */}
        <div className="pt-0.5">
          <ModelLogo maker={maker} size="md" />
        </div>

        {/* Right-side Details */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="font-display truncate text-[13px] font-semibold text-zinc-100">
                {m.name}
              </span>
              {m.tier && (m.tier === 'pro' || m.tier === 'pro_plus' || m.tier === 'max') && (
                <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-amber-300">
                  <Crown className="h-2.5 w-2.5" />
                  {m.tier === 'max' ? 'Max' : m.tier === 'pro_plus' ? 'Pro+' : 'Pro'}
                </span>
              )}
            </div>
            {m.pricing && (
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                  m.isFree
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-white/[0.06] text-zinc-400'
                }`}
              >
                {m.pricing}
              </span>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-medium text-zinc-400">{makerLabel}</span>
            <span className="text-zinc-600">·</span>

            {m.censorship === 'uncensored' ? (
              <span className="inline-flex items-center gap-0.5 rounded bg-[#d6b47c]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#e8cba0]">
                <Flame className="h-2.5 w-2.5" /> Uncensored
              </span>
            ) : (
              <span className="rounded bg-sky-500/12 px-1.5 py-0.5 text-[10px] font-medium text-sky-300">
                Alineado
              </span>
            )}

            {m.privacy === 'private' || m.privacy === 'local' || m.privacy === 'e2ee' ? (
              <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                <Lock className="h-2.5 w-2.5" />
                {m.privacy === 'local' ? 'Local' : m.privacy === 'e2ee' ? 'E2EE' : 'Private'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 rounded bg-white/[0.07] px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                <ShieldCheck className="h-2.5 w-2.5" /> Anon
              </span>
            )}

            {m.provider === 'venice' && (
              <span className="rounded bg-[#d6b47c]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#d6b47c]">
                Venice
              </span>
            )}

            {hasOpenRouter && (
              <span
                title={
                  m.openrouterModelId
                    ? `Compatible con OpenRouter API (${m.openrouterModelId})`
                    : 'OpenRouter API'
                }
                className="inline-flex items-center gap-0.5 rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-medium text-indigo-300"
              >
                <Route className="h-2.5 w-2.5" /> OpenRouter
              </span>
            )}

            {m.supportsReasoning && (
              <span
                title="Razonamiento"
                className="inline-flex items-center rounded bg-white/[0.06] p-0.5 text-zinc-300"
              >
                <Brain className="h-2.5 w-2.5" />
              </span>
            )}
            {m.supportsVision && (
              <span
                title="Visión"
                className="inline-flex items-center rounded bg-white/[0.06] p-0.5 text-zinc-300"
              >
                <Eye className="h-2.5 w-2.5" />
              </span>
            )}
            {m.supportsCode && (
              <span
                title="Código"
                className="inline-flex items-center rounded bg-white/[0.06] p-0.5 text-zinc-300"
              >
                <Code2 className="h-2.5 w-2.5" />
              </span>
            )}
          </div>

          <p className="mt-1 line-clamp-1 text-[11px] text-zinc-500">{m.description}</p>
        </div>
      </button>
    );
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex cursor-pointer items-center gap-2.5 rounded-[12px] border border-white/[0.1] bg-[#12141A] text-[#E4E4E7] transition-colors hover:border-white/25 hover:text-[#F5F2EB] ${
          compact ? 'px-3.5 py-[9px] text-[14px]' : 'px-3.5 py-2 text-[14px]'
        }`}
      >
        {selected.isFree || selected.provider === 'demo' ? (
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#34D399]" aria-hidden="true" />
        ) : (
          <ModelLogo maker={selectedMaker} size="xs" />
        )}
        <span className="max-w-[210px] truncate font-medium">{selected.name}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#8B8B95] transition-transform ${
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
            className="z-[9999] rounded-[20px] border border-white/[0.12] bg-[#0F1116]/98 p-2.5 shadow-[0_24px_70px_rgba(0,0,0,0.88)] backdrop-blur-2xl"
          >
            {/* Search Input */}
            <div className="mb-2 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-black/40 px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Buscar entre ${models.length} modelos (Claude, GPT, DeepSeek, Qwen, Venice...)`}
                className="w-full bg-transparent text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
              />
              <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                {filtered.length}/{models.length}
              </span>
            </div>

            {/* Category Filter Pills */}
            <div className="mb-2 flex flex-wrap items-center gap-1 border-b border-white/[0.07] pb-2">
              {filterPills.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                    filter === key
                      ? 'bg-[#d6b47c]/20 text-[#e8cba0] ring-1 ring-[#d6b47c]/30'
                      : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Scrollable List */}
            <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <p className="py-6 text-center text-xs text-zinc-500">
                  No se encontraron modelos con ese filtro.
                </p>
              ) : grouped ? (
                grouped.map((group) => (
                  <div key={group.id} className="space-y-1">
                    <div className="sticky top-0 z-10 flex items-center justify-between bg-[#0e1015]/95 px-2 py-1 backdrop-blur-md">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#d6b47c]/85">
                        {group.label}
                      </span>
                      <span className="font-mono text-[10px] text-zinc-500">
                        {group.items.length}
                      </span>
                    </div>
                    {group.items.map(renderModelRow)}
                  </div>
                ))
              ) : (
                <div className="space-y-1">{filtered.map(renderModelRow)}</div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
