'use client';

import { useState } from 'react';
import { Cpu, EyeOff, Lock, Shield, Terminal } from 'lucide-react';

export function PrivacyArchitectureSection() {
  const [activePrivacyNode, setActivePrivacyNode] = useState<'client' | 'gateway' | 'inference'>(
    'gateway'
  );
  const [privacyIncognito, setPrivacyIncognito] = useState(false);

  return (
    <section
      id="arquitectura"
      className="relative overflow-hidden border-b border-white/[0.07] px-6 py-20 lg:px-12 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/3 h-[420px] w-[420px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(214,180,124,0.18) 0%, rgba(124,92,44,0.14) 55%, transparent 75%)',
        }}
      />

      <div className="relative z-10 grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DEC08A]">
            05 // Arquitectura de Privacidad
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB] sm:text-4xl">
            Sin bases de datos de prompts. Sin moderadores ocultos.
          </h2>
          <p className="mt-4 text-sm leading-[1.7] text-zinc-400">
            Arquitectura local-first conectada mediante un puente efímero sin memoria. Tus
            conversaciones, personajes y creaciones viven únicamente en tu dispositivo, y puedes
            activar el Modo Incógnito para mantener toda la sesión exclusivamente en RAM.
          </p>

          <div className="mt-8 space-y-3 border-t border-[#D6B47C]/20 pt-6">
            <div className="flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition hover:border-[#D6B47C]/25">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D6B47C]/25 bg-[#D6B47C]/10 text-[#DEC08A]">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <div className="font-display text-sm font-medium text-[#FAF0DA]">
                  Almacenamiento 100% Local
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                  IndexedDB en tu navegador con exportación/importación JSON y borrado total en 1
                  clic.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition hover:border-[#D6B47C]/25">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D6B47C]/25 bg-[#D6B47C]/10 text-[#DEC08A]">
                <Shield className="h-4 w-4" />
              </div>
              <div>
                <div className="font-display text-sm font-medium text-[#FAF0DA]">
                  Puente Efímero Zero-Log
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                  Enrutador stateless que despoja metadatos y cabeceras de rastreo, con filtro
                  anti-SSRF y rate-limit.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition hover:border-[#D6B47C]/25">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D6B47C]/25 bg-[#D6B47C]/10 text-[#DEC08A]">
                <EyeOff className="h-4 w-4" />
              </div>
              <div>
                <div className="font-display text-sm font-medium text-[#FAF0DA]">
                  Modo Incógnito &amp; BYOK
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                  Sesiones volátiles en RAM + conexión directa con tus claves (Venice, OpenRouter,
                  RunPod u Ollama).
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="unbound-bronze-card rounded-2xl p-5 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]" />
                <span>Flujo real de datos · Zero-Retention</span>
              </div>

              <div className="inline-flex rounded-full border border-white/[0.1] bg-[#0B0A0E]/90 p-0.5 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => setPrivacyIncognito(false)}
                  className={`rounded-full px-2.5 py-1 transition ${
                    !privacyIncognito
                      ? 'bg-[#D6B47C]/20 text-[#FAF0DA]'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  Local-First
                </button>
                <button
                  type="button"
                  onClick={() => setPrivacyIncognito(true)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                    privacyIncognito
                      ? 'bg-[#D6B47C]/25 text-[#FAF0DA]'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <EyeOff className="h-3 w-3" />
                  Incógnito RAM
                </button>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setActivePrivacyNode('client')}
                className={`group rounded-xl border p-4 text-left transition ${
                  activePrivacyNode === 'client'
                    ? 'border-[#DEC08A]/55 bg-gradient-to-b from-[#2b2011] to-[#120e09] shadow-[0_0_28px_rgba(214,180,124,0.16)]'
                    : 'border-white/[0.09] bg-[#0B0A0E]/90 hover:border-[#D6B47C]/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono text-[10px] ${
                      activePrivacyNode === 'client' ? 'text-[#FAF0DA]' : 'text-[#DEC08A]'
                    }`}
                  >
                    NODO 01
                  </span>
                  <Lock
                    className={`h-3.5 w-3.5 ${
                      activePrivacyNode === 'client' ? 'text-[#FAF0DA]' : 'text-zinc-500'
                    }`}
                  />
                </div>
                <div className="mt-1.5 font-display text-base font-semibold text-[#FAF0DA]">
                  Tu Dispositivo
                </div>
                <div className="mt-1 inline-block rounded border border-[#D6B47C]/25 bg-[#D6B47C]/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#DEC08A]">
                  {privacyIncognito ? 'Solo RAM volátil' : 'IndexedDB local'}
                </div>
                <ul
                  className={`mt-3 space-y-1.5 font-mono text-[10px] ${
                    activePrivacyNode === 'client' ? 'text-[#FAF0DA]/85' : 'text-zinc-400'
                  }`}
                >
                  <li>· {privacyIncognito ? '0 bytes en disco' : 'Historial & Galería local'}</li>
                  <li>· Minds &amp; presets privados</li>
                  <li>· Claves BYOK en cliente</li>
                  <li>· Borrado total en 1 clic</li>
                </ul>
              </button>

              <button
                type="button"
                onClick={() => setActivePrivacyNode('gateway')}
                className={`group rounded-xl border p-4 text-left transition ${
                  activePrivacyNode === 'gateway'
                    ? 'border-[#DEC08A]/55 bg-gradient-to-b from-[#2b2011] to-[#120e09] shadow-[0_0_28px_rgba(214,180,124,0.16)]'
                    : 'border-white/[0.09] bg-[#0B0A0E]/90 hover:border-[#D6B47C]/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono text-[10px] ${
                      activePrivacyNode === 'gateway' ? 'text-[#FAF0DA]' : 'text-[#DEC08A]'
                    }`}
                  >
                    NODO 02
                  </span>
                  <Shield
                    className={`h-3.5 w-3.5 ${
                      activePrivacyNode === 'gateway' ? 'text-[#FAF0DA]' : 'text-zinc-500'
                    }`}
                  />
                </div>
                <div className="mt-1.5 font-display text-base font-semibold text-[#FAF0DA]">
                  Puente Stateless
                </div>
                <div className="mt-1 inline-block rounded border border-[#D6B47C]/25 bg-[#D6B47C]/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#DEC08A]">
                  0 KB log · Sin memoria
                </div>
                <ul
                  className={`mt-3 space-y-1.5 font-mono text-[10px] ${
                    activePrivacyNode === 'gateway' ? 'text-[#FAF0DA]/85' : 'text-zinc-400'
                  }`}
                >
                  <li>· Cero retención en disco</li>
                  <li>· Anonimiza cabeceras HTTP</li>
                  <li>· Rate-limit &amp; Anti-SSRF</li>
                  <li>· Streaming SSE directo</li>
                </ul>
              </button>

              <button
                type="button"
                onClick={() => setActivePrivacyNode('inference')}
                className={`group rounded-xl border p-4 text-left transition ${
                  activePrivacyNode === 'inference'
                    ? 'border-[#DEC08A]/55 bg-gradient-to-b from-[#2b2011] to-[#120e09] shadow-[0_0_28px_rgba(214,180,124,0.16)]'
                    : 'border-white/[0.09] bg-[#0B0A0E]/90 hover:border-[#D6B47C]/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono text-[10px] ${
                      activePrivacyNode === 'inference' ? 'text-[#FAF0DA]' : 'text-[#DEC08A]'
                    }`}
                  >
                    NODO 03
                  </span>
                  <Cpu
                    className={`h-3.5 w-3.5 ${
                      activePrivacyNode === 'inference' ? 'text-[#FAF0DA]' : 'text-zinc-500'
                    }`}
                  />
                </div>
                <div className="mt-1.5 font-display text-base font-semibold text-[#FAF0DA]">
                  Inferencia IA
                </div>
                <div className="mt-1 inline-block rounded border border-[#D6B47C]/25 bg-[#D6B47C]/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#DEC08A]">
                  Directo al modelo
                </div>
                <ul
                  className={`mt-3 space-y-1.5 font-mono text-[10px] ${
                    activePrivacyNode === 'inference' ? 'text-[#FAF0DA]/85' : 'text-zinc-400'
                  }`}
                >
                  <li>· Venice Private / E2EE</li>
                  <li>· OpenRouter (:free)</li>
                  <li>· RunPod / vLLM / Ollama</li>
                  <li>· Sin moderador extra</li>
                </ul>
              </button>
            </div>

            <div className="mt-5">
              <div className="mb-1 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-500">
                <span>TLS 1.3 · Petición</span>
                <span className="text-[#DEC08A]">Sin almacenamiento intermedio</span>
                <span>Stream SSE · Respuesta</span>
              </div>
              <svg viewBox="0 0 600 24" className="w-full">
                <line
                  x1="24"
                  y1="12"
                  x2="576"
                  y2="12"
                  stroke="rgba(222,192,138,0.18)"
                  strokeWidth="1"
                />
                <line
                  x1="24"
                  y1="12"
                  x2="576"
                  y2="12"
                  stroke="#DEC08A"
                  strokeWidth="2"
                  strokeDasharray="6 18"
                  className="animate-flow-dash"
                />
                <circle
                  cx="24"
                  cy="12"
                  r={activePrivacyNode === 'client' ? '5' : '3'}
                  fill={activePrivacyNode === 'client' ? '#FAF0DA' : '#D6B47C'}
                />
                <circle
                  cx="300"
                  cy="12"
                  r={activePrivacyNode === 'gateway' ? '5' : '3.5'}
                  fill={activePrivacyNode === 'gateway' ? '#FAF0DA' : '#D6B47C'}
                />
                <circle
                  cx="576"
                  cy="12"
                  r={activePrivacyNode === 'inference' ? '5' : '3'}
                  fill={activePrivacyNode === 'inference' ? '#FAF0DA' : '#D6B47C'}
                />
              </svg>
            </div>

            <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#09080C]/90 p-3.5">
              <div className="flex items-start gap-2.5 text-xs text-zinc-300">
                <Terminal className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DEC08A]" />
                <p className="leading-relaxed">
                  {activePrivacyNode === 'client' &&
                    (privacyIncognito
                      ? 'Modo Incógnito activo: tus chats, archivos y contexto residen exclusivamente en memoria RAM. Al cerrar o recargar la pestaña no queda rastro alguno.'
                      : 'Todo tu workspace (chats, galería, Minds y claves BYOK) se guarda solo en el IndexedDB de tu navegador. Nunca se sincroniza ni se sube a servidores propios.')}
                  {activePrivacyNode === 'gateway' &&
                    'Cada petición atraviesa el puente en memoria sin escribir logs ni bases de datos: limpia cabeceras identificables, valida el destino contra SSRF y retransmite el stream en tiempo real.'}
                  {activePrivacyNode === 'inference' &&
                    'Tu prompt llega directo al proveedor que elijas — desde modelos privados con cifrado en Venice hasta tu propia instancia local de Ollama o vLLM — sin capas ocultas de censura.'}
                </p>
              </div>

              <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-3 font-mono text-[10px]">
                <div>
                  <div className="text-zinc-500">BASE DE DATOS</div>
                  <div className="mt-0.5 text-[#FAF0DA]">0 KB en servidor</div>
                </div>
                <div>
                  <div className="text-zinc-500">PERSISTENCIA</div>
                  <div className="mt-0.5 text-[#FAF0DA]">
                    {privacyIncognito ? 'Solo RAM (efímero)' : 'Solo tu navegador'}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500">TELEMETRÍA</div>
                  <div className="mt-0.5 text-emerald-400">Desactivada</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
