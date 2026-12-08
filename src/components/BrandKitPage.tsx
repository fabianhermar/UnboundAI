'use client';

import { useState } from 'react';
import { Download, FileCode2, Sparkles } from 'lucide-react';
import {
  APP_ICON_SVG,
  DESIGN_MD_CONTENT,
  EMBLEM_SVG,
  LOCKUP_SVG,
  SURFACE_CLASSES,
  WORDMARK_SVG,
  type PreviewSurface,
} from '@/data/brand-kit';
import { downloadBlob, downloadPngFromSvg } from '@/lib/utils/download';
import { MarketingLayout } from '@/components/site/MarketingLayout';
import { UnboundLogo } from './UnboundLogo';
import { BrandUsageSection } from './brand/BrandUsageSection';
import { BrandColorAndTypeSection } from './brand/BrandColorAndTypeSection';
import { BrandVoiceAndTokensSection } from './brand/BrandVoiceAndTokensSection';

export function BrandKitPage() {
  const [surface, setSurface] = useState<PreviewSurface>('obsidian');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  function copyText(key: string, text: string) {
    void navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  }

  const activeSurface = SURFACE_CLASSES[surface];

  return (
    <MarketingLayout>
      <div className="mx-auto max-w-[1200px] border-x border-white/[0.06]">
        {/* HERO */}
        <section className="relative overflow-hidden border-b border-white/[0.07] px-6 py-16 lg:px-12 lg:py-20">
          <div className="editorial-grid pointer-events-none absolute inset-0 opacity-45" />

          <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d4b47c]/30 bg-[#d4b47c]/10 px-3.5 py-1 text-xs font-medium text-[#f5e6c8]">
                <Sparkles className="h-3 w-3 text-[#d4b47c]" aria-hidden="true" />
                <span>Kit de marca oficial</span>
              </div>
              <h1 className="mt-5 font-display text-4xl font-semibold tracking-[-0.03em] text-[#f5f6f8] sm:text-5xl lg:text-6xl">
                Identidad visual de <span className="unbound-gold-text">UnboundAI</span>.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-[1.75] text-zinc-400 sm:text-base">
                Guía oficial de marca, emblemas vectoriales, paleta Obsidiana &amp; Champagne Gold,
                sistema tipográfico y especificación <code className="text-[#DEC08A]">DESIGN.md</code>{' '}
                para diseñadores, prensa, creadores e integraciones técnicas.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    downloadBlob('unboundai-app-icon.svg', APP_ICON_SVG, 'image/svg+xml')
                  }
                  className="unbound-gold-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition"
                >
                  <Download className="h-4 w-4" />
                  Descargar Emblema SVG
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadBlob('DESIGN.md', DESIGN_MD_CONTENT, 'text/markdown;charset=utf-8')
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-[#D6B47C]/35 bg-[#D6B47C]/10 px-5 py-2.5 text-xs font-medium text-[#FAF0DA] transition hover:bg-[#D6B47C]/20"
                >
                  <FileCode2 className="h-4 w-4 text-[#DEC08A]" />
                  Descargar DESIGN.md (IA / IDE)
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="unbound-bronze-card flex flex-col items-center justify-center rounded-3xl p-10 text-center">
                <UnboundLogo size={112} withGlow />
                <div className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB]">
                  Unbound<span className="unbound-gold-text">AI</span>
                </div>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#DEC08A]/85">
                  Arco Abierto · Alas U · Chispa Neural
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 01 · LOGOS & ASSETS */}
        <section id="logos" className="border-b border-white/[0.07] px-6 py-16 lg:px-12 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DEC08A]">
                01 // Activos de Logotipo
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB]">
                Emblema, Lockup y Wordmark.
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#0B0A0E] p-1 font-mono text-[10px]">
              {(Object.keys(SURFACE_CLASSES) as PreviewSurface[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSurface(key)}
                  className={`rounded-full px-3 py-1 transition ${
                    surface === key
                      ? 'bg-[#D6B47C]/25 text-[#FAF0DA]'
                      : 'text-zinc-500 hover:text-zinc-200'
                  }`}
                >
                  {SURFACE_CLASSES[key].label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {[
              {
                title: 'Emblema (Isotipo)',
                desc: 'Símbolo compacto para avatares, botones y espacios reducidos.',
                svg: EMBLEM_SVG,
                svgFile: 'unboundai-emblem.svg',
                pngFile: 'unboundai-emblem-1024.png',
                pngSize: [1024, 1024] as const,
                preview: <UnboundLogo size={92} withGlow={!activeSurface.isLight} />,
              },
              {
                title: 'App Icon (Contenedor Obsidiana)',
                desc: 'Versión oficial para PWA, favicon, iOS/Android y directorios.',
                svg: APP_ICON_SVG,
                svgFile: 'unboundai-app-icon.svg',
                pngFile: 'unboundai-app-icon-1024.png',
                pngSize: [1024, 1024] as const,
                preview: (
                  <div className="flex h-24 w-24 items-center justify-center rounded-[24px] border border-[#DEC08A]/25 bg-gradient-to-b from-[#171A22] to-[#070709] shadow-2xl">
                    <UnboundLogo size={76} withGlow />
                  </div>
                ),
              },
              {
                title: 'Lockup Horizontal (Principal)',
                desc: 'Firma principal para navegación, prensa, banners y presentaciones.',
                svg: LOCKUP_SVG,
                svgFile: 'unboundai-lockup.svg',
                pngFile: 'unboundai-lockup.png',
                pngSize: [1680, 384] as const,
                preview: (
                  <div className="flex items-center gap-3.5">
                    <UnboundLogo size={54} withGlow={!activeSurface.isLight} />
                    <span
                      className={`font-display text-3xl font-semibold tracking-[-0.03em] ${
                        activeSurface.isLight ? 'text-[#050507]' : 'text-[#F5F2EB]'
                      }`}
                    >
                      Unbound<span className="unbound-gold-text">AI</span>
                    </span>
                  </div>
                ),
              },
              {
                title: 'Wordmark Tipográfico',
                desc: 'Para cabeceras editoriales donde el emblema ya está presente.',
                svg: WORDMARK_SVG,
                svgFile: 'unboundai-wordmark.svg',
                pngFile: 'unboundai-wordmark.png',
                pngSize: [1280, 288] as const,
                preview: (
                  <span
                    className={`font-display text-4xl font-semibold tracking-[-0.03em] ${
                      activeSurface.isLight ? 'text-[#050507]' : 'text-[#F5F2EB]'
                    }`}
                  >
                    Unbound<span className="unbound-gold-text">AI</span>
                  </span>
                ),
              },
            ].map((asset) => (
              <div
                key={asset.title}
                className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11]"
              >
                <div
                  className={`flex h-52 items-center justify-center border-b border-white/[0.07] p-8 transition-colors ${activeSurface.bg}`}
                >
                  {asset.preview}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#FAF0DA]">
                      {asset.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-400">{asset.desc}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadBlob(asset.svgFile, asset.svg, 'image/svg+xml')}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 hover:border-[#DEC08A]/40 hover:text-[#FAF0DA]"
                    >
                      <Download className="h-3 w-3" /> SVG
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadPngFromSvg(
                          asset.pngFile,
                          asset.svg,
                          asset.pngSize[0],
                          asset.pngSize[1]
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 hover:border-[#DEC08A]/40 hover:text-[#FAF0DA]"
                    >
                      <Download className="h-3 w-3" /> PNG
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <BrandUsageSection />
        <BrandColorAndTypeSection copiedKey={copiedKey} onCopy={copyText} />
        <BrandVoiceAndTokensSection copiedKey={copiedKey} onCopy={copyText} />
      </div>
    </MarketingLayout>
  );
}
