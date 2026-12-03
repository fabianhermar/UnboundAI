'use client';

import { useState, ViewTransition } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileCode2,
  Palette,
  Sparkles,
  Type,
  ShieldCheck,
  XCircle,
  CheckCircle2,
} from 'lucide-react';
import { UnboundLogo } from './UnboundLogo';

type PreviewSurface = 'obsidian' | 'slate' | 'bronze' | 'ivory';

interface ColorToken {
  name: string;
  token: string;
  hex: string;
  rgb: string;
  role: string;
  darkText?: boolean;
}

const FOUNDATION_COLORS: ColorToken[] = [
  {
    name: 'Obsidian Void',
    token: '--unbound-bg-void',
    hex: '#050507',
    rgb: '5, 5, 7',
    role: 'Fondo principal editorial y lienzo base',
  },
  {
    name: 'Canvas Dark',
    token: '--unbound-bg-canvas',
    hex: '#0B0D11',
    rgb: '11, 13, 17',
    role: 'Superficie del workspace de chat y estudios',
  },
  {
    name: 'Surface Slate',
    token: '--unbound-bg-surface',
    hex: '#14151A',
    rgb: '20, 21, 26',
    role: 'Tarjetas elevadas, composer y modales',
  },
  {
    name: 'Alabaster Light',
    token: '--unbound-fg-primary',
    hex: '#F5F2EB',
    rgb: '245, 242, 235',
    role: 'Titulares y texto de máximo contraste',
    darkText: true,
  },
];

const GOLD_SIGNATURE_COLORS: ColorToken[] = [
  {
    name: 'Champagne Highlight',
    token: '--unbound-gold-100',
    hex: '#FAF0DA',
    rgb: '250, 240, 218',
    role: 'Brillo superior metálico y texto destacado',
    darkText: true,
  },
  {
    name: 'Champagne Gold',
    token: '--unbound-gold-300',
    hex: '#DEC08A',
    rgb: '222, 192, 138',
    role: 'Acento principal, íconos y bordes activos',
    darkText: true,
  },
  {
    name: 'Warm Gold',
    token: '--unbound-gold-500',
    hex: '#D6B47C',
    rgb: '214, 180, 124',
    role: 'Botones primarios, controles y énfasis',
    darkText: true,
  },
  {
    name: 'Antique Bronze',
    token: '--unbound-gold-700',
    hex: '#B89154',
    rgb: '184, 145, 84',
    role: 'Transición media de gradientes metálicos',
  },
  {
    name: 'Deep Umber',
    token: '--unbound-gold-900',
    hex: '#7C5C2C',
    rgb: '124, 92, 44',
    role: 'Sombra cálida y halos ambientales',
  },
];

const SEMANTIC_COLORS: ColorToken[] = [
  {
    name: 'Privacy Emerald',
    token: '--unbound-emerald',
    hex: '#34D399',
    rgb: '52, 211, 153',
    role: 'Estado Zero-Retention, sandbox CSP y modelos gratis',
    darkText: true,
  },
  {
    name: 'Incognito Violet',
    token: '--unbound-violet',
    hex: '#A78BFA',
    rgb: '167, 139, 250',
    role: 'Indicadores de Modo Incógnito efímero en RAM',
    darkText: true,
  },
  {
    name: 'Alert Rose',
    token: '--unbound-rose',
    hex: '#FB7185',
    rgb: '251, 113, 133',
    role: 'Errores, límites superados y borrado de emergencia',
    darkText: true,
  },
  {
    name: 'Muted Zinc',
    token: '--unbound-muted',
    hex: '#A1A1AA',
    rgb: '161, 161, 170',
    role: 'Subtítulos, metadatos y texto secundario',
    darkText: true,
  },
];

