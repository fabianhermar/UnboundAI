'use client';

import { Check, CheckCircle2, Copy, Download, FileCode2, ShieldCheck } from 'lucide-react';
import { buildBadgeSvg, DESIGN_MD_CONTENT, VOICE_COMPARISONS } from '@/data/brand-kit';
import { downloadBlob } from '@/lib/utils/download';

interface BrandVoiceAndTokensSectionProps {
  copiedKey: string | null;
  onCopy: (key: string, text: string) => void;
}

export function BrandVoiceAndTokensSection({
  copiedKey,
  onCopy,
}: BrandVoiceAndTokensSectionProps) {
  return (
    <>
      {/* SECTION 05 · BRAND VOICE & NAMING */}
      <section id="voz" className="border-b border-white/[0.07] px-6 py-16 lg:px-12 lg:py-20">
        <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#d4b47c]">
          Voz, tono y escritura de marca
        </div>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB]">
          Cómo habla y se escribe UnboundAI.
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
          Nuestra comunicación refleja la misma filosofía que nuestra arquitectura: clara,
          verificable, sobria y respetuosa de la inteligencia del usuario.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-6 lg:col-span-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A]">
              Escritura del Nombre
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/[0.05] px-4 py-3">
                <span className="font-display text-lg font-semibold text-[#FAF0DA]">UnboundAI</span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Correcto
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {['Unbound AI', 'unboundai', 'Unbound-AI'].map((wrong) => (
                  <div
                    key={wrong}
                    className="rounded-xl border border-rose-500/20 bg-rose-500/[0.04] px-3 py-2.5 text-center"
                  >
                    <div className="font-mono text-xs text-zinc-400 line-through">{wrong}</div>
                    <div className="mt-1 font-mono text-[9px] text-rose-400">Evitar</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-white/[0.06] pt-4 text-xs text-zinc-400">
              <p>
                <strong className="text-zinc-200">Regla:</strong> Siempre en una sola palabra, con
                &ldquo;U&rdquo; y &ldquo;AI&rdquo; en mayúsculas.
              </p>
              <p>
                <strong className="text-zinc-200">Enfoque oficial:</strong>{' '}
                <em>&ldquo;Tu espacio de IA privado, con tus propias claves.&rdquo;</em>
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11] lg:col-span-7">
            <div className="grid grid-cols-2 border-b border-white/[0.08] bg-white/[0.02] px-5 py-3 font-mono text-[10px] uppercase tracking-[0.14em]">
              <span className="text-rose-300">En vez de decir...</span>
              <span className="text-emerald-300">En UnboundAI decimos...</span>
            </div>
            <div className="divide-y divide-white/[0.06] text-xs">
              {VOICE_COMPARISONS.map(([bad, good]) => (
                <div
                  key={bad}
                  className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-2 sm:gap-6"
                >
                  <div className="text-zinc-500">{bad}</div>
                  <div className="font-medium text-[#FAF0DA]/90">{good}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 06 · BADGES & DESIGN.MD */}
      <section id="badges" className="px-6 py-16 lg:px-12 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#d4b47c]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Insignias y especificación de diseño</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB]">
              Listo para integraciones y agentes.
            </h2>
            <p className="mt-3 text-xs leading-[1.7] text-zinc-400">
              Usa nuestros badges oficiales en proyectos, READMEs o integraciones construidas con
              UnboundAI, o descarga <code className="text-[#DEC08A]">DESIGN.md</code> para que tu
              IDE o agente de IA respete automáticamente los tokens de marca.
            </p>

            <div className="mt-6 space-y-3">
              {[
                {
                  id: 'badge-built',
                  label: 'BUILT WITH UNBOUNDAI',
                  file: 'badge-built-with-unboundai.svg',
                },
                {
                  id: 'badge-powered',
                  label: 'POWERED BY UNBOUNDAI',
                  file: 'badge-powered-by-unboundai.svg',
                },
                {
                  id: 'badge-local',
                  label: 'DATOS EN TU NAVEGADOR',
                  file: 'badge-datos-en-tu-navegador.svg',
                },
              ].map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0B0D11] p-3.5"
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#DEC08A]/40 bg-[#0B0A0E] px-3.5 py-1.5 font-mono text-[11px] tracking-[0.08em] text-[#FAF0DA]">
                    <span className="h-2 w-2 rounded-full bg-[#DEC08A]" />
                    {b.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onCopy(b.id, buildBadgeSvg(b.label))}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-zinc-300 hover:border-[#DEC08A]/40"
                    >
                      {copiedKey === b.id ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      SVG
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadBlob(b.file, buildBadgeSvg(b.label), 'image/svg+xml')
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-zinc-300 hover:border-[#DEC08A]/40"
                    >
                      <Download className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[#DEC08A]/25 bg-[#0B0A0E]">
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.02] px-4 py-3">
                <div className="flex items-center gap-2 font-mono text-xs text-[#FAF0DA]">
                  <FileCode2 className="h-4 w-4 text-[#DEC08A]" />
                  <span>DESIGN.md</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onCopy('design-md', DESIGN_MD_CONTENT)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-zinc-200 hover:border-[#DEC08A]/40"
                  >
                    {copiedKey === 'design-md' ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedKey === 'design-md' ? 'Copiado' : 'Copiar'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadBlob('DESIGN.md', DESIGN_MD_CONTENT, 'text/markdown;charset=utf-8')
                    }
                    className="unbound-gold-btn inline-flex items-center gap-1 rounded-lg px-3 py-1 font-mono text-[11px] font-semibold"
                  >
                    <Download className="h-3 w-3" /> Descargar
                  </button>
                </div>
              </div>
              <pre className="max-h-[360px] overflow-auto p-4 font-mono text-[11px] leading-relaxed text-zinc-300">
                {DESIGN_MD_CONTENT}
              </pre>
            </div>
          </div>
        </div>

        {/* Legal & Brand Usage Notice */}
        <div className="mt-12 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 text-xs leading-relaxed text-zinc-400">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A]">
            Aviso de uso de marca
          </span>
          <p className="mt-1.5">
            Los activos de marca de <strong className="text-zinc-200">UnboundAI</strong> pueden
            utilizarse libremente para prensa, reseñas, documentación técnica, integraciones y
            menciones editoriales siempre que se respeten las reglas de proporción, contraste y área
            de respeto descritas en esta guía. No utilices el logotipo para sugerir respaldo oficial,
            afiliación comercial o representación exclusiva sin autorización previa.
          </p>
        </div>
      </section>
    </>
  );
}
