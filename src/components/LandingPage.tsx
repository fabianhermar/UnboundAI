import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { MarketingLayout } from '@/components/site/MarketingLayout';
import { LandingModelsSection } from '@/components/landing/LandingModelsSection';
import { LandingAmbientBackdrop } from '@/components/landing/LandingAmbientBackdrop';
import { FinalPromptCta } from '@/components/landing/FinalPromptCta';
import { STARTER_CHARACTERS } from '@/data/starter-minds';
import { ALL_MODELS } from '@/shared/models';

const PROVIDERS = ['Venice', 'OpenRouter', 'RunPod', 'vLLM', 'Ollama', 'FLUX'] as const;

const WAVEFORM_BARS = Array.from({ length: 44 }, (_, i) => ({
  h: Math.round(10 + 62 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21))),
  o: Number((0.45 + 0.55 * Math.abs(Math.sin(i * 0.3))).toFixed(2)),
}));

const STYLE_CARDS = [
  {
    label: '35mm',
    src: '/landing/style-35mm.jpg',
    alt: 'Fotografía editorial 35mm de pabellón brutalista sobre agua oscura',
    imgClass: '',
    labelColor: '#FAF0DA',
  },
  {
    label: 'Cyberpunk',
    src: '/landing/style-cyberpunk.jpg',
    alt: 'Callejón cyberpunk nocturno bajo lluvia con reflejos neón',
    imgClass: '',
    labelColor: '#CCFBF1',
  },
  {
    label: 'Noir',
    src: '/showcase/muse.jpg',
    alt: 'Retrato cinematográfico estilo cine noir en blanco y negro',
    imgClass: 'grayscale contrast-125 brightness-95',
    labelColor: '#F4F4F5',
  },
  {
    label: 'Óleo',
    src: '/editorial/studio-product.jpg',
    alt: 'Composición clásica con iluminación cálida estilo óleo',
    imgClass: 'sepia-[0.3] saturate-125 contrast-110',
    labelColor: '#FFEDD5',
  },
] as const;

const MIND_GRADIENTS = [
  'linear-gradient(135deg,#FAF0DA,#B89154)',
  'linear-gradient(135deg,#E4E4E7,#8B8B95)',
  'linear-gradient(135deg,#DEC08A,#7C5C2C)',
] as const;

const FAQS = [
  {
    q: '¿Puedo empezar hoy mismo sin pagar ninguna API ni crear cuenta?',
    a: 'Sí. Al entrar al workspace puedes usar de inmediato el modo demo con FLUX para imágenes y los modelos gratuitos (:free) de OpenRouter para texto, sin registro ni tarjeta. Cuando necesites mayor capacidad o modelos sin censura, conectas tu propia clave de Venice, OpenRouter o un servidor local como Ollama.',
  },
  {
    q: '¿Qué guarda realmente UnboundAI en el servidor?',
    a: 'Cero datos persistentes. Todas tus conversaciones, Minds personalizados, imágenes y clips viven exclusivamente en el IndexedDB de tu navegador. Nuestro proxy sin estado solo reenvía la petición al proveedor que elijas retirando cabeceras identificables, sin escribir logs ni bases de datos.',
  },
  {
    q: '¿Cómo funciona la generación de imágenes y búsqueda dentro del mismo chat?',
    a: 'En Modo Agente basta describir lo que necesitas en lenguaje natural. El sistema decide cuándo buscar en la web de forma privada o generar una imagen en paralelo con FLUX, devolviendo el resultado directamente en el hilo con descarga en PNG.',
  },
  {
    q: '¿Qué diferencia hay entre modelos sin censura y modelos alineados?',
    a: 'UnboundAI no añade ningún moderador intermedio entre tú y el modelo. Los modelos abiertos y variantes abliteradas de Venice responden sin filtros corporativos extra, mientras que los modelos de frontera o gratuitos de OpenRouter mantienen la política original de su proveedor. Cada tarjeta del catálogo indica con claridad cuál es cuál.',
  },
  {
    q: '¿Cómo funciona el Modo Efímero y el borrado local?',
    a: 'Si activas el modo Efímero (Incógnito) en la barra superior del chat, la sesión vive únicamente en memoria RAM y desaparece al cerrar o cambiar de chat. Además, desde API y claves puedes exportar todo tu espacio en JSON o borrar el 100 % de los datos locales en un solo clic.',
  },
] as const;