const EMBLEM_SVG = `<svg width="256" height="256" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gold" x1="12" y1="10" x2="52" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FAF0DA"/>
      <stop offset="38%" stop-color="#DEC08A"/>
      <stop offset="72%" stop-color="#B89154"/>
      <stop offset="100%" stop-color="#7C5C2C"/>
    </linearGradient>
    <linearGradient id="silver" x1="8" y1="8" x2="56" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>
      <stop offset="50%" stop-color="#A1A1AA" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.18"/>
    </linearGradient>
    <linearGradient id="spark" x1="32" y1="7" x2="32" y2="33" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="65%" stop-color="#F8EBD0"/>
      <stop offset="100%" stop-color="#D6B47C"/>
    </linearGradient>
  </defs>
  <path d="M 15.2 14.8 A 24.5 24.5 0 1 0 48.8 14.8" stroke="url(#silver)" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M 17 20 C 17 36.5 22.5 47.5 32 51.5 C 25.8 45.2 23.2 35.8 23.2 23.5 L 17 20 Z" fill="url(#gold)"/>
  <path d="M 47 20 C 47 36.5 41.5 47.5 32 51.5 C 38.2 45.2 40.8 35.8 40.8 23.5 L 47 20 Z" fill="url(#gold)"/>
  <path d="M 21.5 28.5 C 22.8 39.2 26.8 46 32 49 C 37.2 46 41.2 39.2 42.5 28.5" stroke="#FAF0DA" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 32 8 C 33.1 16.2 35.8 18.9 44 20 C 35.8 21.1 33.1 23.8 32 32 C 30.9 23.8 28.2 21.1 20 20 C 28.2 18.9 30.9 16.2 32 8 Z" fill="url(#spark)"/>
  <circle cx="32" cy="20" r="1.8" fill="#FFFFFF"/>
</svg>`;

const APP_ICON_SVG = `<svg width="256" height="256" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bg-obsidian" cx="50%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#171A22"/>
      <stop offset="100%" stop-color="#070709"/>
    </radialGradient>
    <linearGradient id="gold" x1="12" y1="10" x2="52" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FAF0DA"/>
      <stop offset="38%" stop-color="#DEC08A"/>
      <stop offset="72%" stop-color="#B89154"/>
      <stop offset="100%" stop-color="#7C5C2C"/>
    </linearGradient>
    <linearGradient id="silver" x1="8" y1="8" x2="56" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>
      <stop offset="50%" stop-color="#A1A1AA" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.18"/>
    </linearGradient>
    <linearGradient id="spark" x1="32" y1="7" x2="32" y2="33" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="65%" stop-color="#F8EBD0"/>
      <stop offset="100%" stop-color="#D6B47C"/>
    </linearGradient>
    <radialGradient id="aura" cx="50%" cy="38%" r="48%">
      <stop offset="0%" stop-color="#E6C994" stop-opacity="0.34"/>
      <stop offset="55%" stop-color="#D6B47C" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#D6B47C" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="64" height="64" rx="16" fill="url(#bg-obsidian)"/>
  <circle cx="32" cy="30" r="28" fill="url(#aura)"/>
  <path d="M 15.2 14.8 A 24.5 24.5 0 1 0 48.8 14.8" stroke="url(#silver)" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M 17 20 C 17 36.5 22.5 47.5 32 51.5 C 25.8 45.2 23.2 35.8 23.2 23.5 L 17 20 Z" fill="url(#gold)"/>
  <path d="M 47 20 C 47 36.5 41.5 47.5 32 51.5 C 38.2 45.2 40.8 35.8 40.8 23.5 L 47 20 Z" fill="url(#gold)"/>
  <path d="M 21.5 28.5 C 22.8 39.2 26.8 46 32 49 C 37.2 46 41.2 39.2 42.5 28.5" stroke="#FAF0DA" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 32 8 C 33.1 16.2 35.8 18.9 44 20 C 35.8 21.1 33.1 23.8 32 32 C 30.9 23.8 28.2 21.1 20 20 C 28.2 18.9 30.9 16.2 32 8 Z" fill="url(#spark)"/>
  <circle cx="32" cy="20" r="1.8" fill="#FFFFFF"/>
</svg>`;

