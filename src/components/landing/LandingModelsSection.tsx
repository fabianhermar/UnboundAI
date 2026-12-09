'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ALL_MODELS, type AIModel } from '@/shared/models';

type ModelFilter = 'text' | 'image' | 'video' | 'audio' | 'free';

const FILTERS: Array<{ key: ModelFilter; label: string }> = [
  { key: 'text', label: 'Texto' },
  { key: 'image', label: 'Imagen' },
  { key: 'video', label: 'Video' },
  { key: 'audio', label: 'Audio y voz' },
  { key: 'free', label: 'Solo gratis' },
];

function getModelHref(m: AIModel): string {
  if (m.modality === 'image') return '/chat?tab=images';
  if (m.modality === 'video') return '/chat?tab=video';
  if (m.modality === 'audio') return '/chat?tab=audio';
  return `/chat?model=${encodeURIComponent(m.id)}`;
}

function getModelMeta(m: AIModel): string {
  const censorship = m.censorship === 'uncensored' ? 'Sin censura' : 'Alineado';
  const privacy =
    m.privacy === 'local'
      ? 'Local'
      : m.privacy === 'e2ee'
        ? 'E2EE'
        : m.privacy === 'private'
          ? 'Privado'
          : 'Anonimizado';
  return `${censorship} · ${privacy}`;
}

function pickFeatured(models: AIModel[], limit = 6): AIModel[] {
  // Prioritize a balanced mix: up to 3 free/demo models first, then uncensored/flagship paid models
  const freeModels = models.filter((m) => m.isFree || m.provider === 'demo');
  const paidModels = models.filter((m) => !m.isFree && m.provider !== 'demo');
  const picked: AIModel[] = [];

  for (const m of freeModels) {
    if (picked.length < Math.min(3, limit)) picked.push(m);
  }
  for (const m of paidModels) {
    if (picked.length < limit) picked.push(m);
  }
  for (const m of freeModels) {
    if (picked.length < limit && !picked.includes(m)) picked.push(m);
  }
  return picked.slice(0, limit);
}

export function LandingModelsSection() {
  const [activeFilter, setActiveFilter] = useState<ModelFilter>('text');

  // Exclude the synthetic "demo-unbound" router from public count if needed, or keep all real catalog entries
  const catalog = useMemo(
    () => ALL_MODELS.filter((m) => m.provider !== 'custom'),
    []
  );

  const counts = useMemo(
    () => ({
      text: catalog.filter((m) => m.modality === 'text').length,
      image: catalog.filter((m) => m.modality === 'image').length,
      video: catalog.filter((m) => m.modality === 'video').length,
      audio: catalog.filter((m) => m.modality === 'audio').length,
      free: catalog.filter((m) => m.isFree || m.provider === 'demo').length,
    }),
    [catalog]
  );

  const filteredAll = useMemo(() => {
    if (activeFilter === 'free') {
      return catalog.filter((m) => m.isFree || m.provider === 'demo');
    }
    return catalog.filter((m) => m.modality === activeFilter);
  }, [catalog, activeFilter]);

  const shown = useMemo(() => pickFeatured(filteredAll, 6), [filteredAll]);

  return (
    <div className="flex flex-col gap-10">
      {/* Category Filter Chips with real counts */}
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex flex-wrap gap-2.5">
          {FILTERS.map((chip) => {
            const active = chip.key === activeFilter;
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => setActiveFilter(chip.key)}
                className={`inline-flex cursor-pointer items-center gap-2.5 rounded-xl border px-5 py-3 text-[15px] font-medium transition-colors ${
                  active
                    ? 'border-[#DEC08A] bg-[#DEC08A] text-[#050507]'
                    : 'border-white/[0.15] bg-[#11141C] text-[#E4E4E7] hover:border-[#DEC08A]/50 hover:text-[#FAF0DA]'
                }`}
              >
                <span>{chip.label}</span>
                <span className="font-mono text-[13px] opacity-80">{counts[chip.key]}</span>
              </button>
            );
          })}
        </div>

        <Link
          href="/modelos"
          className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#DEC08A] transition-colors hover:text-[#FAF0DA]"
        >
          <span>Ver los {catalog.length} modelos</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* 6 Featured Model Cards for the active section */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((m) => {
          const isFree = Boolean(m.isFree || m.provider === 'demo');
          return (
            <article
              key={m.id}
              className="cyber-panel group relative flex min-w-0 flex-col gap-4 rounded-2xl p-6 sm:p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DEC08A]/50"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#F5F2EB]">
                    {m.name}
                  </h3>
                  <div className="mt-1.5 break-all font-mono text-[12px] text-[#9A9AA6]">
                    {m.apiModelId}
                  </div>
                </div>
                <span
                  className={`shrink-0 whitespace-nowrap rounded-lg border px-3 py-1 font-mono text-[12px] font-semibold ${
                    isFree
                      ? 'border-[#34D399]/40 bg-[#34D399]/15 text-[#6EE7B7]'
                      : 'border-[#DEC08A]/40 bg-[#DEC08A]/15 text-[#FAF0DA]'
                  }`}
                >
                  {isFree ? 'Gratis · $0' : 'Con tu clave'}
                </span>
              </div>

              <p className="line-clamp-2 text-[15px] leading-[1.65] text-[#C4C4CC]">
                {m.description}
              </p>

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.1] pt-4">
                <span className="text-[13px] font-medium text-[#A1A1AA]">{getModelMeta(m)}</span>
                <Link
                  href={getModelHref(m)}
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#DEC08A] transition-colors hover:text-[#FAF0DA]"
                >
                  <span>Probar</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {filteredAll.length > shown.length && (
        <div className="cyber-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl px-6 py-5">
          <span className="text-[15px] text-[#C4C4CC]">
            Mostrando {shown.length} destacados de{' '}
            <strong className="font-mono text-[#FAF0DA]">{filteredAll.length}</strong> modelos
            disponibles en esta categoría.
          </span>
          <Link
            href="/modelos"
            className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#DEC08A] transition-colors hover:text-[#FAF0DA]"
          >
            <span>Explorar catálogo completo</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