export function LandingPage() {
  const totalModels = ALL_MODELS.filter((m) => m.provider !== 'custom').length;
  const featuredMinds = STARTER_CHARACTERS.slice(0, 3);

  return (
    <MarketingLayout>
      <div className="relative overflow-hidden bg-[#050507] text-[#F5F2EB]">
        {/* Ambient floating particles & fine grain */}
        <LandingAmbientBackdrop />

        {/* HERO */}
        <section id="top" className="relative z-10 overflow-hidden">
          {/* Atmospheric dual radial glow + subtle grid + wave arcs */}
          <div
            aria-hidden="true"
            className="animate-ub-aura pointer-events-none absolute -top-24 right-[-8%] h-[540px] w-[680px] rounded-full blur-[120px]"
            style={{
              background:
                'radial-gradient(circle, rgba(214, 180, 124, 0.22) 0%, rgba(124, 92, 44, 0.08) 48%, transparent 72%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[-10%] top-[28%] h-[420px] w-[520px] rounded-full blur-[130px]"
            style={{
              background:
                'radial-gradient(circle, rgba(120, 150, 196, 0.09) 0%, rgba(52, 211, 153, 0.04) 45%, transparent 75%)',
            }}
          />
          <div
            aria-hidden="true"
            className="cyber-grid-horizon pointer-events-none absolute inset-0 opacity-85"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[260px] w-full opacity-[0.14]"
          >
            <path
              d="M0 290C240 210 460 350 720 270C980 190 1200 310 1440 230"
              fill="none"
              stroke="#DEC08A"
              strokeWidth="1.2"
            />
            <path
              d="M0 330C280 250 520 385 780 300C1040 215 1240 340 1440 275"
              fill="none"
              stroke="#DEC08A"
              strokeOpacity="0.6"
              strokeWidth="1"
            />
            <path
              d="M0 370C310 295 560 410 820 335C1080 260 1280 365 1440 320"
              fill="none"
              stroke="#FAF0DA"
              strokeOpacity="0.35"
              strokeWidth="0.8"
            />
          </svg>

          <div className="relative z-10 mx-auto flex max-w-[1280px] flex-wrap items-center gap-16 px-5 pb-[104px] pt-12 sm:px-8">
            {/* Left Copy */}
            <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-[30px]">
              <div className="inline-flex items-center gap-2.5 self-start rounded-full border border-[#34D399]/[0.27] bg-[#34D399]/[0.1] py-[7px] pl-[11px] pr-[15px]">
                <span className="h-2 w-2 rounded-full bg-[#34D399]" aria-hidden="true" />
                <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-[#6EE7B7]">
                  0 B retenido en servidor
                </span>
              </div>

              <h1 className="font-display text-[clamp(46px,6.4vw,92px)] font-semibold leading-[0.98] tracking-[-0.035em] [text-wrap:balance]">
                <span className="block text-[#F5F2EB]">Tus ideas,</span>
                <span className="block text-[#DEC08A]">sin restricciones.</span>
              </h1>

              <p className="max-w-[540px] text-[20px] leading-[1.6] text-[#B4B4BC]">
                Chat, imágenes, video y voz en un solo espacio privado. Tu historial vive en tu
                navegador, no en nuestros servidores.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/chat"
                  className="inline-flex items-center gap-2.5 rounded-[14px] bg-[#D6B47C] px-[26px] py-[17px] text-[16px] font-semibold text-[#050507] transition-colors hover:bg-[#DEC08A]"
                >
                  <span>Entrar al workspace</span>
                  <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                </Link>
                <Link
                  href="/chat?tab=images"
                  className="inline-flex items-center gap-2.5 rounded-[14px] border border-white/[0.18] px-[26px] py-[17px] text-[16px] font-medium text-[#F5F2EB] transition-colors hover:border-white/30 hover:bg-white/[0.04]"
                >
                  Explorar Studio
                </Link>
              </div>

              <div className="mt-1.5 flex flex-wrap gap-9 border-t border-white/[0.08] pt-[30px]">
                <div className="flex flex-col gap-1.5">
                  <span className="font-display text-[34px] font-semibold tracking-[-0.03em] text-[#FAF0DA]">
                    0 B
                  </span>
                  <span className="text-[14px] text-[#A1A1AA]">retenido en servidor</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-display text-[34px] font-semibold tracking-[-0.03em] text-[#FAF0DA]">
                    {totalModels}+
                  </span>
                  <span className="text-[14px] text-[#A1A1AA]">modelos disponibles</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-display text-[34px] font-semibold tracking-[-0.03em] text-[#FAF0DA]">
                    $0
                  </span>
                  <span className="text-[14px] text-[#A1A1AA]">para empezar con FLUX</span>
                </div>
              </div>
            </div>

            {/* Right Product Mockup with Real Project Image */}
            <div className="relative min-w-0 flex-[1_1_520px]">
              <div className="absolute -top-5 right-6 z-20 flex items-center gap-2 rounded-[12px] border border-[#DEC08A]/40 bg-[#12141C] px-3.5 py-[9px] font-mono text-[12px] text-[#FAF0DA] shadow-[0_12px_30px_rgba(0,0,0,0.8)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DEC08A]" />
                Seed 849201 · 28 steps
              </div>

              <div className="cyber-panel-gold relative overflow-hidden rounded-[28px]">
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0B0D12] px-[22px] py-4">
                  <span className="font-mono text-[12px] tracking-[0.1em] text-[#DEC08A]">
                    /chat · AGENTE
                  </span>
                  <span className="inline-flex items-center gap-2 font-mono text-[12px] text-[#6EE7B7]">
                    <span className="h-[7px] w-[7px] animate-pulse rounded-full bg-[#34D399]" />
                    LOCAL-FIRST
                  </span>
                </div>

                <div className="flex flex-col gap-[18px] p-6">
                  <div className="max-w-[86%] self-end rounded-[20px_20px_6px_20px] bg-[#181B22] px-[18px] py-3.5 text-[15px] leading-[1.55] text-[#F5F2EB]">
                    Genera un santuario brutalista de obsidiana emergiendo sobre agua negra con luz
                    dorada interior, 35 mm.
                  </div>

                  <div className="inline-flex items-center gap-2 self-start rounded-[10px] border border-[#D6B47C]/25 bg-[#D6B47C]/[0.08] px-3 py-[7px] font-mono text-[12px] text-[#DEC08A]">
                    generate_image · FLUX · 16:9
                  </div>

                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-white/[0.08] bg-[#050507]">
                    <Image
                      src="/showcase/sanctuary.jpg"
                      alt="Santuario brutalista de obsidiana sobre agua oscura generado en UnboundAI"
                      fill
                      sizes="(max-width: 1024px) 100vw, 560px"
                      priority
                      className="object-cover"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 text-[13px] text-[#A1A1AA]">
                    <span>Renderizado en el hilo · guardado en tu galería local</span>
                    <Link
                      href="/chat?tab=images"
                      className="font-medium text-[#DEC08A] hover:text-[#FAF0DA]"
                    >
                      Descargar PNG
                    </Link>
                  </div>

                  <Link
                    href="/chat"
                    className="flex items-center justify-between gap-3 rounded-[18px] border border-white/[0.1] bg-[#12141A] py-3 pl-[18px] pr-3 transition-colors hover:border-white/20"
                  >
                    <span className="text-[15px] text-[#8B8B95]">
                      Describe lo que quieres crear…
                    </span>
                    <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[12px] bg-[#D6B47C] text-[#050507]">
                      <ArrowUp className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* COMPATIBLE STRIP (Solid sculpted cyber bar, no section lines) */}
        <section className="relative z-10 mx-auto max-w-[1280px] px-5 py-6 sm:px-8">
          <div className="cyber-panel flex flex-wrap items-center justify-between gap-x-10 gap-y-4 rounded-[22px] px-7 py-5">
            <span className="inline-flex items-center gap-2.5 font-mono text-[12px] uppercase tracking-[0.14em] text-[#DEC08A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DEC08A]" />
              Conecta con
            </span>
            <div className="flex flex-wrap items-center gap-x-10 gap-y-3">
              {PROVIDERS.map((name) => (
                <span
                  key={name}
                  className="font-mono text-[15px] font-medium text-[#E4E4E7] transition-colors hover:text-[#FAF0DA]"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* PRODUCTO / BENTO DE CUATRO ESTUDIOS */}
        <section
          id="producto"
          className="relative z-10 mx-auto flex max-w-[1280px] flex-col gap-14 px-5 pb-10 pt-[120px] sm:px-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-24 h-[460px] w-[780px] -translate-x-1/2 rounded-full blur-[140px]"
            style={{
              background:
                'radial-gradient(ellipse, rgba(214, 180, 124, 0.11) 0%, rgba(124, 92, 44, 0.04) 50%, transparent 72%)',
            }}
          />
          <div className="flex max-w-[720px] flex-col gap-[18px]">
            <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#DEC08A]">
              Producto
            </span>
            <h2 className="font-display text-[clamp(36px,4.6vw,64px)] font-semibold leading-[1.02] tracking-[-0.03em] [text-wrap:balance]">
              Un espacio. Cuatro estudios.
            </h2>
            <p className="text-[19px] leading-[1.6] text-[#B4B4BC]">
              Chat, imágenes, video y voz comparten el mismo hilo, el mismo historial local y los
              mismos controles.
            </p>
          </div>

          <div className="flex flex-wrap gap-6">
            {/* Imagen (7 cols) con 4 imágenes reales */}
            <article className="cyber-panel flex min-w-0 flex-[7_1_560px] flex-col gap-7 overflow-hidden rounded-[32px] p-9 transition-all duration-200 hover:border-[#DEC08A]/35">
              <div className="flex max-w-[520px] flex-col gap-3">
                <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#8B8B95]">
                  Imágenes
                </span>
                <h3 className="font-display text-[34px] font-semibold tracking-[-0.025em]">
                  Studio de imágenes
                </h3>
                <p className="text-[17px] leading-[1.6] text-[#B4B4BC]">
                  Presets de estilo, seed fija, variaciones en un clic y upscale 2× local, con Safe
                  Mode a tu control.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                {STYLE_CARDS.map((card) => (
                  <div
                    key={card.label}
                    className="group relative aspect-[3/4] overflow-hidden rounded-[18px] border border-white/[0.08] bg-[#0B0D11]"
                  >
                    <Image
                      src={card.src}
                      alt={card.alt}
                      fill
                      sizes="(max-width: 640px) 45vw, 180px"
                      className={`object-cover transition-transform duration-500 group-hover:scale-105 ${card.imgClass}`}
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 to-transparent" />
                    <span
                      className="absolute bottom-3 left-3 font-mono text-[12px] font-medium"
                      style={{ color: card.labelColor }}
                    >
                      {card.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/[0.12] px-3 py-1.5 font-mono text-[12px] text-[#C9C9D0]">
                    28 steps
                  </span>
                  <span className="rounded-full border border-white/[0.12] px-3 py-1.5 font-mono text-[12px] text-[#C9C9D0]">
                    Seed 849201
                  </span>
                  <span className="rounded-full border border-white/[0.12] px-3 py-1.5 font-mono text-[12px] text-[#C9C9D0]">
                    Upscale 2×
                  </span>
                </div>
                <Link
                  href="/chat?tab=images"
                  className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#DEC08A] transition-colors hover:text-[#FAF0DA]"
                >
                  <span>Abrir Studio</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>

            {/* Video (5 cols) con video real en loop */}
            <article className="cyber-panel flex min-w-0 flex-[5_1_400px] flex-col gap-7 overflow-hidden rounded-[32px] p-9 transition-all duration-200 hover:border-[#DEC08A]/35">
              <div className="flex flex-col gap-3">
                <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#8B8B95]">
                  Video
                </span>
                <h3 className="font-display text-[34px] font-semibold tracking-[-0.025em]">
                  Video Studio
                </h3>
                <p className="text-[17px] leading-[1.6] text-[#B4B4BC]">
                  De texto o de una imagen a video, con duración y formato a tu medida.
                </p>
              </div>

              <div className="relative aspect-video overflow-hidden rounded-[18px] border border-white/[0.1] bg-[#050507]">
                <video
                  src="/background/hero-optimized.mp4"
                  poster="/background/hero-poster.jpg"
                  autoPlay
                  loop
                  muted
                  playsInline
                  aria-label="Vista previa en bucle de generación de video IA"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#050507]/70 px-3 py-1 font-mono text-[11px] text-[#FAF0DA] backdrop-blur">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#DEC08A]" />
                  LOOP · MP4
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <div className="h-1.5 overflow-hidden rounded-[3px] bg-white/10">
                  <div className="h-1.5 w-[44%] rounded-[3px] bg-[#DEC08A]" />
                </div>
                <div className="flex justify-between font-mono text-[12px] text-[#A1A1AA]">
                  <span>0:03</span>
                  <span>8 s · 16:9</span>
                </div>
              </div>

              <Link
                href="/chat?tab=video"
                className="mt-auto inline-flex items-center gap-2 text-[15px] font-semibold text-[#DEC08A] transition-colors hover:text-[#FAF0DA]"
              >
                <span>Abrir Video</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>

            {/* Voz (5 cols) */}
            <article className="cyber-panel flex min-w-0 flex-[5_1_400px] flex-col gap-7 overflow-hidden rounded-[32px] p-9 transition-all duration-200 hover:border-[#DEC08A]/35">
              <div className="flex flex-col gap-3">
                <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#8B8B95]">
                  Voz
                </span>
                <h3 className="font-display text-[34px] font-semibold tracking-[-0.025em]">
                  Voz nativa
                </h3>
                <p className="text-[17px] leading-[1.6] text-[#B4B4BC]">
                  Dicta tus prompts y escucha las respuestas. Navega todo tu historial con el atajo
                  Ctrl K.
                </p>
              </div>

              <div
                aria-hidden="true"
                className="flex h-[84px] items-center justify-between gap-[3px] px-1"
              >
                {WAVEFORM_BARS.map((bar, idx) => (
                  <span
                    key={idx}
                    className="animate-wave-bar max-w-[6px] flex-1 rounded-[3px] bg-gradient-to-t from-[#7C5C2C] via-[#DEC08A] to-[#FAF0DA]"
                    style={{
                      height: `${bar.h}px`,
                      opacity: bar.o,
                      animationDelay: `${(idx % 11) * 85}ms`,
                      animationDuration: `${780 + (idx % 5) * 140}ms`,
                    }}
                  />
                ))}
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2.5 rounded-[12px] border border-white/10 bg-white/[0.04] px-3.5 py-[9px] font-mono text-[12px] text-[#D4D4D8]">
                  Ctrl + K
                </span>
                <Link
                  href="/chat?tab=audio"
                  className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#DEC08A] transition-colors hover:text-[#FAF0DA]"
                >
                  <span>Abrir Audio</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>

            {/* Minds (7 cols) conectados a STARTER_CHARACTERS reales */}
            <article className="cyber-panel flex min-w-0 flex-[7_1_560px] flex-col gap-7 overflow-hidden rounded-[32px] p-9 transition-all duration-200 hover:border-[#DEC08A]/35">
              <div className="flex max-w-[520px] flex-col gap-3">
                <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#8B8B95]">
                  Personajes
                </span>
                <h3 className="font-display text-[34px] font-semibold tracking-[-0.025em]">
                  Minds
                </h3>
                <p className="text-[17px] leading-[1.6] text-[#B4B4BC]">
                  Asistentes con system prompt, temperatura y avatar propios. Exporta e importa
                  fichas JSON.
                </p>
              </div>

              <div className="flex flex-wrap gap-3.5">
                {featuredMinds.map((mind, idx) => (
                  <div
                    key={mind.id}
                    className="flex min-w-0 flex-[1_1_180px] flex-col gap-3.5 rounded-[20px] border border-white/[0.07] bg-[#14161C] p-[18px]"
                  >
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-full text-[19px] text-[#08080A]"
                      style={{ background: MIND_GRADIENTS[idx % MIND_GRADIENTS.length] }}
                    >
                      {mind.avatarEmoji || mind.name[0]}
                    </span>
                    <div className="flex flex-col gap-1">
                      <span className="text-[16px] font-semibold text-[#F5F2EB]">{mind.name}</span>
                      <span className="text-[14px] text-[#A1A1AA]">
                        {mind.category ?? 'Especialista'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                href="/chat?tab=characters"
                className="mt-auto inline-flex items-center gap-2 text-[15px] font-semibold text-[#DEC08A] transition-colors hover:text-[#FAF0DA]"
              >
                <span>Explorar Minds</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          </div>
        </section>

        {/* PRIVACIDAD (Sin bordes duros: fundido continuo con aura esmeralda/violeta) */}
        <section id="privacidad" className="relative z-10 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-16 h-[460px] w-[580px] rounded-full blur-[150px]"
            style={{
              background:
                'radial-gradient(circle, rgba(52, 211, 153, 0.11) 0%, transparent 70%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 bottom-12 h-[420px] w-[520px] rounded-full blur-[150px]"
            style={{
              background:
                'radial-gradient(circle, rgba(167, 139, 250, 0.1) 0%, transparent 70%)',
            }}
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 240"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-[220px] w-full -translate-y-1/2 opacity-[0.1]"
          >
            <path
              d="M0 120 Q 360 35 720 120 T 1440 120"
              fill="none"
              stroke="#34D399"
              strokeWidth="1.2"
            />
            <path
              d="M0 145 Q 360 65 720 145 T 1440 145"
              fill="none"
              stroke="#DEC08A"
              strokeWidth="1"
            />
          </svg>
          <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col gap-14 px-5 py-[110px] sm:px-8">
            <div className="flex max-w-[760px] flex-col gap-[18px]">
              <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#6EE7B7]">
                Privacidad
              </span>
              <h2 className="font-display text-[clamp(36px,4.6vw,64px)] font-semibold leading-[1.02] tracking-[-0.03em] [text-wrap:balance]">
                Sin base de datos de prompts.
              </h2>
              <p className="text-[19px] leading-[1.6] text-[#B4B4BC]">
                Cada petición cruza un puente en memoria que no escribe logs ni guarda nada. Tus
                conversaciones, personajes y creaciones viven solo en tu dispositivo.
              </p>
            </div>

            <div className="flex flex-wrap items-stretch gap-4">
              <div className="cyber-panel-gold flex min-w-0 flex-[1_1_250px] flex-col gap-4 rounded-[26px] p-7">
                <span className="font-mono text-[12px] tracking-[0.12em] text-[#DEC08A]">
                  NODO 01
                </span>
                <div>
                  <h3 className="font-display text-[26px] font-semibold tracking-[-0.02em]">
                    Tu dispositivo
                  </h3>
                  <div className="mt-1.5 text-[15px] text-[#A1A1AA]">IndexedDB local</div>
                </div>
                <ul className="flex flex-col gap-2.5 text-[15px] text-[#D4D4D8]">
                  <li>Historial y galería local</li>
                  <li>Minds y presets privados</li>
                  <li>Claves BYOK en el cliente</li>
                  <li>Borrado total en 1 clic</li>
                </ul>
              </div>

              <div className="hidden flex-[0_0_56px] flex-col items-center justify-center gap-2.5 md:flex">
                <span className="font-mono text-[12px] text-[#DEC08A]">TLS 1.3</span>
                <div className="relative h-px w-[52px] bg-[#DEC08A]/35">
                  <span className="animate-ub-travel absolute -top-[3px] left-0 h-[7px] w-[7px] rounded-full bg-[#FAF0DA] shadow-[0_0_10px_#DEC08A]" />
                </div>
              </div>

              <div className="cyber-panel flex min-w-0 flex-[1_1_250px] flex-col gap-4 rounded-[26px] p-7">
                <span className="font-mono text-[12px] tracking-[0.12em] text-[#6EE7B7]">
                  NODO 02
                </span>
                <div>
                  <h3 className="font-display text-[26px] font-semibold tracking-[-0.02em]">
                    Puente stateless
                  </h3>
                  <div className="mt-1.5 text-[15px] text-[#A1A1AA]">0 KB de log, sin memoria</div>
                </div>
                <ul className="flex flex-col gap-2.5 text-[15px] text-[#D4D4D8]">
                  <li>Cero retención en disco</li>
                  <li>Anonimiza cabeceras HTTP</li>
                  <li>Rate limit y anti-SSRF</li>
                  <li>Streaming SSE directo</li>
                </ul>
              </div>

              <div className="hidden flex-[0_0_56px] flex-col items-center justify-center gap-2.5 md:flex">
                <span className="font-mono text-[12px] text-[#6EE7B7]">SSE</span>
                <div className="relative h-px w-[52px] bg-[#34D399]/35">
                  <span className="animate-ub-travel-delayed absolute -top-[3px] left-0 h-[7px] w-[7px] rounded-full bg-[#6EE7B7] shadow-[0_0_10px_#34D399]" />
                </div>
              </div>

              <div className="cyber-panel flex min-w-0 flex-[1_1_250px] flex-col gap-4 rounded-[26px] p-7">
                <span className="font-mono text-[12px] tracking-[0.12em] text-[#C4B5FD]">
                  NODO 03
                </span>
                <div>
                  <h3 className="font-display text-[26px] font-semibold tracking-[-0.02em]">
                    Inferencia IA
                  </h3>
                  <div className="mt-1.5 text-[15px] text-[#A1A1AA]">Directo al modelo</div>
                </div>
                <ul className="flex flex-col gap-2.5 text-[15px] text-[#D4D4D8]">
                  <li>Venice privado / E2EE</li>
                  <li>OpenRouter (:free)</li>
                  <li>RunPod, vLLM u Ollama</li>
                  <li>Sin moderador extra</li>
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              <div className="flex-[1_1_220px] rounded-[20px] border border-[#34D399]/30 bg-[#0B1412] px-7 py-6 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)]">
                <div className="font-mono text-[12px] tracking-[0.1em] text-[#6EE7B7]">
                  BASE DE DATOS
                </div>
                <div className="mt-2.5 font-display text-[28px] font-semibold tracking-[-0.02em]">
                  0 KB en servidor
                </div>
              </div>
              <div className="flex-[1_1_220px] rounded-[20px] border border-[#34D399]/30 bg-[#0B1412] px-7 py-6 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)]">
                <div className="font-mono text-[12px] tracking-[0.1em] text-[#6EE7B7]">
                  PERSISTENCIA
                </div>
                <div className="mt-2.5 font-display text-[28px] font-semibold tracking-[-0.02em]">
                  Solo tu navegador
                </div>
              </div>
              <div className="flex-[1_1_220px] rounded-[20px] border border-[#34D399]/30 bg-[#0B1412] px-7 py-6 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)]">
                <div className="font-mono text-[12px] tracking-[0.1em] text-[#6EE7B7]">
                  TELEMETRÍA
                </div>
                <div className="mt-2.5 font-display text-[28px] font-semibold tracking-[-0.02em]">
                  Desactivada
                </div>
              </div>
              <div className="flex-[1_1_220px] rounded-[20px] border border-[#A78BFA]/35 bg-[#120F1C] px-7 py-6 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)]">
                <div className="font-mono text-[12px] tracking-[0.1em] text-[#C4B5FD]">
                  MODO INCÓGNITO
                </div>
                <div className="mt-2.5 font-display text-[28px] font-semibold tracking-[-0.02em]">
                  Sesión solo en RAM
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MODELOS (Conectado al catálogo real de la app) */}
        <section
          id="modelos"
          className="relative z-10 mx-auto flex max-w-[1280px] flex-col gap-11 px-5 py-[120px] sm:px-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-20 h-[420px] w-[520px] rounded-full blur-[130px]"
            style={{
              background:
                'radial-gradient(circle, rgba(214, 180, 124, 0.1) 0%, transparent 70%)',
            }}
          />
          <div className="flex max-w-[760px] flex-col gap-[18px]">
            <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#DEC08A]">
              Modelos
            </span>
            <h2 className="font-display text-[clamp(36px,4.6vw,64px)] font-semibold leading-[1.02] tracking-[-0.03em] [text-wrap:balance]">
              Cada modelo, con su costo real.
            </h2>
            <p className="text-[19px] leading-[1.6] text-[#B4B4BC]">
              Filtra por modalidad y elige entre opciones gratuitas o con tu propia clave. Cada
              tarjeta indica costo, política de contenido y nivel de privacidad.
            </p>
          </div>

          <LandingModelsSection />
        </section>

        {/* PREGUNTAS (Continuo sin línea divisoria) */}
        <section id="preguntas" className="relative z-10 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[-6%] top-12 h-[420px] w-[520px] rounded-full blur-[150px]"
            style={{
              background:
                'radial-gradient(circle, rgba(214, 180, 124, 0.09) 0%, transparent 70%)',
            }}
          />
          <div className="mx-auto flex max-w-[1280px] flex-wrap gap-16 px-5 py-[120px] sm:px-8">
            <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-[18px] self-start lg:sticky lg:top-28">
              <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#DEC08A]">
                Preguntas
              </span>
              <h2 className="font-display text-[clamp(34px,4vw,54px)] font-semibold leading-[1.04] tracking-[-0.03em] [text-wrap:balance]">
                Respuestas claras, sin letra pequeña.
              </h2>
            </div>

            <div className="flex min-w-0 flex-[2_1_520px] flex-col">
              {FAQS.map((item, idx) => (
                <div
                  key={item.q}
                  className={`border-t border-white/[0.08] py-7 ${
                    idx === FAQS.length - 1 ? 'border-b border-white/[0.08]' : ''
                  }`}
                >
                  <h3 className="mb-2.5 font-display text-[22px] font-semibold tracking-[-0.02em] text-[#F5F2EB]">
                    {item.q}
                  </h3>
                  <p className="text-[16px] leading-[1.7] text-[#B4B4BC]">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="relative z-10 mx-auto max-w-[1280px] px-5 pb-[100px] pt-[120px] sm:px-8">
          <div className="cyber-panel-gold relative flex flex-col items-center gap-[30px] overflow-hidden rounded-[40px] px-6 py-[72px] text-center sm:px-12">
            <svg
              aria-hidden="true"
              viewBox="0 0 800 320"
              className="pointer-events-none absolute left-1/2 top-0 h-[320px] w-[800px] -translate-x-1/2 opacity-[0.12]"
            >
              <circle cx="400" cy="0" r="180" fill="none" stroke="#DEC08A" strokeWidth="1" />
              <circle cx="400" cy="0" r="280" fill="none" stroke="#DEC08A" strokeWidth="0.8" />
              <circle cx="400" cy="0" r="380" fill="none" stroke="#FAF0DA" strokeWidth="0.6" />
            </svg>
            <h2 className="max-w-[760px] font-display text-[clamp(36px,5vw,68px)] font-semibold leading-[1.02] tracking-[-0.03em] [text-wrap:balance]">
              Tu estudio privado, listo en 3 segundos.
            </h2>
            <p className="max-w-[560px] text-[19px] leading-[1.6] text-[#B4B4BC]">
              Escribe tu primer prompt aquí mismo y entra directo al chat agéntico con generador de
              imágenes y búsqueda privada.
            </p>
            <FinalPromptCta />
            <div className="flex flex-wrap justify-center gap-x-7 gap-y-3 text-[14px] text-[#A1A1AA]">
              <span>Sin registro obligatorio</span>
              <span>FLUX y OpenRouter a $0</span>
              <span>100% local-first</span>
            </div>
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}