const LOCKUP_SVG = `<svg width="420" height="96" viewBox="0 0 420 96" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gold" x1="12" y1="10" x2="52" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FAF0DA"/>
      <stop offset="38%" stop-color="#DEC08A"/>
      <stop offset="72%" stop-color="#B89154"/>
      <stop offset="100%" stop-color="#7C5C2C"/>
    </linearGradient>
    <linearGradient id="silver" x1="8" y1="8" x2="56" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>
      <stop offset="50%" stop-color="#A1A1AA" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.18"/>
    </linearGradient>
    <linearGradient id="spark" x1="32" y1="7" x2="32" y2="33" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="65%" stop-color="#F8EBD0"/>
      <stop offset="100%" stop-color="#D6B47C"/>
    </linearGradient>
  </defs>
  <g transform="translate(16 16)">
    <path d="M 15.2 14.8 A 24.5 24.5 0 1 0 48.8 14.8" stroke="url(#silver)" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M 17 20 C 17 36.5 22.5 47.5 32 51.5 C 25.8 45.2 23.2 35.8 23.2 23.5 L 17 20 Z" fill="url(#gold)"/>
    <path d="M 47 20 C 47 36.5 41.5 47.5 32 51.5 C 38.2 45.2 40.8 35.8 40.8 23.5 L 47 20 Z" fill="url(#gold)"/>
    <path d="M 32 8 C 33.1 16.2 35.8 18.9 44 20 C 35.8 21.1 33.1 23.8 32 32 C 30.9 23.8 28.2 21.1 20 20 C 28.2 18.9 30.9 16.2 32 8 Z" fill="url(#spark)"/>
    <circle cx="32" cy="20" r="1.8" fill="#FFFFFF"/>
  </g>
  <text x="96" y="61" fill="#F5F2EB" font-family="Urbanist, system-ui, sans-serif" font-size="42" font-weight="600" letter-spacing="-0.03em">Unbound<tspan fill="url(#gold)">AI</tspan></text>
</svg>`;

const WORDMARK_SVG = `<svg width="320" height="72" viewBox="0 0 320 72" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gold-word" x1="200" y1="14" x2="280" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FAF0DA"/>
      <stop offset="45%" stop-color="#DEC08A"/>
      <stop offset="100%" stop-color="#7C5C2C"/>
    </linearGradient>
  </defs>
  <text x="16" y="50" fill="#F5F2EB" font-family="Urbanist, system-ui, sans-serif" font-size="44" font-weight="600" letter-spacing="-0.03em">Unbound<tspan fill="url(#gold-word)">AI</tspan></text>
</svg>`;

function buildBadgeSvg(label: string): string {
  return `<svg width="240" height="44" viewBox="0 0 240 44" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="0.5" y="0.5" width="239" height="43" rx="21.5" fill="#0B0A0E" stroke="#DEC08A" stroke-opacity="0.4"/>
  <circle cx="22" cy="22" r="4" fill="#DEC08A"/>
  <text x="36" y="26" fill="#FAF0DA" font-family="ui-monospace, monospace" font-size="12" letter-spacing="0.08em">${label}</text>
</svg>`;
}

const DESIGN_MD_CONTENT = `# UnboundAI — DESIGN.md (Brand & Design Tokens)

## 1. Filosofía Visual
- **Estética**: Dark Editorial Luxury · Obsidiana profunda con acentos metálicos Champagne Gold.
- **Principios**: Privacidad visible (Zero-Retention), alto contraste, cero ruido visual y tipografía arquitectónica.

## 2. Paleta de Color Oficial
### Fundaciones
- \`--unbound-bg-void\`: \`#050507\` (Fondo base)
- \`--unbound-bg-canvas\`: \`#0B0D11\` (Lienzo del Workspace)
- \`--unbound-bg-surface\`: \`#14151A\` (Tarjetas, composer y modales)
- \`--unbound-fg-primary\`: \`#F5F2EB\` (Titulares y texto principal)

### Champagne Gold (Firma de Marca)
- \`--unbound-gold-100\`: \`#FAF0DA\` (Highlight)
- \`--unbound-gold-300\`: \`#DEC08A\` (Acento principal)
- \`--unbound-gold-500\`: \`#D6B47C\` (Botones y énfasis)
- \`--unbound-gold-700\`: \`#B89154\` (Bronce medio)
- \`--unbound-gold-900\`: \`#7C5C2C\` (Sombra cálida)

### Semánticos
- \`--unbound-emerald\`: \`#34D399\` (Zero-Retention / Sandbox / Gratis)
- \`--unbound-violet\`: \`#A78BFA\` (Modo Incógnito RAM)
- \`--unbound-rose\`: \`#FB7185\` (Alertas / Borrado)

## 3. Tipografía
- **Display**: \`Urbanist Variable\` (600, tracking \`-0.03em\`)
- **UI & Cuerpo**: \`Albert Sans Variable\` (400/500, leading \`1.7\`)
- **Técnica & Badges**: \`ui-monospace\` (uppercase, tracking \`0.14em\`)

## 4. Reglas del Logotipo
- Mantener un área de respeto mínima equivalente a la altura de la chispa central en todos los lados.
- Usar preferentemente sobre Obsidiana (\`#050507\`) o superficies oscuras de alto contraste.
- No estirar, rotar, añadir sombras paralelas ni sustituir los gradientes Champagne Gold por colores neón.
`;

