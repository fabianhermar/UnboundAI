import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { MarketingLayout } from '@/components/site/MarketingLayout';
import { LandingModelsSection } from '@/components/landing/LandingModelsSection';
import { LandingAmbientBackdrop } from '@/components/landing/LandingAmbientBackdrop';
import { FinalPromptCta } from '@/components/landing/FinalPromptCta';
import { STARTER_CHARACTERS } from '@/data/starter-minds';
import { withBasePath } from '@/lib/base-path';
import { ALL_MODELS } from '@/shared/models';

const PROVIDERS = ['Venice', 'OpenRouter', 'RunPod', 'vLLM', 'Ollama', 'FLUX'] as const;

const WAVEFORM_BARS = Array.from({ length: 44 }, (_, i) => ({
  h: Math.round(12 + 60 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21))),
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
      <div className="relative overflow-hidden bg-[#06070A] text-[#F5F2EB]">
        {/* Restrained floating dust motes & grain */}
        <LandingAmbientBackdrop />

        {/* HERO */}
        <section id="top" className="relative z-10 overflow-hidden">
          <div
            aria-hidden="true"
            className="cyber-grid-horizon pointer-events-none absolute inset-0"
          />

          <div className="relative z-10 mx-auto max-w-[1280px] px-6 pb-24 pt-12 sm:px-8 lg:pb-28 lg:pt-16">
            <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
              {/* Left Column */}
              <div className="flex flex-col gap-8 lg:col-span-5">
                <div className="inline-flex items-center gap-2.5 self-start rounded-full border border-[#34D399]/35 bg-[#34D399]/12 px-4 py-2">
                  <span className="h-2 w-2 rounded-full bg-[#34D399]" aria-hidden="true" />
                  <span className="font-mono text-[13px] font-medium uppercase tracking-[0.1em] text-[#6EE7B7]">
                    0 B retenido en servidor
                  </span>
                </div>

                <h1 className="font-display text-5xl font-bold leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-[74px] xl:text-[82px]">
                  <span className="block text-[#F5F2EB]">Tus ideas,</span>
                  <span className="block text-[#DEC08A]">sin restricciones.</span>
                </h1>

                <p className="max-w-[500px] text-[18px] leading-[1.65] text-[#C4C4CC] sm:text-[19px]">
                  Chat agéntico, imágenes, video y voz en un solo espacio privado. Tu historial
                  vive en tu navegador, jamás en nuestros servidores.
                </p>

                <div className="flex flex-wrap gap-3.5">
                  <Link
                    href="/chat"
                    className="inline-flex min-h-[54px] items-center gap-2.5 rounded-xl bg-[#D6B47C] px-7 py-3.5 text-[16px] font-semibold text-[#050507] transition-colors hover:bg-[#DEC08A]"
                  >
                    <span>Entrar al workspace</span>
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/chat?tab=images"
                    className="inline-flex min-h-[54px] items-center gap-2.5 rounded-xl border border-white/[0.18] bg-[#11141C] px-7 py-3.5 text-[16px] font-medium text-[#F5F2EB] transition-colors hover:border-[#DEC08A]/50 hover:text-[#FAF0DA]"
                  >
                    Explorar Studio
                  </Link>
                </div>

                {/* Framed Precision Metrics */}
                <div className="grid grid-cols-3 gap-3 pt-2">
                  <div className="cyber-panel rounded-xl px-4 py-4">
                    <span className="block font-display text-[30px] font-bold leading-none tracking-[-0.03em] text-[#FAF0DA] sm:text-[34px]">
                      0 B
                    </span>
                    <span className="mt-2 block text-[13px] text-[#A1A1AA]">en servidor</span>
                  </div>
                  <div className="cyber-panel rounded-xl px-4 py-4">
                    <span className="block font-display text-[30px] font-bold leading-none tracking-[-0.03em] text-[#FAF0DA] sm:text-[34px]">
                      {totalModels}+
                    </span>
                    <span className="mt-2 block text-[13px] text-[#A1A1AA]">modelos IA</span>
                  </div>
                  <div className="cyber-panel rounded-xl px-4 py-4">
                    <span className="block font-display text-[30px] font-bold leading-none tracking-[-0.03em] text-[#FAF0DA] sm:text-[34px]">
                      $0
                    </span>
                    <span className="mt-2 block text-[13px] text-[#A1A1AA]">inicio FLUX</span>
                  </div>
                </div>
              </div>

              {/* Right Sculpted Console Mockup */}
              <div className="relative lg:col-span-7">
                <div className="cyber-panel-gold overflow-hidden rounded-2xl">
                  <div className="flex items-center justify-between gap-3 border-b border-white/[0.1] bg-[#0B0D14] px-6 py-4">
                    <span className="font-mono text-[13px] font-medium tracking-[0.08em] text-[#DEC08A]">
                      /chat · AGENTE · SEED 849201
                    </span>
                    <span className="inline-flex items-center gap-2 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-[#6EE7B7]">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-[#34D399]" />
                      Local-first
                    </span>
                  </div>

                  <div className="flex flex-col gap-5 p-6 sm:p-7">
                    <div className="max-w-[88%] self-end rounded-2xl rounded-br-md border border-white/[0.12] bg-[#191D29] px-5 py-3.5 text-[15px] leading-[1.6] text-[#F5F2EB]">
                      Genera un monolito brutalista de obsidiana sobre agua volcánica atravesado por
                      un haz vertical de luz champán, formato medio 35 mm.
                    </div>

                    <div className="inline-flex items-center gap-2 self-start rounded-lg border border-[#DEC08A]/35 bg-[#DEC08A]/12 px-3.5 py-1.5 font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-[#FAF0DA]">
                      generate_image · FLUX · 16:9 · 28 steps
                    </div>

                    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/[0.14] bg-[#050507]">
                      <Image
                        src={withBasePath('/landing/hero-monolith.jpg')}
                        alt="Monolito brutalista de obsidiana sobre agua oscura iluminado por luz dorada"
                        fill
                        sizes="(max-width: 1024px) 100vw, 720px"
                        priority
                        className="object-cover"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#A1A1AA]">
                      <span>Renderizado en el hilo · guardado en tu galería local</span>
                      <Link
                        href="/chat?tab=images"
                        className="font-semibold text-[#DEC08A] hover:text-[#FAF0DA]"
                      >
                        Descargar PNG →
                      </Link>
                    </div>

                    <Link
                      href="/chat"
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.15] bg-[#0B0D14] py-3 pl-5 pr-3 transition-colors hover:border-[#DEC08A]/50"
                    >
                      <span className="text-[15px] text-[#9A9AA6]">
                        Describe lo que quieres crear…
                      </span>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#D6B47C] text-[#050507]">
                        <ArrowUp className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Framed Compatible Providers Bar */}
            <div className="cyber-panel mt-16 flex flex-wrap items-center justify-between gap-x-10 gap-y-4 rounded-2xl px-7 py-5">
              <span className="inline-flex items-center gap-2.5 font-mono text-[13px] font-semibold uppercase tracking-[0.14em] text-[#DEC08A]">
                <span className="h-2 w-2 rounded-full bg-[#DEC08A]" />
                Compatible con
              </span>
              <div className="flex flex-wrap items-center gap-x-9 gap-y-3">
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
          </div>
        </section>

        {/* PRODUCTO / CUATRO ESTUDIOS */}
        <section
          id="producto"
          className="relative z-10 py-24 sm:py-32"
          style={{
            background:
              'radial-gradient(ellipse 80% 50% at 50% 50%, rgba(214, 180, 124, 0.06), transparent 75%)',
          }}
        >
          <div className="mx-auto flex max-w-[1280px] flex-col gap-14 px-6 sm:px-8">
            <div className="flex max-w-[760px] flex-col gap-5">
              <span className="font-mono text-[13px] font-semibold uppercase tracking-[0.16em] text-[#DEC08A]">
                01 // Módulos integrados
              </span>
              <h2 className="font-display text-4xl font-bold leading-[1.04] tracking-[-0.03em] sm:text-5xl lg:text-[58px]">
                Un espacio. Cuatro estudios.
              </h2>
              <p className="text-[18px] leading-[1.65] text-[#C4C4CC] sm:text-[19px]">
                Chat, imágenes, video y voz comparten el mismo hilo, el mismo historial local y los
                mismos controles de precisión.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* 01 Imagen (7 cols) */}
              <article className="cyber-panel flex flex-col gap-7 rounded-2xl p-7 sm:p-9 lg:col-span-7">
                <div className="flex max-w-[540px] flex-col gap-3">
                  <span className="font-mono text-[13px] font-semibold uppercase tracking-[0.14em] text-[#DEC08A]">
                    01 / Imagen
                  </span>
                  <h3 className="font-display text-2xl font-bold tracking-[-0.02em] sm:text-[32px]">
                    Studio de imágenes
                  </h3>
                  <p className="text-[16px] leading-[1.65] text-[#C4C4CC]">
                    Presets de estilo, seed fija, variaciones en un clic y upscale 2× local, con
                    Safe Mode a tu control.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                  {STYLE_CARDS.map((card) => (
                    <div
                      key={card.label}
                      className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-white/[0.14] bg-[#07080B]"
                    >
                      <Image
                        src={withBasePath(card.src)}
                        alt={card.alt}
                        fill
                        sizes="(max-width: 640px) 45vw, 180px"
                        className={`object-cover transition-transform duration-500 group-hover:scale-105 ${card.imgClass}`}
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/85 to-transparent" />
                      <span
                        className="absolute bottom-3 left-3 font-mono text-[12px] font-semibold uppercase tracking-[0.06em]"
                        style={{ color: card.labelColor }}
                      >
                        {card.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.1] pt-5">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-lg border border-white/[0.14] bg-[#0B0D14] px-3 py-1.5 font-mono text-[12px] text-[#D4D4D8]">
                      28 steps
                    </span>
                    <span className="rounded-lg border border-white/[0.14] bg-[#0B0D14] px-3 py-1.5 font-mono text-[12px] text-[#D4D4D8]">
                      Seed 849201
                    </span>
                    <span className="rounded-lg border border-white/[0.14] bg-[#0B0D14] px-3 py-1.5 font-mono text-[12px] text-[#D4D4D8]">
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

              {/* 02 Video (5 cols) */}
              <article className="cyber-panel flex flex-col gap-7 rounded-2xl p-7 sm:p-9 lg:col-span-5">
                <div className="flex flex-col gap-3">
                  <span className="font-mono text-[13px] font-semibold uppercase tracking-[0.14em] text-[#DEC08A]">
                    02 / Video
                  </span>
                  <h3 className="font-display text-2xl font-bold tracking-[-0.02em] sm:text-[32px]">
                    Video Studio
                  </h3>
                  <p className="text-[16px] leading-[1.65] text-[#C4C4CC]">
                    De texto o de una imagen a video, con duración y formato a tu medida.
                  </p>
                </div>

                <div className="relative aspect-video overflow-hidden rounded-xl border border-white/[0.14] bg-[#050507]">
                  <video
                    src={withBasePath('/background/hero-optimized.mp4')}
                    poster={withBasePath('/background/hero-poster.jpg')}
                    autoPlay
                    loop
                    muted
                    playsInline
                    aria-label="Vista previa en bucle de generación de video IA"
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#050507]/85 px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#FAF0DA]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#FB7185]" />
                    REC · 24FPS · 16:9
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                    <div className="h-1.5 w-[44%] rounded-full bg-[#DEC08A]" />
                  </div>
                  <div className="flex justify-between font-mono text-[12px] text-[#A1A1AA]">
                    <span>00:03</span>
                    <span>8 s · MP4</span>
                  </div>
                </div>

                <div className="mt-auto border-t border-white/[0.1] pt-5">
                  <Link
                    href="/chat?tab=video"
                    className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#DEC08A] transition-colors hover:text-[#FAF0DA]"
                  >
                    <span>Abrir Video</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>

              {/* 03 Voz (5 cols) */}
              <article className="cyber-panel flex flex-col gap-7 rounded-2xl p-7 sm:p-9 lg:col-span-5">
                <div className="flex flex-col gap-3">
                  <span className="font-mono text-[13px] font-semibold uppercase tracking-[0.14em] text-[#DEC08A]">
                    03 / Voz
                  </span>
                  <h3 className="font-display text-2xl font-bold tracking-[-0.02em] sm:text-[32px]">
                    Voz nativa
                  </h3>
                  <p className="text-[16px] leading-[1.65] text-[#C4C4CC]">
                    Dicta tus prompts y escucha las respuestas. Navega todo tu historial con el
                    atajo Ctrl K.
                  </p>
                </div>

                <div
                  aria-hidden="true"
                  className="flex h-[104px] items-center justify-between gap-[3px] rounded-xl border border-white/[0.12] bg-[#0B0D14] px-5"
                >
                  {WAVEFORM_BARS.map((bar, idx) => (
                    <span
                      key={idx}
                      className="animate-wave-bar max-w-[5px] flex-1 rounded-full bg-gradient-to-t from-[#7C5C2C] via-[#DEC08A] to-[#FAF0DA]"
                      style={{
                        height: `${bar.h}px`,
                        opacity: bar.o,
                        animationDelay: `${(idx % 11) * 85}ms`,
                        animationDuration: `${780 + (idx % 5) * 140}ms`,
                      }}
                    />
                  ))}
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.1] pt-5">
                  <span className="inline-flex items-center rounded-lg border border-white/[0.16] bg-[#0B0D14] px-3.5 py-1.5 font-mono text-[12px] font-medium text-[#E4E4E7]">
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

              {/* 04 Minds (7 cols) */}
              <article className="cyber-panel flex flex-col gap-7 rounded-2xl p-7 sm:p-9 lg:col-span-7">
                <div className="flex max-w-[540px] flex-col gap-3">
                  <span className="font-mono text-[13px] font-semibold uppercase tracking-[0.14em] text-[#DEC08A]">
                    04 / Personajes
                  </span>
                  <h3 className="font-display text-2xl font-bold tracking-[-0.02em] sm:text-[32px]">
                    Minds
                  </h3>
                  <p className="text-[16px] leading-[1.65] text-[#C4C4CC]">
                    Asistentes con system prompt, temperatura y avatar propios. Exporta e importa
                    fichas JSON.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {featuredMinds.map((mind, idx) => (
                    <div
                      key={mind.id}
                      className="flex flex-col gap-3.5 rounded-xl border border-white/[0.12] bg-[#0B0D14] p-5"
                    >
                      <span
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-[20px] text-[#08080A]"
                        style={{ background: MIND_GRADIENTS[idx % MIND_GRADIENTS.length] }}
                      >
                        {mind.avatarEmoji || mind.name[0]}
                      </span>
                      <div className="flex flex-col gap-1">
                        <span className="text-[16px] font-semibold text-[#F5F2EB]">
                          {mind.name}
                        </span>
                        <span className="text-[13px] text-[#A1A1AA]">
                          {mind.category ?? 'Especialista'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-auto border-t border-white/[0.1] pt-5">
                  <Link
                    href="/chat?tab=characters"
                    className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#DEC08A] transition-colors hover:text-[#FAF0DA]"
                  >
                    <span>Explorar Minds</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* PRIVACIDAD */}
        <section
          id="privacidad"
          className="relative z-10 py-24 sm:py-32"
          style={{
            background:
              'radial-gradient(ellipse 75% 55% at 50% 50%, rgba(52, 211, 153, 0.055), transparent 72%)',
          }}
        >
          <div className="mx-auto flex max-w-[1280px] flex-col gap-14 px-6 sm:px-8">
            <div className="flex max-w-[780px] flex-col gap-5">
              <span className="font-mono text-[13px] font-semibold uppercase tracking-[0.16em] text-[#6EE7B7]">
                02 // Arquitectura Zero-Log
              </span>
              <h2 className="font-display text-4xl font-bold leading-[1.04] tracking-[-0.03em] sm:text-5xl lg:text-[58px]">
                Sin base de datos de prompts.
              </h2>
              <p className="text-[18px] leading-[1.65] text-[#C4C4CC] sm:text-[19px]">
                Cada petición cruza un puente en memoria que no escribe logs ni guarda nada. Tus
                conversaciones, personajes y creaciones viven solo en tu dispositivo.
              </p>
            </div>

            <div className="flex flex-col items-stretch gap-5 lg:flex-row">
              <div className="cyber-panel-gold flex flex-1 flex-col gap-5 rounded-2xl p-7 sm:p-8">
                <span className="font-mono text-[13px] font-semibold tracking-[0.12em] text-[#DEC08A]">
                  NODO 01 · CLIENTE
                </span>
                <div>
                  <h3 className="font-display text-[26px] font-bold tracking-[-0.02em]">
                    Tu dispositivo
                  </h3>
                  <div className="mt-1 text-[15px] text-[#A1A1AA]">IndexedDB local</div>
                </div>
                <ul className="flex flex-col gap-2.5 text-[15px] text-[#E4E4E7]">
                  <li>• Historial y galería local</li>
                  <li>• Minds y presets privados</li>
                  <li>• Claves BYOK en el cliente</li>
                  <li>• Borrado total en 1 clic</li>
                </ul>
              </div>

              <div className="hidden flex-[0_0_64px] flex-col items-center justify-center gap-2.5 lg:flex">
                <span className="font-mono text-[12px] font-medium text-[#DEC08A]">TLS 1.3</span>
                <div className="relative h-px w-[56px] bg-[#DEC08A]/45">
                  <span className="animate-ub-travel absolute -top-[3px] left-0 h-[7px] w-[7px] rounded-full bg-[#FAF0DA]" />
                </div>
              </div>

              <div className="cyber-panel flex flex-1 flex-col gap-5 rounded-2xl p-7 sm:p-8">
                <span className="font-mono text-[13px] font-semibold tracking-[0.12em] text-[#6EE7B7]">
                  NODO 02 · PROXY
                </span>
                <div>
                  <h3 className="font-display text-[26px] font-bold tracking-[-0.02em]">
                    Puente stateless
                  </h3>
                  <div className="mt-1 text-[15px] text-[#A1A1AA]">0 KB de log, sin memoria</div>
                </div>
                <ul className="flex flex-col gap-2.5 text-[15px] text-[#E4E4E7]">
                  <li>• Cero retención en disco</li>
                  <li>• Anonimiza cabeceras HTTP</li>
                  <li>• Rate limit y anti-SSRF</li>
                  <li>• Streaming SSE directo</li>
                </ul>
              </div>

              <div className="hidden flex-[0_0_64px] flex-col items-center justify-center gap-2.5 lg:flex">
                <span className="font-mono text-[12px] font-medium text-[#6EE7B7]">SSE</span>
                <div className="relative h-px w-[56px] bg-[#34D399]/45">
                  <span className="animate-ub-travel-delayed absolute -top-[3px] left-0 h-[7px] w-[7px] rounded-full bg-[#6EE7B7]" />
                </div>
              </div>

              <div className="cyber-panel flex flex-1 flex-col gap-5 rounded-2xl p-7 sm:p-8">
                <span className="font-mono text-[13px] font-semibold tracking-[0.12em] text-[#C4B5FD]">
                  NODO 03 · MODELO
                </span>
                <div>
                  <h3 className="font-display text-[26px] font-bold tracking-[-0.02em]">
                    Inferencia IA
                  </h3>
                  <div className="mt-1 text-[15px] text-[#A1A1AA]">Directo al motor</div>
                </div>
                <ul className="flex flex-col gap-2.5 text-[15px] text-[#E4E4E7]">
                  <li>• Venice privado / E2EE</li>
                  <li>• OpenRouter (:free)</li>
                  <li>• RunPod, vLLM u Ollama</li>
                  <li>• Sin moderador extra</li>
                </ul>
              </div>
            </div>

            {/* 4 Distinct Framed Guarantee Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#34D399]/35 bg-[#0D1A17] p-6">
                <div className="font-mono text-[12px] font-semibold tracking-[0.1em] text-[#6EE7B7]">
                  BASE DE DATOS
                </div>
                <div className="mt-2.5 font-display text-[26px] font-bold tracking-[-0.02em] text-[#F5F2EB]">
                  0 KB en servidor
                </div>
              </div>
              <div className="rounded-2xl border border-[#34D399]/35 bg-[#0D1A17] p-6">
                <div className="font-mono text-[12px] font-semibold tracking-[0.1em] text-[#6EE7B7]">
                  PERSISTENCIA
                </div>
                <div className="mt-2.5 font-display text-[26px] font-bold tracking-[-0.02em] text-[#F5F2EB]">
                  Solo tu navegador
                </div>
              </div>
              <div className="rounded-2xl border border-[#34D399]/35 bg-[#0D1A17] p-6">
                <div className="font-mono text-[12px] font-semibold tracking-[0.1em] text-[#6EE7B7]">
                  TELEMETRÍA
                </div>
                <div className="mt-2.5 font-display text-[26px] font-bold tracking-[-0.02em] text-[#F5F2EB]">
                  Desactivada
                </div>
              </div>
              <div className="rounded-2xl border border-[#A78BFA]/40 bg-[#151124] p-6">
                <div className="font-mono text-[12px] font-semibold tracking-[0.1em] text-[#C4B5FD]">
                  MODO INCÓGNITO
                </div>
                <div className="mt-2.5 font-display text-[26px] font-bold tracking-[-0.02em] text-[#F5F2EB]">
                  Sesión solo en RAM
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MODELOS */}
        <section id="modelos" className="relative z-10 py-24 sm:py-32">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-12 px-6 sm:px-8">
            <div className="flex max-w-[780px] flex-col gap-5">
              <span className="font-mono text-[13px] font-semibold uppercase tracking-[0.16em] text-[#DEC08A]">
                03 // Catálogo real
              </span>
              <h2 className="font-display text-4xl font-bold leading-[1.04] tracking-[-0.03em] sm:text-5xl lg:text-[58px]">
                Cada modelo, con su costo real.
              </h2>
              <p className="text-[18px] leading-[1.65] text-[#C4C4CC] sm:text-[19px]">
                Filtra por modalidad y elige entre opciones gratuitas o con tu propia clave. Cada
                tarjeta indica costo, política de contenido y nivel de privacidad.
              </p>
            </div>

            <LandingModelsSection />
          </div>
        </section>

        {/* PREGUNTAS */}
        <section id="preguntas" className="relative z-10 py-24 sm:py-32">
          <div className="mx-auto grid max-w-[1280px] gap-12 px-6 sm:px-8 lg:grid-cols-12">
            <div className="flex flex-col gap-5 lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
              <span className="font-mono text-[13px] font-semibold uppercase tracking-[0.16em] text-[#DEC08A]">
                04 // Preguntas
              </span>
              <h2 className="font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
                Respuestas claras, sin letra pequeña.
              </h2>
              <p className="text-[16px] leading-[1.65] text-[#A1A1AA]">
                Todo lo que necesitas saber sobre privacidad, modelos gratuitos y uso con tus
                propias claves.
              </p>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-8">
              {FAQS.map((item, idx) => (
                <article key={item.q} className="cyber-panel rounded-2xl p-6 sm:p-7">
                  <div className="flex items-start gap-4">
                    <span className="mt-1 shrink-0 rounded-lg border border-[#DEC08A]/35 bg-[#DEC08A]/10 px-2.5 py-1 font-mono text-[12px] font-semibold text-[#DEC08A]">
                      0{idx + 1}
                    </span>
                    <div>
                      <h3 className="font-display text-[21px] font-semibold leading-snug tracking-[-0.015em] text-[#F5F2EB] sm:text-[23px]">
                        {item.q}
                      </h3>
                      <p className="mt-3 text-[16px] leading-[1.7] text-[#C4C4CC]">{item.a}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="relative z-10 pb-28 pt-12">
          <div className="mx-auto max-w-[1280px] px-6 sm:px-8">
            <div className="cyber-panel-gold flex flex-col items-center gap-8 rounded-3xl px-7 py-16 text-center sm:px-14 sm:py-20">
              <span className="font-mono text-[13px] font-semibold uppercase tracking-[0.16em] text-[#DEC08A]">
                Inicio inmediato · Sin registro
              </span>
              <h2 className="max-w-[780px] font-display text-4xl font-bold leading-[1.04] tracking-[-0.03em] sm:text-5xl lg:text-[62px]">
                Tu estudio privado, listo en 3 segundos.
              </h2>
              <p className="max-w-[580px] text-[18px] leading-[1.65] text-[#C4C4CC] sm:text-[19px]">
                Escribe tu primer prompt aquí mismo y entra directo al chat agéntico con generador
                de imágenes y búsqueda privada.
              </p>
              <FinalPromptCta />
              <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-[14px] font-medium text-[#A1A1AA]">
                <span>Sin registro obligatorio</span>
                <span>FLUX y OpenRouter a $0</span>
                <span>100% local-first</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}
