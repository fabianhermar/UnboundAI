'use client';

import { useState, ViewTransition } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Download, FileCode2, Sparkles } from 'lucide-react';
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
    <div className="relative min-h-screen bg-[#050507] text-[#F5F2EB] selection:bg-[#D6B47C]/35 selection:text-[#FAF0DA]">
      <div className="editorial-grain pointer-events-none fixed inset-0 z-50" />

      {/* Top Architectural Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#D6B47C]/15 bg-[#050507]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between border-x border-white/[0.05] px-6 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              transitionTypes={['nav-back']}
              className="flex items-center gap-2.5 transition hover:opacity-90"
            >
              <ViewTransition name="unbound-brand" share="morph" default="none">
                <UnboundLogo size={28} />
              </ViewTransition>
              <span className="font-display text-[19px] font-semibold tracking-[-0.02em] text-[#F5F2EB]">
                Unbound<span className="unbound-gold-text">AI</span>
              </span>
            </Link>
            <span className="hidden rounded-full border border-[#D6B47C]/30 bg-[#D6B47C]/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A] sm:inline-block">
              Brand Kit
            </span>
          </div>

          <nav className="hidden items-center gap-6 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400 md:flex">
            <a href="#logos" className="transition hover:text-[#FAF0DA]">
              01 · Logos
            </a>
            <a href="#uso" className="transition hover:text-[#FAF0DA]">
              02 · Reglas
            </a>
            <a href="#color" className="transition hover:text-[#FAF0DA]">
              03 · Color
            </a>
            <a href="#tipografia" className="transition hover:text-[#FAF0DA]">
              04 · Tipografía
            </a>
            <a href="#voz" className="transition hover:text-[#FAF0DA]">
              05 · Voz
            </a>
            <a href="#badges" className="transition hover:text-[#FAF0DA]">
              06 · Tokens
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              transitionTypes={['nav-back']}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-[#DEC08A]/35 hover:text-[#FAF0DA]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Inicio</span>
            </Link>
            <Link
              href="/chat"
              transitionTypes={['nav-forward']}
              className="unbound-gold-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition"
            >
              <span>Workspace</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1320px] border-x border-white/[0.06]">
        {/* HERO */}
        <section className="relative overflow-hidden border-b border-white/[0.07] px-6 py-16 lg:px-12 lg:py-24">
          <div className="editorial-grid pointer-events-none absolute inset-0 opacity-45" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full blur-[130px]"
            style={{
              background:
                'radial-gradient(circle, rgba(214,180,124,0.22) 0%, rgba(124,92,44,0.12) 55%, transparent 75%)',
            }}
          />

          <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D6B47C]/30 bg-[#7C5C2C]/20 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#FAF0DA]">
                <Sparkles className="h-3 w-3 text-[#DEC08A]" />
                <span>00 // Kit de Marca Oficial · v1.0</span>
              </div>
              <h1 className="mt-5 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F5F2EB] sm:text-5xl lg:text-6xl">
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

        {/* Footer */}
        <footer className="border-t border-white/[0.07] bg-[#050507] px-6 py-8 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <UnboundLogo size={20} />
              <span className="font-display text-sm font-semibold text-[#F5F2EB]">
                Unbound<span className="text-[#D6B47C]">AI</span>
              </span>
              <span className="font-mono text-[11px] text-zinc-600">// Brand Guidelines</span>
            </div>
            <div className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.1em] text-zinc-500">
              <Link href="/" transitionTypes={['nav-back']} className="hover:text-[#FAF0DA]">
                Inicio
              </Link>
              <Link href="/chat" transitionTypes={['nav-forward']} className="hover:text-[#FAF0DA]">
                Workspace
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
