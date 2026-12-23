'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import { PUBLIC_MODELS, type PublicModelItem } from '@/content/models-catalog';
import { Badge } from '@/components/ui/Badge';
import type { ModelModality, ProviderId } from '@/shared/models';

const MODALITIES: Array<{ value: 'all' | ModelModality; label: string }> = [
  { value: 'all', label: 'Todas las modalidades' },
  { value: 'text', label: 'Texto y chat' },
  { value: 'image', label: 'Imagen' },
  { value: 'video', label: 'Video' },
  { value: 'audio', label: 'Audio' },
  { value: 'rag', label: 'RAG y Embeddings' },
];

const PROVIDERS: Array<{ value: 'all' | ProviderId; label: string }> = [
  { value: 'all', label: 'Todos los proveedores' },
  { value: 'demo', label: 'Integrado en UnboundAI' },
  { value: 'openrouter', label: 'OpenRouter' },
  { value: 'venice', label: 'Venice' },
  { value: 'pollinations', label: 'Pollinations' },
  { value: 'custom', label: 'Servidor propio' },
];

const ACCESS_FILTERS: Array<{ value: 'all' | 'free' | 'paid'; label: string }> = [
  { value: 'all', label: 'Gratis y de pago' },
  { value: 'free', label: 'Solo gratis' },
  { value: 'paid', label: 'Requiere API key' },
];

function getLaunchHref(model: PublicModelItem): string {
  if (model.modality === 'rag') {
    return '/docs';
  }
  const tabMap: Record<Exclude<ModelModality, 'rag'>, string> = {
    text: 'chat',
    image: 'images',
    video: 'video',
    audio: 'audio',
  };
  return `/chat?tab=${tabMap[model.modality]}&model=${encodeURIComponent(model.id)}`;
}

export function ModelsCatalogClient() {
  const [query, setQuery] = useState('');
  const [modality, setModality] = useState<'all' | ModelModality>('all');
  const [provider, setProvider] = useState<'all' | ProviderId>('all');
  const [access, setAccess] = useState<'all' | 'free' | 'paid'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PUBLIC_MODELS.filter((m) => {
      if (modality !== 'all' && m.modality !== modality) return false;
      if (provider !== 'all' && m.provider !== provider) return false;
      if (access === 'free' && !m.isFree) return false;
      if (access === 'paid' && m.isFree) return false;
      if (q) {
        const haystack = `${m.name} ${m.providerLabel} ${m.modalityLabel} ${m.description} ${m.capabilities.join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [query, modality, provider, access]);

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <div className="grid gap-3 rounded-2xl border border-white/[0.08] bg-[#0d0e13] p-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-5">
          <label htmlFor="buscar-modelos" className="sr-only">
            Buscar modelo por nombre o capacidad
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7d8496]"
            aria-hidden="true"
          />
          <input
            id="buscar-modelos"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, proveedor o capacidad..."
            className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#070709] pl-10 pr-3.5 text-sm text-[#f5f6f8] placeholder:text-[#7d8496] hover:border-white/20"
          />
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filtro-modalidad" className="sr-only">
            Filtrar por modalidad
          </label>
          <select
            id="filtro-modalidad"
            value={modality}
            onChange={(e) => setModality(e.target.value as 'all' | ModelModality)}
            className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#070709] px-3 text-sm text-[#f5f6f8]"
          >
            {MODALITIES.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[#0d0e13]">
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="filtro-proveedor" className="sr-only">
            Filtrar por proveedor
          </label>
          <select
            id="filtro-proveedor"
            value={provider}
            onChange={(e) => setProvider(e.target.value as 'all' | ProviderId)}
            className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#070709] px-3 text-sm text-[#f5f6f8]"
          >
            {PROVIDERS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[#0d0e13]">
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="filtro-acceso" className="sr-only">
            Filtrar por acceso
          </label>
          <select
            id="filtro-acceso"
            value={access}
            onChange={(e) => setAccess(e.target.value as 'all' | 'free' | 'paid')}
            className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#070709] px-3 text-sm text-[#f5f6f8]"
          >
            {ACCESS_FILTERS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[#0d0e13]">
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-[#a8aebc]">
        <span>
          Mostrando <strong className="text-[#f5f6f8]">{filtered.length}</strong> de{' '}
          {PUBLIC_MODELS.length} modelos configurados en el catálogo.
        </span>
        {(query || modality !== 'all' || provider !== 'all' || access !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setModality('all');
              setProvider('all');
              setAccess('all');
            }}
            className="text-[#d4b47c] underline underline-offset-2 hover:text-[#e3c898]"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#0d0e13] p-10 text-center">
          <p className="text-sm font-medium text-[#f5f6f8]">
            No hay modelos que coincidan con los filtros seleccionados.
          </p>
          <p className="mt-1 text-xs text-[#7d8496]">
            Prueba limpiando la búsqueda o cambiando la modalidad.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d0e13]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#101218] text-xs font-semibold uppercase tracking-[0.06em] text-[#a8aebc]">
                  <th scope="col" className="px-4 py-3.5">Modelo</th>
                  <th scope="col" className="px-4 py-3.5">Modalidad</th>
                  <th scope="col" className="px-4 py-3.5">Proveedor</th>
                  <th scope="col" className="px-4 py-3.5">Acceso y tarifa</th>
                  <th scope="col" className="px-4 py-3.5">Contexto</th>
                  <th scope="col" className="px-4 py-3.5">Política del proveedor</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filtered.map((model) => (
                  <tr key={model.id} className="transition-colors hover:bg-white/[0.02]">
                    <td className="px-4 py-4 align-top">
                      <div className="font-medium text-[#f5f6f8]">{model.name}</div>
                      <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#7d8496]">
                        {model.description}
                      </p>
                      {model.capabilities.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {model.capabilities.map((cap) => (
                            <span
                              key={cap}
                              className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] text-[#a8aebc]"
                            >
                              {cap}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 align-top text-xs text-[#d1d5de]">
                      {model.modalityLabel}
                    </td>
                    <td className="px-4 py-4 align-top text-xs text-[#d1d5de]">
                      {model.providerLabel}
                    </td>
                    <td className="px-4 py-4 align-top">
                      <Badge tone={model.isFree ? 'success' : 'neutral'}>
                        {model.accessLabel}
                      </Badge>
                      <div className="mt-1.5 text-xs text-[#a8aebc]">{model.pricingLabel}</div>
                    </td>
                    <td className="px-4 py-4 align-top font-mono text-xs text-[#a8aebc]">
                      {model.contextWindow}
                    </td>
                    <td className="px-4 py-4 align-top text-xs text-[#a8aebc]">
                      {model.policyLabel}
                    </td>
                    <td className="px-4 py-4 text-right align-top">
                      <Link
                        href={getLaunchHref(model)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/12 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-[#f5e6c8] transition-colors hover:border-[#d4b47c]/40 hover:bg-[#d4b47c]/10"
                      >
                        <span>Abrir</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
