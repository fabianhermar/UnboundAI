'use client';

import { memo } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Character, ChatMessage } from '@/lib/db';
import type { VoiceGender } from '@/lib/tts';
import { UnboundLogo } from '../UnboundLogo';
import { extractThinkAndContent, MarkdownMessage } from './MarkdownMessage';
import { ThinkingProcessCard } from './ThinkingProcessCard';

interface ChatMessageItemProps {
  msg: ChatMessage;
  resolvedModelName: string;
  activeCharacter?: Character;
  thinkDuration?: number;
  isLatestAssistant: boolean;
  canRegenerate: boolean;
  isCopied: boolean;
  isSpeaking: boolean;
  voiceGender: VoiceGender;
  activeVoiceLabel: string;
  onCopy: (id: string, text: string) => void;
  onToggleSpeak: (id: string, text: string) => void;
  onSelectVoiceGender: (next: VoiceGender) => void;
  onRegenerateLast: () => void;
  onPreviewArtifact: (artifact: { language: string; code: string }) => void;
}

export const ChatMessageItem = memo(function ChatMessageItem({
  msg,
  resolvedModelName,
  activeCharacter,
  thinkDuration,
  isLatestAssistant,
  canRegenerate,
  isCopied,
  isSpeaking,
  voiceGender,
  activeVoiceLabel,
  onCopy,
  onToggleSpeak,
  onSelectVoiceGender,
  onRegenerateLast,
  onPreviewArtifact,
}: ChatMessageItemProps) {
  const parsed =
    msg.role === 'assistant'
      ? extractThinkAndContent(msg.content, msg.reasoning)
      : { think: '', content: msg.content };

  if (msg.role === 'user') {
    return (
      <div className="animate-msg-user flex justify-end">
        <div className="max-w-[82%] space-y-2.5">
          {msg.attachments && msg.attachments.length > 0 && (
            <div className="flex flex-wrap justify-end gap-2">
              {msg.attachments.map((att) =>
                att.type === 'image' && att.dataUrl ? (
                  <img
                    key={att.id}
                    src={att.dataUrl}
                    alt={att.name}
                    className="h-24 w-24 rounded-[14px] border border-white/10 object-cover"
                  />
                ) : (
                  <span
                    key={att.id}
                    className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/10 bg-[#0D0F15] px-2.5 py-1 text-[12px] text-[#D4D4D8]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#DEC08A]" />
                    {att.name}
                  </span>
                )
              )}
            </div>
          )}
          <div className="rounded-[22px] border border-white/[0.08] bg-[#14161E] px-5 py-3.5 text-[15px] leading-[1.65] text-[#F5F2EB]">
            <p className="whitespace-pre-wrap">{parsed.content}</p>
          </div>
        </div>
      </div>
    );
  }

  const hasThinkingContext = Boolean(
    parsed.think ||
      (msg.toolSteps && msg.toolSteps.length > 0) ||
      thinkDuration !== undefined
  );

  return (
    <article className="animate-msg-assistant group w-full">
      {/* Assistant editorial identity header (Gemini / Claude style — no chat bubble) */}
      <div className="mb-3 flex items-center gap-2.5">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#DEC08A]/25 bg-[#11131A]">
          {activeCharacter?.avatarDataUrl ? (
            <img
              src={activeCharacter.avatarDataUrl}
              alt={activeCharacter.name}
              className="h-full w-full rounded-full object-cover"
            />
          ) : activeCharacter ? (
            <span className="text-[13px]">{activeCharacter.avatarEmoji}</span>
          ) : (
            <UnboundLogo size={16} />
          )}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="font-display text-[14px] font-semibold tracking-[-0.01em] text-[#F5F2EB]">
            {activeCharacter ? activeCharacter.name : resolvedModelName}
          </span>
          {activeCharacter && (
            <span className="font-mono text-[11px] text-[#DEC08A]">{resolvedModelName}</span>
          )}
          {msg.provider && (
            <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#8B8B95]">
              {msg.provider}
            </span>
          )}
        </div>
      </div>

      {/* Full-width editorial body */}
      <div className="pl-0 sm:pl-9">
        {hasThinkingContext && (
          <ThinkingProcessCard
            isLive={false}
            hasContent={Boolean(parsed.content)}
            thinkText={parsed.think}
            toolSteps={msg.toolSteps ?? []}
            sources={msg.sources ?? []}
            modelLabel={resolvedModelName}
            provider={msg.provider}
            durationSeconds={thinkDuration}
            defaultOpen={false}
          />
        )}

        {msg.generatedImages && msg.generatedImages.length > 0 && (
          <div className="mb-4 space-y-3">
            {msg.generatedImages.map((img) => (
              <div
                key={img.seed}
                className="relative overflow-hidden rounded-[18px] border border-white/[0.1] bg-[#050507]"
              >
                <img
                  src={img.dataUrl}
                  alt={img.prompt}
                  className="max-h-[420px] w-full object-contain"
                />
                <a
                  href={img.dataUrl}
                  download={`unbound-agent-${img.seed}.png`}
                  className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-[10px] border border-[#DEC08A]/35 bg-[#050507]/85 px-3 py-1.5 text-[12px] font-semibold text-[#DEC08A] backdrop-blur hover:bg-[#D6B47C] hover:text-[#050507]"
                >
                  <Download className="h-3.5 w-3.5" /> Descargar PNG
                </a>
              </div>
            ))}
          </div>
        )}

        <MarkdownMessage content={parsed.content} onPreviewArtifact={onPreviewArtifact} />

        {msg.sources && msg.sources.length > 0 && (
          <div className="mt-4 border-t border-white/[0.07] pt-3.5">
            <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#8B8B95]">
              <Globe className="h-3 w-3 text-[#DEC08A]" /> Fuentes consultadas
            </div>
            <div className="flex flex-wrap gap-1.5">
              {msg.sources.map((src, sIdx) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex max-w-[240px] items-center gap-1.5 truncate rounded-full border border-white/[0.08] bg-[#0B0D12] px-3 py-1 text-[12px] text-[#D4D4D8] transition hover:border-[#DEC08A]/40 hover:text-[#FAF0DA]"
                  title={src.title}
                >
                  <span className="font-mono text-[11px] text-[#DEC08A]">[{sIdx + 1}]</span>
                  <span className="truncate">{src.title}</span>
                  <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-60" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Clean editorial action bar */}
        <div
          className={`mt-3.5 flex flex-wrap items-center gap-1.5 transition-opacity ${
            isLatestAssistant ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={() => onCopy(msg.id, parsed.content)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 py-1.5 text-[12px] text-[#A1A1AA] transition hover:bg-white/[0.06] hover:text-[#F5F2EB]"
          >
            {isCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#34D399]" /> Copiado
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Copiar
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => onToggleSpeak(msg.id, parsed.content)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 py-1.5 text-[12px] text-[#A1A1AA] transition hover:bg-white/[0.06] hover:text-[#F5F2EB]"
          >
            {isSpeaking ? (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[#DEC08A]" /> Detener
                {activeVoiceLabel && (
                  <span className="hidden text-[11px] text-[#DEC08A]/80 sm:inline">
                    · {activeVoiceLabel}
                  </span>
                )}
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" /> Escuchar
              </>
            )}
          </button>
          <div className="inline-flex items-center rounded-[9px] border border-white/[0.08] bg-white/[0.03] p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => onSelectVoiceGender('female')}
              className={`cursor-pointer rounded-[6px] px-2 py-0.5 font-medium transition ${
                voiceGender === 'female'
                  ? 'bg-[#DEC08A]/20 text-[#FAF0DA]'
                  : 'text-[#8B8B95] hover:text-[#F5F2EB]'
              }`}
            >
              Mujer MX
            </button>
            <button
              type="button"
              onClick={() => onSelectVoiceGender('male')}
              className={`cursor-pointer rounded-[6px] px-2 py-0.5 font-medium transition ${
                voiceGender === 'male'
                  ? 'bg-[#DEC08A]/20 text-[#FAF0DA]'
                  : 'text-[#8B8B95] hover:text-[#F5F2EB]'
              }`}
            >
              Hombre MX
            </button>
          </div>
          {canRegenerate && (
            <button
              type="button"
              onClick={onRegenerateLast}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 py-1.5 text-[12px] text-[#A1A1AA] transition hover:bg-white/[0.06] hover:text-[#F5F2EB]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Regenerar
            </button>
          )}
        </div>
      </div>
    </article>
  );
});
