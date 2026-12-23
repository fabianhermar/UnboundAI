import Image from 'next/image';
import {
  Check,
  Download,
  Film,
  Mic,
  SlidersHorizontal,
  Volume2,
} from 'lucide-react';
import type { ShowcaseTabId } from '@/content/landing';
import { withBasePath } from '@/lib/base-path';

/**
 * Editorial showcase plates combining real bespoke studio imagery with clean HTML/CSS UI chrome.
 */
export function ShowcaseMockup({ tab }: { tab: ShowcaseTabId }) {
  if (tab === 'chat') {
    return (
      <div className="editorial-plate rounded-2xl p-6">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5 text-xs text-[#a8aebc]">
          <span className="font-editorial text-lg text-[#f5f6f8]">Hilo técnico · Modo Agente</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#d4b47c]">
            Búsqueda web activa
          </span>
        </div>
        <div className="mt-5 space-y-4 text-sm">
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm border border-white/10 bg-[#171921] p-4 text-[#f5f6f8]">
            Revisa las cabeceras de seguridad recomendadas para una aplicación Next.js desplegada en
            producción.
          </div>
          <div className="rounded-2xl border border-[#d4b47c]/20 bg-[#0b0c10] p-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#d4b47c]">
              Plan de verificación · 2 fuentes consultadas
            </div>
            <ul className="mt-3 space-y-2 text-xs text-[#d1d5de]">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                Content-Security-Policy estricta sin orígenes de terceros innecesarios
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                Strict-Transport-Security, Referrer-Policy y X-Content-Type-Options
              </li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'images') {
    return (
      <div className="editorial-plate grid gap-5 rounded-2xl p-5 sm:grid-cols-12">
        <div className="flex flex-col justify-between space-y-4 sm:col-span-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#f5e6c8]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#d4b47c]" aria-hidden="true" />
              <span>Parámetros de Studio</span>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#090a0e] p-3 text-xs">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7d8496]">
                Prompt
              </div>
              <p className="mt-1.5 leading-relaxed text-[#d1d5de]">
                Pabellón de hormigón oscuro y nogal sobre agua en calma al atardecer, luz cálida
                interior, lente 35mm.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-white/[0.08] bg-[#090a0e] p-2.5">
              <div className="text-[11px] text-[#7d8496]">Semilla (Seed)</div>
              <div className="mt-0.5 font-mono text-[#f5f6f8]">482910</div>
            </div>
            <div className="rounded-xl border border-[#d4b47c]/30 bg-[#d4b47c]/10 p-2.5">
              <div className="text-[11px] text-[#f5e6c8]/80">Ampliación</div>
              <div className="mt-0.5 font-medium text-[#f5e6c8]">2x local</div>
            </div>
          </div>
        </div>

        <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-white/10 sm:col-span-7">
          <Image
            src={withBasePath('/editorial/studio-architecture.jpg')}
            alt="Muestra de dirección de arte arquitectónica en Studio de imágenes"
            fill
            sizes="(max-width: 768px) 100vw, 480px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-[#f5e6c8]">
            <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 backdrop-blur-md">
              Variación 1 de 4 · 2048 × 1280
            </span>
            <span className="font-mono uppercase tracking-wider text-[#d4b47c]">PNG listo</span>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'video') {
    return (
      <div className="editorial-plate rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3 text-xs">
          <span className="font-editorial text-lg text-[#f5f6f8]">
            Video Studio · Imagen a video
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#d4b47c]">
            16:9 · 24 fps · 00:05
          </span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-12">
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-white/10 sm:col-span-8">
            <Image
              src={withBasePath('/editorial/studio-product.jpg')}
              alt="Fotograma de muestra de diseño industrial para Video Studio"
              fill
              sizes="(max-width: 768px) 100vw, 520px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070709]/85 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#f5e6c8]">
                <span className="inline-flex items-center gap-1.5">
                  <Film className="h-3 w-3 text-[#d4b47c]" aria-hidden="true" />
                  Cámara orbital lenta · 00:02.4 / 00:05.0
                </span>
                <span>HD</span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
                <div className="h-full w-1/2 rounded-full bg-[#d4b47c]" />
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-between space-y-2 text-xs sm:col-span-4">
            <div className="rounded-xl border border-white/[0.08] bg-[#090a0e] p-3">
              <div className="text-[11px] text-[#7d8496]">Movimiento</div>
              <div className="mt-1 text-[#f5f6f8]">Travelling lateral suave con luz cálida</div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#090a0e] p-3">
              <div className="text-[11px] text-[#7d8496]">Estado</div>
              <div className="mt-1 text-emerald-300">Listo para exportar MP4</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'audio') {
    return (
      <div className="editorial-plate rounded-2xl p-6">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5 text-xs">
          <span className="font-editorial text-lg text-[#f5f6f8]">
            Estudio de Audio · Dictado y lectura
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-emerald-300">
            Voz local disponible
          </span>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.08] bg-[#090a0e] p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#f5e6c8]">
              <Mic className="h-4 w-4 text-[#d4b47c]" aria-hidden="true" />
              <span>Dictado por voz (STT)</span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#a8aebc]">
              Transcribe notas y prompts directamente en el compositor sin escribir a mano.
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#090a0e] p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#f5e6c8]">
              <Volume2 className="h-4 w-4 text-[#d4b47c]" aria-hidden="true" />
              <span>Lectura de respuestas (TTS)</span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#a8aebc]">
              Reproduce respuestas con voz local del navegador o con modelos de audio de tu
              proveedor.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="editorial-plate rounded-2xl p-6">
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5 text-xs">
        <span className="font-editorial text-lg text-[#f5f6f8]">Biblioteca de Minds</span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#d4b47c]">
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Exportable en JSON
        </span>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          {
            name: 'Revisor de código',
            role: 'Audita PRs, tipado estricto y casos borde.',
          },
          {
            name: 'Editor técnico',
            role: 'Mejora claridad y consistencia en documentación.',
          },
          {
            name: 'Analista de producto',
            role: 'Estructura requisitos y matrices de decisión.',
          },
        ].map((mind) => (
          <div
            key={mind.name}
            className="rounded-xl border border-white/[0.08] bg-[#090a0e] p-4 text-xs"
          >
            <div className="font-editorial text-lg text-[#f5f6f8]">{mind.name}</div>
            <p className="mt-1.5 leading-relaxed text-[#a8aebc]">{mind.role}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
