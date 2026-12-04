'use client';

import { useState } from 'react';
import { Check, Copy, Palette, Type } from 'lucide-react';
import {
  FOUNDATION_COLORS,
  GOLD_SIGNATURE_COLORS,
  SEMANTIC_COLORS,
  WCAG_CONTRAST_PAIRS,
} from '@/data/brand-kit';

interface BrandColorAndTypeSectionProps {
  copiedKey: string | null;
  onCopy: (key: string, text: string) => void;
}

export function BrandColorAndTypeSection({
  copiedKey,
  onCopy,
}: BrandColorAndTypeSectionProps) {
  const [typePreview, setTypePreview] = useState('Tus ideas, sin restricciones.');

  return (
    <>
      {/* SECTION 03 · COLOR SYSTEM */}
      <section id="color" className="border-b border-white/[0.07] px-6 py-16 lg:px-12 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#DEC08A]">
              <Palette className="h-3.5 w-3.5" />
              <span>03 // Sistema Cromático</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB]">
              Obsidiana profunda &amp; Champagne Gold.
            </h2>
          </div>
          <p className="text-xs text-zinc-500">Haz clic en cualquier color para copiar su HEX.</p>
        </div>

        <div className="mt-8 space-y-8">
          {[
            { title: 'Fundaciones', items: FOUNDATION_COLORS },
            { title: 'Acentos Metálicos (Champagne Gold)', items: GOLD_SIGNATURE_COLORS },
            { title: 'Semánticos & Neutros', items: SEMANTIC_COLORS },
          ].map((group) => (
            <div key={group.title}>
              <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                {group.title}
              </h3>
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                {group.items.map((c) => {
                  const isCopied = copiedKey === c.hex;
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => onCopy(c.hex, c.hex)}
                      className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11] text-left transition hover:-translate-y-0.5 hover:border-[#DEC08A]/40"
                    >
                      <div
                        className="flex h-24 items-end justify-between p-3"
                        style={{ backgroundColor: c.hex }}
                      >
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            c.darkText ? 'bg-black/15 text-[#050507]' : 'bg-white/10 text-[#FAF0DA]'
                          }`}
                        >
                          {isCopied ? 'Copiado ✓' : c.hex}
                        </span>
                      </div>
                      <div className="p-3.5">
                        <div className="font-display text-sm font-semibold text-[#FAF0DA]">
                          {c.name}
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-zinc-500">
                          RGB {c.rgb}
                        </div>
                        <p className="mt-2 text-[11px] leading-snug text-zinc-400">{c.role}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Signature Gradients */}
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-5">
            <div className="h-16 rounded-xl bg-gradient-to-r from-[#FAF0DA] via-[#DEC08A] via-50% to-[#7C5C2C]" />
            <div className="mt-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-display text-sm font-semibold text-[#FAF0DA]">
                  Gradiente Metálico Champagne Gold
                </div>
                <div className="font-mono text-[10px] text-zinc-500">
                  linear-gradient(135deg, #FAF0DA 0%, #DEC08A 45%, #D6B47C 100%)
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onCopy(
                    'grad-gold',
                    'background: linear-gradient(135deg, #FAF0DA 0%, #DEC08A 45%, #D6B47C 100%);'
                  )
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[10px] text-zinc-200 hover:border-[#DEC08A]/40"
              >
                {copiedKey === 'grad-gold' ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                CSS
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-5">
            <div className="unbound-bronze-card h-16 rounded-xl" />
            <div className="mt-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-display text-sm font-semibold text-[#FAF0DA]">
                  Superficie Bronze Editorial
                </div>
                <div className="font-mono text-[10px] text-zinc-500">
                  Obsidiana #060608 + halos radiales #D6B47C / #7C5C2C
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onCopy(
                    'grad-bronze',
                    'background: radial-gradient(ellipse 90% 80% at 15% 0%, rgba(214,180,124,0.16) 0%, transparent 55%), linear-gradient(145deg, #12100d 0%, #0a090c 55%, #060608 100%);'
                  )
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[10px] text-zinc-200 hover:border-[#DEC08A]/40"
              >
                {copiedKey === 'grad-bronze' ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                CSS
              </button>
            </div>
          </div>
        </div>

        {/* Official WCAG Contrast Pairing Matrix */}
        <div className="mt-10 rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-[#FAF0DA]">
                Combinaciones de Contraste Aprobadas (WCAG 2.2)
              </h3>
              <p className="mt-0.5 text-xs text-zinc-400">
                Usa Champagne Gold como acento de precisión sobre superficies oscuras — nunca como
                fondo dominante de bloques largos de texto claro.
              </p>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-emerald-400">
              AA / AAA Verificado
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {WCAG_CONTRAST_PAIRS.map((pair) => (
              <div
                key={pair.label}
                className="overflow-hidden rounded-xl border border-white/[0.08]"
              >
                <div
                  className="flex h-16 items-center justify-center px-3 font-display text-sm font-semibold"
                  style={{ backgroundColor: pair.bg, color: pair.fg }}
                >
                  {pair.sample}
                </div>
                <div className="flex items-center justify-between bg-[#08090C] px-3 py-2 font-mono text-[10px]">
                  <span className="text-zinc-400">{pair.label}</span>
                  <span className="text-emerald-400">{pair.ratio}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 04 · TYPOGRAPHY */}
      <section id="tipografia" className="border-b border-white/[0.07] px-6 py-16 lg:px-12 lg:py-20">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#DEC08A]">
          <Type className="h-3.5 w-3.5" />
          <span>04 // Tipografía</span>
        </div>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB]">
          Geometría editorial y claridad técnica.
        </h2>

        <div className="mt-8 rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <label className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
              Probador tipográfico en vivo
            </label>
            <span className="font-mono text-[10px] text-[#DEC08A]">
              Urbanist Variable · Tracking -0.03em
            </span>
          </div>
          <input
            type="text"
            value={typePreview}
            onChange={(e) => setTypePreview(e.target.value)}
            className="w-full rounded-xl border border-white/[0.08] bg-black/50 px-4 py-3 font-display text-2xl font-semibold tracking-[-0.03em] text-[#FAF0DA] focus:border-[#DEC08A]/50 focus:outline-none sm:text-4xl"
          />
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-6">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A]">
              Display &amp; Titulares
            </div>
            <div className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#FAF0DA]">
              Urbanist Variable
            </div>
            <p className="mt-3 text-xs leading-relaxed text-zinc-400">
              Geométrica, elegante y con personalidad contemporánea. Reservada para el wordmark,
              titulares principales y nombres de módulos.
            </p>
            <div className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[10px] text-zinc-500">
              Aa Bb Cc Dd 0123456789 · Peso 600
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-6">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A]">
              Interfaz &amp; Lectura
            </div>
            <div className="mt-3 font-sans text-3xl font-medium text-[#FAF0DA]">Albert Sans</div>
            <p className="mt-3 text-xs leading-relaxed text-zinc-400">
              Limpia y de alta legibilidad en pantallas oscuras. Utilizada en párrafos, mensajes de
              chat, controles y descripciones.
            </p>
            <div className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[10px] text-zinc-500">
              Aa Bb Cc Dd 0123456789 · Pesos 400 / 500
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-6">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A]">
              Datos &amp; Etiquetas
            </div>
            <div className="mt-3 font-mono text-2xl font-medium text-[#FAF0DA]">MONOSPACE</div>
            <p className="mt-3 text-xs leading-relaxed text-zinc-400">
              Para códigos de modelos, parámetros de inferencia, badges de privacidad, telemetría y
              bloques de código.
            </p>
            <div className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[10px] text-zinc-500">
              STATELESS · 0 KB LOG · TLS 1.3
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
