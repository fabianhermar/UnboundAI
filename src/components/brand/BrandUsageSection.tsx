'use client';

import { CheckCircle2, XCircle } from 'lucide-react';
import { UnboundLogo } from '../UnboundLogo';

export function BrandUsageSection() {
  return (
    <section id="uso" className="border-b border-white/[0.07] px-6 py-16 lg:px-12 lg:py-20">
      <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DEC08A]">
        02 // Anatomía, Área de Respeto &amp; Reglas de Uso
      </div>
      <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB]">
        Precisión geométrica, usos permitidos y prohibiciones.
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
        Cada elemento del emblema de UnboundAI responde a una intención arquitectónica precisa.
        Sigue estas directrices visuales para proteger la integridad y legibilidad de la marca en
        cualquier soporte digital o impreso.
      </p>

      {/* Row 1: Clear Space + Emblem Anatomy */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="unbound-bronze-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A]">
              Zona de exclusión mínima (1×)
            </div>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Conserva siempre un margen libre igual al ancho de la chispa central (1×) en los
              cuatro lados del emblema o lockup. Nunca acerques textos, bordes ni otros logotipos al
              arco orbital.
            </p>
          </div>

          <div className="my-6 flex items-center justify-center">
            <div className="relative rounded-xl border border-dashed border-[#DEC08A]/50 bg-black/40 p-8">
              <span className="absolute left-2 top-1.5 font-mono text-[9px] text-[#DEC08A]">1×</span>
              <span className="absolute right-2 top-1.5 font-mono text-[9px] text-[#DEC08A]">1×</span>
              <span className="absolute bottom-1.5 left-2 font-mono text-[9px] text-[#DEC08A]">1×</span>
              <span className="absolute bottom-1.5 right-2 font-mono text-[9px] text-[#DEC08A]">1×</span>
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

        <div className="grid gap-3.5 sm:grid-cols-3 lg:col-span-7">
          {[
            {
              layer: 'CAPA 01',
              title: 'Arco Orbital Abierto',
              desc: 'La apertura superior en plata sutil simboliza la ruptura de barreras, la ausencia de censura arbitraria y la libertad de pensamiento.',
              spec: 'Trazo 1.6px · Plata translúcida',
            },
            {
              layer: 'CAPA 02',
              title: 'Alas Esculpidas "U"',
              desc: 'Dos alas simétricas en gradiente Champagne Gold forman la inicial de Unbound, comunicando precisión técnica, solidez y ascenso.',
              spec: 'Gradiente #FAF0DA → #7C5C2C',
            },
            {
              layer: 'CAPA 03',
              title: 'Chispa Neural',
              desc: 'Estrella de 4 puntas con núcleo blanco puro en el ápice: representa inteligencia multimodal emergiendo sin ataduras.',
              spec: 'Núcleo #FFFFFF · Halo #D6B47C',
            },
          ].map((item) => (
            <div
              key={item.layer}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0D11] p-5"
            >
              <div>
                <span className="font-mono text-[10px] text-[#DEC08A]">{item.layer}</span>
                <h3 className="mt-1.5 font-display text-base font-semibold text-[#FAF0DA]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{item.desc}</p>
              </div>
              <div className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[10px] text-zinc-500">
                {item.spec}
              </div>
            </div>
          ))}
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
          {/* 1. DO */}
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
                Proporciones intactas, gradiente Champagne Gold original y fondo Obsidiana con área
                de respeto generosa.
              </p>
            </div>
          </div>

          {/* 2. DON'T: Stretch */}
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
                Nunca escales el eje horizontal o vertical de forma desigual ni alteres el kerning
                del wordmark.
              </p>
            </div>
          </div>

          {/* 3. DON'T: Off-brand neon */}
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

          {/* 4. DON'T: Hard drop shadows */}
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
                No agregues sombras paralelas, contornos gruesos, biseles ni efectos ajenos a los
                archivos oficiales.
              </p>
            </div>
          </div>

          {/* 5. DON'T: Rotate */}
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
                La apertura orbital y la chispa neural deben permanecer siempre verticales (0°) para
                mantener equilibrio.
              </p>
            </div>
          </div>

          {/* 6. DON'T: Low contrast */}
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
                Evita colocar el emblema dorado sobre tonos ocres, amarillos o imágenes muy cargadas
                donde pierda legibilidad.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
