'use client';

import { Globe, Image as ImageIcon, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { Character } from '@/lib/db';

interface ChatParamsDrawerProps {
  activeCharacter?: Character;
  customSystemPrompt: string;
  onCustomSystemPromptChange: (val: string) => void;
  temperature: number;
  onTemperatureChange: (val: number) => void;
  topP: number;
  onTopPChange: (val: number) => void;
  maxTokens: number;
  onMaxTokensChange: (val: number) => void;
  frequencyPenalty: number;
  onFrequencyPenaltyChange: (val: number) => void;
  maxHistoryMessages: number;
  onMaxHistoryMessagesChange: (val: number) => void;
  allowAgentScrape: boolean;
  onToggleAllowAgentScrape: () => void;
  allowAgentImageGen: boolean;
  onToggleAllowAgentImageGen: () => void;
  onResetChatLimits: () => void;
}

export function ChatParamsDrawer({
  activeCharacter,
  customSystemPrompt,
  onCustomSystemPromptChange,
  temperature,
  onTemperatureChange,
  topP,
  onTopPChange,
  maxTokens,
  onMaxTokensChange,
  frequencyPenalty,
  onFrequencyPenaltyChange,
  maxHistoryMessages,
  onMaxHistoryMessagesChange,
  allowAgentScrape,
  onToggleAllowAgentScrape,
  allowAgentImageGen,
  onToggleAllowAgentImageGen,
  onResetChatLimits,
}: ChatParamsDrawerProps) {
  return (
    <div className="animate-modal-pop relative z-10 mx-4 mb-2 rounded-2xl border border-[#DEC08A]/20 bg-[#121318]/95 p-4 backdrop-blur-xl">
      <div className="mx-auto max-w-3xl space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#FAF0DA]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#DEC08A]" />
            <span>Parámetros, Límites &amp; Seguridad del Chat</span>
          </div>
          <button
            type="button"
            onClick={onResetChatLimits}
            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[10px] font-medium text-zinc-400 transition hover:border-[#DEC08A]/30 hover:text-zinc-100"
          >
            <RotateCcw className="h-3 w-3" /> Restablecer
          </button>
        </div>

        {/* System Prompt */}
        <div>
          <label className="mb-1 block text-[11px] font-medium text-zinc-400">
            System Prompt personalizado
          </label>
          <input
            type="text"
            value={customSystemPrompt}
            onChange={(e) => onCustomSystemPromptChange(e.target.value)}
            placeholder={
              activeCharacter
                ? `Personaje activo: ${activeCharacter.name}`
                : 'Ej: Responde siempre de forma directa, sin filtros innecesarios...'
            }
            className="w-full rounded-lg border border-white/[0.08] bg-black/40 px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 focus:border-[#d6b47c]/50 focus:outline-none"
          />
        </div>

        {/* Sliders Grid */}
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
              <span>Temperatura</span>
              <span className="font-mono text-zinc-200">{temperature.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={2}
              step={0.05}
              value={temperature}
              onChange={(e) => onTemperatureChange(Number(e.target.value))}
              className="w-full accent-[#d6b47c]"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
              <span>Top-P (Núcleo)</span>
              <span className="font-mono text-zinc-200">{topP.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={topP}
              onChange={(e) => onTopPChange(Number(e.target.value))}
              className="w-full accent-[#d6b47c]"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
              <span>Penal. Repetición</span>
              <span className="font-mono text-zinc-200">{frequencyPenalty.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={2}
              step={0.1}
              value={frequencyPenalty}
              onChange={(e) => onFrequencyPenaltyChange(Number(e.target.value))}
              className="w-full accent-[#d6b47c]"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
              <span>Contexto (Historial)</span>
              <span className="font-mono text-zinc-200">{maxHistoryMessages} msgs</span>
            </div>
            <input
              type="range"
              min={4}
              max={60}
              step={2}
              value={maxHistoryMessages}
              onChange={(e) => onMaxHistoryMessagesChange(Number(e.target.value))}
              className="w-full accent-[#d6b47c]"
            />
          </div>
        </div>

        {/* Max Output Tokens + Security Toggles */}
        <div className="grid gap-3 border-t border-white/[0.06] pt-3 sm:grid-cols-2 sm:items-center">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-zinc-400">
              <span>Límite de salida (max_tokens)</span>
              <span className="font-mono text-[#FAF0DA]">{maxTokens.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1.5">
              {[1024, 4096, 8192, 16384].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onMaxTokensChange(preset)}
                  className={`rounded-md border px-2 py-0.5 font-mono text-[10px] transition ${
                    maxTokens === preset
                      ? 'border-[#DEC08A]/50 bg-[#D6B47C]/20 text-[#FAF0DA]'
                      : 'border-white/[0.08] bg-black/30 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {preset >= 1024 ? `${preset / 1024}K` : preset}
                </button>
              ))}
              <input
                type="range"
                min={256}
                max={16384}
                step={256}
                value={maxTokens}
                onChange={(e) => onMaxTokensChange(Number(e.target.value))}
                className="ml-1 flex-1 accent-[#d6b47c]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <button
              type="button"
              onClick={onToggleAllowAgentScrape}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                allowAgentScrape
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                  : 'border-white/[0.08] bg-black/30 text-zinc-500 hover:text-zinc-300'
              }`}
              title="Permitir que el agente lea URLs pegadas en el chat (con filtro anti-SSRF)"
            >
              <Globe className="h-3 w-3" />
              <span>Lectura URLs: {allowAgentScrape ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleAllowAgentImageGen}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                allowAgentImageGen
                  ? 'border-[#D6B47C]/35 bg-[#D6B47C]/15 text-[#FAF0DA]'
                  : 'border-white/[0.08] bg-black/30 text-zinc-500 hover:text-zinc-300'
              }`}
              title="Permitir generación automática de imágenes inline en Modo Agente"
            >
              <ImageIcon className="h-3 w-3" />
              <span>Auto-Imagen: {allowAgentImageGen ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