const SURFACE_CLASSES: Record<PreviewSurface, { bg: string; label: string; isLight?: boolean }> = {
  obsidian: { bg: 'bg-[#050507]', label: 'Obsidiana' },
  slate: { bg: 'bg-[#14151A]', label: 'Carbón' },
  bronze: {
    bg: 'bg-gradient-to-br from-[#2b2011] via-[#14100a] to-[#08070a]',
    label: 'Bronce',
  },
  ivory: { bg: 'bg-[#FAF0DA]', label: 'Marfil', isLight: true },
};

export function BrandKitPage() {
  const [surface, setSurface] = useState<PreviewSurface>('obsidian');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [typePreview, setTypePreview] = useState('Tus ideas, sin restricciones.');

  function copyText(key: string, text: string) {
    void navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  }

  function downloadFile(filename: string, content: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadPngFromSvg(filename: string, svgString: string, width = 1024, height = 1024) {
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => {
          if (!blob) return;
          const pngUrl = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = pngUrl;
          a.download = filename;
          a.click();
          URL.revokeObjectURL(pngUrl);
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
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
                Identidad visual de{' '}
                <span className="unbound-gold-text">UnboundAI</span>.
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
                    downloadFile('unboundai-app-icon.svg', APP_ICON_SVG, 'image/svg+xml')
                  }
                  className="unbound-gold-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition"
                >
                  <Download className="h-4 w-4" />
                  Descargar Emblema SVG
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadFile('DESIGN.md', DESIGN_MD_CONTENT, 'text/markdown;charset=utf-8')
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

            {/* Live Surface Switcher */}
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
            {/* Card 1: Emblem */}
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11]">
              <div
                className={`flex h-52 items-center justify-center border-b border-white/[0.07] p-8 transition-colors ${activeSurface.bg}`}
              >
                <UnboundLogo size={92} withGlow={!activeSurface.isLight} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#FAF0DA]">
                    Emblema (Isotipo)
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Símbolo compacto para avatares, botones y espacios reducidos.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadFile('unboundai-emblem.svg', EMBLEM_SVG, 'image/svg+xml')
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 hover:border-[#DEC08A]/40 hover:text-[#FAF0DA]"
                  >
                    <Download className="h-3 w-3" /> SVG
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadPngFromSvg('unboundai-emblem-1024.png', EMBLEM_SVG, 1024, 1024)
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 hover:border-[#DEC08A]/40 hover:text-[#FAF0DA]"
                  >
                    <Download className="h-3 w-3" /> PNG
                  </button>
                </div>
              </div>
            </div>

            {/* Card 2: App Icon */}
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11]">
              <div
                className={`flex h-52 items-center justify-center border-b border-white/[0.07] p-8 transition-colors ${activeSurface.bg}`}
              >
                <div className="flex h-24 w-24 items-center justify-center rounded-[24px] border border-[#DEC08A]/25 bg-gradient-to-b from-[#171A22] to-[#070709] shadow-2xl">
                  <UnboundLogo size={76} withGlow />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#FAF0DA]">
                    App Icon (Contenedor Obsidiana)
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Versión oficial para PWA, favicon, iOS/Android y directorios.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadFile('unboundai-app-icon.svg', APP_ICON_SVG, 'image/svg+xml')
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 hover:border-[#DEC08A]/40 hover:text-[#FAF0DA]"
                  >
                    <Download className="h-3 w-3" /> SVG
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadPngFromSvg('unboundai-app-icon-1024.png', APP_ICON_SVG, 1024, 1024)
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 hover:border-[#DEC08A]/40 hover:text-[#FAF0DA]"
                  >
                    <Download className="h-3 w-3" /> PNG
                  </button>
                </div>
              </div>
            </div>

            {/* Card 3: Horizontal Lockup */}
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11]">
              <div
                className={`flex h-52 items-center justify-center border-b border-white/[0.07] p-8 transition-colors ${activeSurface.bg}`}
              >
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
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#FAF0DA]">
                    Lockup Horizontal (Principal)
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Firma principal para navegación, prensa, banners y presentaciones.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadFile('unboundai-lockup.svg', LOCKUP_SVG, 'image/svg+xml')
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 hover:border-[#DEC08A]/40 hover:text-[#FAF0DA]"
                  >
                    <Download className="h-3 w-3" /> SVG
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadPngFromSvg('unboundai-lockup.png', LOCKUP_SVG, 1680, 384)
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 hover:border-[#DEC08A]/40 hover:text-[#FAF0DA]"
                  >
                    <Download className="h-3 w-3" /> PNG
                  </button>
                </div>
              </div>
            </div>

            {/* Card 4: Wordmark */}
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11]">
              <div
                className={`flex h-52 items-center justify-center border-b border-white/[0.07] p-8 transition-colors ${activeSurface.bg}`}
              >
                <span
                  className={`font-display text-4xl font-semibold tracking-[-0.03em] ${
                    activeSurface.isLight ? 'text-[#050507]' : 'text-[#F5F2EB]'
                  }`}
                >
                  Unbound<span className="unbound-gold-text">AI</span>
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#FAF0DA]">
                    Wordmark Tipográfico
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Para cabeceras editoriales donde el emblema ya está presente.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadFile('unboundai-wordmark.svg', WORDMARK_SVG, 'image/svg+xml')
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 hover:border-[#DEC08A]/40 hover:text-[#FAF0DA]"
                  >
                    <Download className="h-3 w-3" /> SVG
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadPngFromSvg('unboundai-wordmark.png', WORDMARK_SVG, 1280, 288)
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-zinc-200 hover:border-[#DEC08A]/40 hover:text-[#FAF0DA]"
                  >
                    <Download className="h-3 w-3" /> PNG
                  </button>
                </div>
              </div>
            </div>
          </div>

        </section>

        {/* SECTION 02 · ANATOMY, CLEAR SPACE & VISUAL DO / DON'T */}
        <section id="uso" className="border-b border-white/[0.07] px-6 py-16 lg:px-12 lg:py-20">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DEC08A]">
            02 // Anatomía, Área de Respeto &amp; Reglas de Uso
          </div>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB]">
            Precisión geométrica, usos permitidos y prohibiciones.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Cada elemento del emblema de UnboundAI responde a una intención arquitectónica precisa.
            Sigue estas directrices visuales para proteger la integridad y legibilidad de la marca
            en cualquier soporte digital o impreso.
          </p>

          {/* Row 1: Clear Space + Emblem Anatomy */}
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Clear Space Diagram */}
            <div className="unbound-bronze-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A]">
                  Zona de exclusión mínima (1×)
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  Conserva siempre un margen libre igual al ancho de la chispa central (1×) en los
                  cuatro lados del emblema o lockup. Nunca acerques textos, bordes ni otros logotipos
                  al arco orbital.
                </p>
              </div>

              <div className="my-6 flex items-center justify-center">
                <div className="relative rounded-xl border border-dashed border-[#DEC08A]/50 bg-black/40 p-8">
                  <span className="absolute left-2 top-1.5 font-mono text-[9px] text-[#DEC08A]">
                    1×
                  </span>
                  <span className="absolute right-2 top-1.5 font-mono text-[9px] text-[#DEC08A]">
                    1×
                  </span>
                  <span className="absolute bottom-1.5 left-2 font-mono text-[9px] text-[#DEC08A]">
                    1×
                  </span>
                  <span className="absolute bottom-1.5 right-2 font-mono text-[9px] text-[#DEC08A]">
                    1×
                  </span>
                  <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#070709] px-5 py-3">
                    <UnboundLogo size={38} />
                    <span className="font-display text-xl font-semibold text-[#F5F2EB]">
                      Unbound<span className="unbound-gold-text">AI</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3 font-mono text-[10px] text-zinc-400">
                <span>Mínimo emblema: 24px</span>
                <span>Mínimo lockup: 120px</span>
              </div>
            </div>

            {/* Emblem Anatomy Breakdown */}
            <div className="grid gap-3.5 sm:grid-cols-3 lg:col-span-7">
              <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-5">
                <div>
                  <span className="font-mono text-[10px] text-[#DEC08A]">CAPA 01</span>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-[#FAF0DA]">
                    Arco Orbital Abierto
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    La apertura superior en plata sutil simboliza la ruptura de barreras, la
                    ausencia de censura arbitraria y la libertad de pensamiento.
                  </p>
                </div>
                <div className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[10px] text-zinc-500">
                  Trazo 1.6px · Plata translúcida
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-5">
                <div>
                  <span className="font-mono text-[10px] text-[#DEC08A]">CAPA 02</span>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-[#FAF0DA]">
                    Alas Esculpidas &ldquo;U&rdquo;
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    Dos alas simétricas en gradiente Champagne Gold forman la inicial de Unbound,
                    comunicando precisión técnica, solidez y ascenso.
                  </p>
                </div>
                <div className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[10px] text-zinc-500">
                  Gradiente #FAF0DA → #7C5C2C
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-5">
                <div>
                  <span className="font-mono text-[10px] text-[#DEC08A]">CAPA 03</span>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-[#FAF0DA]">
                    Chispa Neural
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    Estrella de 4 puntas con núcleo blanco puro en el ápice: representa
                    inteligencia multimodal emergiendo sin ataduras.
                  </p>
                </div>
                <div className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[10px] text-zinc-500">
                  Núcleo #FFFFFF · Halo #D6B47C
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Visual Do & Don't Showcase */}
          <div className="mt-10">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-xl font-semibold text-[#FAF0DA]">
                Ejemplos visuales: Lo que SÍ y lo que NO hacer
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                Estándar obligatorio de marca
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* 1. DO: Correct high-contrast usage */}
              <div className="overflow-hidden rounded-2xl border border-emerald-500/35 bg-[#0B0D11]">
                <div className="flex h-36 items-center justify-center bg-[#050507] p-6">
                  <div className="flex items-center gap-3">
                    <UnboundLogo size={46} withGlow />
                    <span className="font-display text-2xl font-semibold tracking-[-0.03em] text-[#F5F2EB]">
                      Unbound<span className="unbound-gold-text">AI</span>
                    </span>
                  </div>
                </div>
                <div className="border-t border-emerald-500/20 bg-emerald-500/[0.05] p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>SÍ · Uso oficial de alto contraste</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    Proporciones intactas, gradiente Champagne Gold original y fondo Obsidiana con
                    área de respeto generosa.
                  </p>
                </div>
              </div>

              {/* 2. DON'T: Stretch or distort */}
              <div className="overflow-hidden rounded-2xl border border-rose-500/30 bg-[#0B0D11]">
                <div className="flex h-36 items-center justify-center bg-[#050507] p-6">
                  <div className="flex scale-x-[1.45] scale-y-[0.72] items-center gap-3 opacity-90">
                    <UnboundLogo size={46} />
                    <span className="font-display text-2xl font-semibold tracking-[-0.03em] text-[#F5F2EB]">
                      Unbound<span className="unbound-gold-text">AI</span>
                    </span>
                  </div>
                </div>
                <div className="border-t border-rose-500/20 bg-rose-500/[0.05] p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-rose-300">
                    <XCircle className="h-3.5 w-3.5" />
                    <span>NO · Estirar o deformar proporciones</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    Nunca escales el eje horizontal o vertical de forma desigual ni alteres el
                    kerning del wordmark.
                  </p>
                </div>
              </div>

              {/* 3. DON'T: Recolor with off-brand neon */}
              <div className="overflow-hidden rounded-2xl border border-rose-500/30 bg-[#0B0D11]">
                <div className="flex h-36 items-center justify-center bg-[#050507] p-6">
                  <div className="flex items-center gap-3 hue-rotate-[175deg] saturate-[2.4]">
                    <UnboundLogo size={46} />
                    <span className="font-display text-2xl font-semibold tracking-[-0.03em] text-cyan-300">
                      UnboundAI
                    </span>
                  </div>
                </div>
                <div className="border-t border-rose-500/20 bg-rose-500/[0.05] p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-rose-300">
                    <XCircle className="h-3.5 w-3.5" />
                    <span>NO · Cambiar a colores neón o ajenos</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    No sustituyas el acabado metálico Champagne Gold por colores fluorescentes ni
                    paletas fuera del sistema.
                  </p>
                </div>
              </div>

              {/* 4. DON'T: Hard drop shadows or outlines */}
              <div className="overflow-hidden rounded-2xl border border-rose-500/30 bg-[#0B0D11]">
                <div className="flex h-36 items-center justify-center bg-[#050507] p-6">
                  <div className="flex items-center gap-3 rounded-lg border-2 border-[#DEC08A] px-3 py-1.5 shadow-[6px_6px_0px_#D6B47C]">
                    <UnboundLogo size={42} />
                    <span className="font-display text-2xl font-semibold text-[#F5F2EB]">
                      UnboundAI
                    </span>
                  </div>
                </div>
                <div className="border-t border-rose-500/20 bg-rose-500/[0.05] p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-rose-300">
                    <XCircle className="h-3.5 w-3.5" />
                    <span>NO · Añadir sombras duras ni marcos</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    No agregues sombras paralelas, contornos gruesos, biseles ni efectos ajenos a
                    los archivos oficiales.
                  </p>
                </div>
              </div>

              {/* 5. DON'T: Rotate or tilt */}
              <div className="overflow-hidden rounded-2xl border border-rose-500/30 bg-[#0B0D11]">
                <div className="flex h-36 items-center justify-center bg-[#050507] p-6">
                  <div className="flex -rotate-12 items-center gap-3">
                    <UnboundLogo size={46} />
                    <span className="font-display text-2xl font-semibold text-[#F5F2EB]">
                      Unbound<span className="unbound-gold-text">AI</span>
                    </span>
                  </div>
                </div>
                <div className="border-t border-rose-500/20 bg-rose-500/[0.05] p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-rose-300">
                    <XCircle className="h-3.5 w-3.5" />
                    <span>NO · Rotar ni inclinar el logotipo</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    La apertura orbital y la chispa neural deben permanecer siempre verticales (0°)
                    para mantener equilibrio.
                  </p>
                </div>
              </div>

              {/* 6. DON'T: Low-contrast busy background */}
              <div className="overflow-hidden rounded-2xl border border-rose-500/30 bg-[#0B0D11]">
                <div className="flex h-36 items-center justify-center bg-gradient-to-r from-[#d4a96a] via-[#e2c288] to-[#b5894b] p-6">
                  <div className="flex items-center gap-3 opacity-80">
                    <UnboundLogo size={46} />
                    <span className="font-display text-2xl font-semibold text-[#FAF0DA]">
                      UnboundAI
                    </span>
                  </div>
                </div>
                <div className="border-t border-rose-500/20 bg-rose-500/[0.05] p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-rose-300">
                    <XCircle className="h-3.5 w-3.5" />
                    <span>NO · Fondos dorados o bajo contraste</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    Evita colocar el emblema dorado sobre tonos ocres, amarillos o imágenes muy
                    cargadas donde pierda legibilidad.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </section>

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
                        onClick={() => copyText(c.hex, c.hex)}
                        className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11] text-left transition hover:-translate-y-0.5 hover:border-[#DEC08A]/40"
                      >
                        <div
                          className="flex h-24 items-end justify-between p-3"
                          style={{ backgroundColor: c.hex }}
                        >
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                              c.darkText
                                ? 'bg-black/15 text-[#050507]'
                                : 'bg-white/10 text-[#FAF0DA]'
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
                    copyText(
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
                    copyText(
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
              {[
                {
                  fg: '#F5F2EB',
                  bg: '#050507',
                  label: 'Alabaster / Obsidiana',
                  ratio: '18.3:1 · AAA',
                  sample: 'Titular Principal',
                },
                {
                  fg: '#DEC08A',
                  bg: '#050507',
                  label: 'Champagne / Obsidiana',
                  ratio: '11.6:1 · AAA',
                  sample: 'Acento & Eyebrow',
                },
                {
                  fg: '#050507',
                  bg: '#DEC08A',
                  label: 'Obsidiana / Champagne',
                  ratio: '11.6:1 · AAA',
                  sample: 'Botón Primario',
                },
                {
                  fg: '#A1A1AA',
                  bg: '#0B0D11',
                  label: 'Zinc / Canvas Dark',
                  ratio: '7.4:1 · AAA',
                  sample: 'Texto Secundario',
                },
              ].map((pair) => (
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

          {/* Interactive Live Tester */}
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
              <div className="mt-3 font-sans text-3xl font-medium text-[#FAF0DA]">
                Albert Sans
              </div>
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
              <div className="mt-3 font-mono text-2xl font-medium text-[#FAF0DA]">
                MONOSPACE
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                Para códigos de modelos, parámetros de inferencia, badges de privacidad, telemetría
                y bloques de código.
              </p>
              <div className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[10px] text-zinc-500">
                STATELESS · 0 KB LOG · TLS 1.3
              </div>
            </div>
          </div>

        </section>

        {/* SECTION 05 · BRAND VOICE & NAMING */}
        <section id="voz" className="border-b border-white/[0.07] px-6 py-16 lg:px-12 lg:py-20">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DEC08A]">
            05 // Voz, Tono &amp; Escritura de Marca
          </div>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB]">
            Cómo habla y se escribe UnboundAI.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Nuestra comunicación refleja la misma filosofía que nuestra arquitectura: clara,
            verificable, sobria y respetuosa de la inteligencia del usuario.
          </p>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Naming Rules */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-6 lg:col-span-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A]">
                Escritura del Nombre
              </div>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/[0.05] px-4 py-3">
                  <span className="font-display text-lg font-semibold text-[#FAF0DA]">
                    UnboundAI
                  </span>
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
                  <strong className="text-zinc-200">Regla:</strong> Siempre en una sola palabra,
                  con &ldquo;U&rdquo; y &ldquo;AI&rdquo; en mayúsculas.
                </p>
                <p>
                  <strong className="text-zinc-200">Lema oficial:</strong>{' '}
                  <em>&ldquo;Tus ideas, sin restricciones.&rdquo;</em>
                </p>
              </div>
            </div>

            {/* Editorial Voice Table */}
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D11] lg:col-span-7">
              <div className="grid grid-cols-2 border-b border-white/[0.08] bg-white/[0.02] px-5 py-3 font-mono text-[10px] uppercase tracking-[0.14em]">
                <span className="text-rose-300">En vez de decir...</span>
                <span className="text-emerald-300">En UnboundAI decimos...</span>
              </div>
              <div className="divide-y divide-white/[0.06] text-xs">
                {[
                  [
                    '«Revolucionaria plataforma de IA disruptiva de nueva generación.»',
                    '«Workspace multimodal local-first con puente stateless de 0 KB.»',
                  ],
                  [
                    '«Nos tomamos tu privacidad muy en serio.»',
                    '«Sin bases de datos de prompts. Todo vive en tu IndexedDB o en RAM.»',
                  ],
                  [
                    '«Conecta tus claves fácilmente en nuestro servidor seguro.»',
                    '«Claves BYOK locales: se reenvían en memoria sin escribirse en disco.»',
                  ],
                  [
                    '«IA divertida para todos tus chats creativos.»',
                    '«12 Minds especialistas calibrados con control total de temperatura y tokens.»',
                  ],
                ].map(([bad, good]) => (
                  <div key={bad} className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-2 sm:gap-6">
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
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#DEC08A]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>06 // Badges &amp; Especificación IA</span>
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
                  { id: 'badge-built', label: 'BUILT WITH UNBOUNDAI', file: 'badge-built-with-unboundai.svg' },
                  { id: 'badge-powered', label: 'POWERED BY UNBOUNDAI', file: 'badge-powered-by-unboundai.svg' },
                  { id: 'badge-zero', label: 'ZERO-RETENTION · LOCAL', file: 'badge-zero-retention.svg' },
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
                        onClick={() => copyText(b.id, buildBadgeSvg(b.label))}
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
                          downloadFile(b.file, buildBadgeSvg(b.label), 'image/svg+xml')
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
                      onClick={() => copyText('design-md', DESIGN_MD_CONTENT)}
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
                        downloadFile('DESIGN.md', DESIGN_MD_CONTENT, 'text/markdown;charset=utf-8')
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

        </section>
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
