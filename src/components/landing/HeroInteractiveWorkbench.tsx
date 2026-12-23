'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { withBasePath } from '@/lib/base-path';
import {
  ArrowUpRight,
  ChevronDown,
  Code2,
  Command,
  Globe,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';

type WorkbenchTab = 'agent' | 'studio' | 'code';

export function HeroInteractiveWorkbench() {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('agent');
  const [reasoningOpen, setReasoningOpen] = useState(true);
  const [upscaleActive, setUpscaleActive] = useState(true);
  const [codeView, setCodeView] = useState<'preview' | 'code'>('preview');

  return (
    <div className="editorial-plate overflow-hidden rounded-2xl backdrop-blur-xl">
      {/* Top interactive magazine-plate header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-gradient-to-r from-[#17130d]/90 via-[#0e0f14]/90 to-[#090a0e]/90 px-4 py-3">
        <div role="tablist" aria-label="Vistas del espacio de trabajo" className="flex flex-wrap items-center gap-1">
          {(
            [
              { id: 'agent', label: 'Chat agéntico', icon: MessageSquare },
              { id: 'studio', label: 'Studio de imágenes', icon: ImageIcon },
              { id: 'code', label: 'Código y flujo', icon: Code2 },
            ] as const
          ).map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  selected
                    ? 'border border-[#d4b47c]/40 bg-[#d4b47c]/15 text-[#f5e6c8]'
                    : 'border border-transparent text-[#a8aebc] hover:bg-white/[0.04] hover:text-[#f5f6f8]'
                }`}
              >
                <tab.icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-1.5 rounded-full border border-white/[0.08] bg-black/40 px-2.5 py-1 font-mono text-[11px] text-[#a8aebc] sm:flex">
          <Command className="h-3 w-3 text-[#d4b47c]" aria-hidden="true" />
          <span>Ctrl+K</span>
        </div>
      </div>

      {/* Interactive body */}
      <div className="min-h-[380px] p-5 sm:p-6">
        {activeTab === 'agent' && (
          <div className="animate-tab-enter space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3 text-xs text-[#a8aebc]">
              <span className="inline-flex items-center gap-1.5 text-[#f5e6c8]">
                <Lock className="h-3 w-3 text-[#d4b47c]" aria-hidden="true" />
                Historial local · IndexedDB
              </span>
              <span className="font-mono text-[11px] text-[#7d8496]">OpenRouter · Tu API key</span>
            </div>

            <div className="ml-auto max-w-[88%] rounded-2xl rounded-br-sm border border-white/10 bg-[#171921]/95 px-4 py-3 text-sm text-[#f5f6f8]">
              Compara guardar el historial en el navegador frente a una base de datos en servidor
              para un equipo de ingeniería.
            </div>

            <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#0c0d12]/90 p-4">
              <button
                type="button"
                onClick={() => setReasoningOpen((prev) => !prev)}
                aria-expanded={reasoningOpen}
                className="flex w-full items-center justify-between gap-2 text-left text-xs font-medium text-[#d4b47c]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Razonamiento visible y búsqueda web
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${reasoningOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {reasoningOpen && (
                <div className="border-l border-[#d4b47c]/35 pl-3 text-xs leading-relaxed text-[#a8aebc]">
                  1. Evalúa retención de datos y borrado inmediato en IndexedDB. 2. Contrasta
                  respaldo JSON manual frente a sincronización centralizada. 3. Resume compromisos
                  operativos con precisión.
                </div>
              )}

              <p className="text-sm leading-relaxed text-[#d1d5de]">
                El almacenamiento en <strong className="text-[#f5f6f8]">IndexedDB</strong> reduce la
                exposición al no acumular prompts en servidores propios y permite borrar todo en un
                clic. Para mover contexto entre equipos, basta exportar el archivo JSON.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[#a8aebc]">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5">
                  <Globe className="h-3 w-3 text-[#d4b47c]" aria-hidden="true" />
                  Búsqueda web privada
                </span>
                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-0.5 text-emerald-200">
                  Proxy sin estado
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'studio' && (
          <div className="animate-tab-enter grid gap-4 sm:grid-cols-12">
            <div className="space-y-3 sm:col-span-5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#f5e6c8]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#d4b47c]" aria-hidden="true" />
                <span>Controles de Studio</span>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0c0d12] p-3 text-xs">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7d8496]">
                  Prompt editorial
                </div>
                <p className="mt-1.5 leading-relaxed text-[#d1d5de]">
                  Pabellón minimalista de hormigón y madera de nogal sobre agua en calma al
                  atardecer, lente 35mm.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl border border-white/[0.08] bg-[#0c0d12] p-2.5">
                  <div className="text-[11px] text-[#7d8496]">Semilla</div>
                  <div className="mt-0.5 font-mono text-[#f5f6f8]">841209</div>
                </div>
                <button
                  type="button"
                  onClick={() => setUpscaleActive((prev) => !prev)}
                  className={`rounded-xl border p-2.5 text-left transition-colors ${
                    upscaleActive
                      ? 'border-[#d4b47c]/45 bg-[#d4b47c]/14 text-[#f5e6c8]'
                      : 'border-white/[0.08] bg-[#0c0d12] text-[#a8aebc]'
                  }`}
                >
                  <div className="text-[11px] opacity-80">Ampliación</div>
                  <div className="mt-0.5 font-medium">
                    {upscaleActive ? '2x local activo' : '1x estándar'}
                  </div>
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#d4b47c]/25 bg-[#070709] sm:col-span-7">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image
                  src={withBasePath('/editorial/studio-architecture.jpg')}
                  alt="Ejemplo de fotografía arquitectónica generada en estilo editorial oscuro"
                  fill
                  sizes="(max-width: 768px) 100vw, 420px"
                  className={`object-cover transition-transform duration-500 ${
                    upscaleActive ? 'scale-105' : 'scale-100'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-[#f5e6c8]">
                  <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 backdrop-blur-md">
                    {upscaleActive ? '2048 × 1280 · 2x' : '1024 × 640 · 1x'}
                  </span>
                  <Link
                    href="/chat?tab=images"
                    className="font-medium text-[#e3c898] hover:underline"
                  >
                    Abrir Studio
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'code' && (
          <div className="animate-tab-enter space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <span className="text-xs font-medium text-[#f5f6f8]">
                Revisión de seguridad en proxy
              </span>
              <div className="inline-flex rounded-full border border-white/10 bg-[#070709] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setCodeView('preview')}
                  className={`rounded-full px-3 py-1 transition-colors ${
                    codeView === 'preview' ? 'bg-[#d4b47c]/18 text-[#f5e6c8]' : 'text-[#a8aebc]'
                  }`}
                >
                  Resumen
                </button>
                <button
                  type="button"
                  onClick={() => setCodeView('code')}
                  className={`rounded-full px-3 py-1 transition-colors ${
                    codeView === 'code' ? 'bg-[#d4b47c]/18 text-[#f5e6c8]' : 'text-[#a8aebc]'
                  }`}
                >
                  TypeScript
                </button>
              </div>
            </div>

            {codeView === 'preview' ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/[0.08] bg-[#0c0d12] p-4">
                  <div className="font-editorial text-xl text-[#f5e6c8]">Validación anti-SSRF</div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#a8aebc]">
                    Bloquea rangos privados IPv4/IPv6 y direcciones de metadatos cloud antes de
                    reenviar cualquier solicitud.
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#0c0d12] p-4">
                  <div className="font-editorial text-xl text-[#f5e6c8]">Saneamiento de errores</div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#a8aebc]">
                    Elimina tokens y encabezados sensibles en respuestas de error del proveedor
                    antes de mostrarlas al cliente.
                  </p>
                </div>
              </div>
            ) : (
              <pre className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#070709] p-4 font-mono text-xs leading-relaxed text-[#d1d5de]">
{`export function sanitizeUpstreamError(raw: string): string {
  return raw
    .replace(/Bearer\\s+[A-Za-z0-9._\\-+/=]+/gi, 'Bearer [REDACTED]')
    .replace(/\\b(sk-[A-Za-z0-9_\\-]{8,})\\b/gi, '[REDACTED_KEY]')
    .trim()
    .slice(0, 240);
}`}
              </pre>
            )}
          </div>
        )}
      </div>

      {/* Bottom editorial folio bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#070709]/85 px-4 py-2.5 text-xs text-[#7d8496]">
        <span>Explora las pestañas de la interfaz interactiva</span>
        <Link
          href="/chat"
          className="inline-flex items-center gap-1 font-medium text-[#d4b47c] transition-colors hover:text-[#e3c898]"
        >
          <span>Abrir espacio real</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
