'use client';

import { useCallback, useState, useRef, useEffect } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Square,
  AlertCircle,
  Settings,
  X,
  Globe,
  Paperclip,
  FileText,
  SlidersHorizontal,
  Download,
  Mic,
  MicOff,
  EyeOff,
  Image as ImageIcon,
  Video,
  Sparkles,
} from 'lucide-react';
import type { AIModel } from '@/shared/models';
import type {
  AppSettings,
  Character,
  ChatMessage,
  InlineGeneratedImage,
  MessageAttachment,
  SearchSource,
  ToolStepRecord,
} from '@/lib/db';
import { downloadBlob } from '@/lib/utils/download';
import { readFileAsDataUrl } from '@/lib/utils/files';
import { ModelSelector } from './ModelSelector';
import { ArtifactPreviewModal } from './ArtifactPreviewModal';
import { UnboundLogo } from './UnboundLogo';
import { ChatParamsDrawer } from './chat/ChatParamsDrawer';
import { ChatMessageItem } from './chat/ChatMessageItem';
import { extractThinkAndContent, MarkdownMessage } from './chat/MarkdownMessage';
import { ThinkingProcessCard } from './chat/ThinkingProcessCard';
import {
  getSavedVoiceGender,
  saveVoiceGender,
  speakNaturalSpanish,
  type SpeechController,
  type VoiceGender,
} from '@/lib/tts';

interface ChatViewProps {
  messages: ChatMessage[];
  textModels: AIModel[];
  modelId: string;
  onModelChange: (id: string) => void;
  agentMode: boolean;
  onToggleAgentMode: (next: boolean) => void;
  incognitoMode: boolean;
  onToggleIncognito: () => void;
  activeCharacter?: Character;
  onClearCharacter: () => void;
  settings: AppSettings;
  webSearchEnabled: boolean;
  onToggleWebSearch: () => void;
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
  customSystemPrompt: string;
  onCustomSystemPromptChange: (val: string) => void;
  isStreaming: boolean;
  streamingText: string;
  streamingReasoning: string;
  streamingSources: SearchSource[];
  streamingToolSteps: ToolStepRecord[];
  streamingImages: InlineGeneratedImage[];
  streamingModelInfo: { id: string; name: string; apiModelId: string; provider: string } | null;
  error: string | null;
  onSendMessage: (content: string, attachments: MessageAttachment[]) => Promise<void>;
  onRegenerateLast: () => Promise<void>;
  onStopStreaming: () => void;
  onOpenSettings: () => void;
  onOpenCommandPalette: () => void;
  onOpenImageStudio: () => void;
  onOpenVideoStudio: () => void;
  onOpenCharacters: () => void;
  initialPrompt?: string;
}

export function ChatView({
  messages,
  textModels,
  modelId,
  onModelChange,
  agentMode,
  onToggleAgentMode,
  incognitoMode,
  onToggleIncognito,
  activeCharacter,
  onClearCharacter,
  settings,
  webSearchEnabled,
  onToggleWebSearch,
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
  customSystemPrompt,
  onCustomSystemPromptChange,
  isStreaming,
  streamingText,
  streamingReasoning,
  streamingSources,
  streamingToolSteps,
  streamingImages,
  streamingModelInfo,
  error,
  onSendMessage,
  onRegenerateLast,
  onStopStreaming,
  onOpenSettings,
  onOpenCommandPalette,
  onOpenImageStudio,
  onOpenVideoStudio,
  onOpenCharacters,
  initialPrompt,
}: ChatViewProps) {
  const [input, setInput] = useState(initialPrompt ?? '');
  const [attachments, setAttachments] = useState<MessageAttachment[]>([]);
  const [attachmentNotice, setAttachmentNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showParams, setShowParams] = useState(false);
  const [thinkDurations, setThinkDurations] = useState<Record<string, number>>({});
  const streamStartRef = useRef<number | null>(null);
  const lastThinkSecondsRef = useRef<number | null>(null);
  const wasStreamingRef = useRef(false);
  const [artifactPreview, setArtifactPreview] = useState<{ language: string; code: string } | null>(
    null
  );
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [voiceGender, setVoiceGender] = useState<VoiceGender>(() => getSavedVoiceGender());
  const [activeVoiceLabel, setActiveVoiceLabel] = useState<string>('');
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const prevMessageCountRef = useRef(messages.length);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const speechRef = useRef<SpeechController | null>(null);

  const isHeroEmpty = messages.length === 0 && !isStreaming;
  const hasRealKey = Boolean(
    settings.openrouterKey.trim() || settings.veniceKey.trim() || settings.customBaseUrl.trim()
  );

  const scrollToBottom = useCallback((smooth = false) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    isNearBottomRef.current = true;
    setShowScrollToBottom(false);
    if (smooth) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    } else {
      el.scrollTop = el.scrollHeight;
    }
  }, []);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom <= 110;
    isNearBottomRef.current = nearBottom;
    setShowScrollToBottom((prev) => (prev === !nearBottom ? prev : !nearBottom));
  }, []);

  // Force scroll to bottom whenever a new message is added or streaming begins
  useEffect(() => {
    const addedMessages = messages.length > prevMessageCountRef.current;
    prevMessageCountRef.current = messages.length;

    if (addedMessages || isStreaming) {
      isNearBottomRef.current = true;
      setShowScrollToBottom(false);
      const id = window.requestAnimationFrame(() => {
        const el = scrollContainerRef.current;
        if (el) {
          el.scrollTop = el.scrollHeight;
        }
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [messages.length, isStreaming]);

  // Smooth zero-jitter per-frame auto-scroll while streaming if user is pinned to bottom
  useEffect(() => {
    if (!isStreaming || !isNearBottomRef.current) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [
    isStreaming,
    streamingText,
    streamingReasoning,
    streamingToolSteps.length,
    streamingImages.length,
  ]);

  // Measure thinking duration per turn so completed messages can display it
  useEffect(() => {
    if (isStreaming && !wasStreamingRef.current) {
      streamStartRef.current = Date.now();
      lastThinkSecondsRef.current = null;
    }
    if (isStreaming && streamingText.trim().length > 0 && lastThinkSecondsRef.current === null && streamStartRef.current) {
      lastThinkSecondsRef.current = Math.max(0.2, (Date.now() - streamStartRef.current) / 1000);
    }
    if (!isStreaming && wasStreamingRef.current) {
      const secs =
        lastThinkSecondsRef.current ??
        (streamStartRef.current ? Math.max(0.2, (Date.now() - streamStartRef.current) / 1000) : null);
      const latest = messages[messages.length - 1];
      if (secs !== null && latest?.role === 'assistant') {
        setThinkDurations((prev) => ({ ...prev, [latest.id]: secs }));
      }
      streamStartRef.current = null;
      lastThinkSecondsRef.current = null;
    }
    wasStreamingRef.current = isStreaming;
  }, [isStreaming, streamingText, messages]);

  useEffect(() => {
    return () => {
      speechRef.current?.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function toggleSpeechRecognition() {
    if (typeof window === 'undefined') return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
    };

    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      alert('Tu navegador no soporta dictado por voz (usa Chrome o Edge).');
      return;
    }

    const rec = new SR();
    rec.lang = 'es-ES';
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onend = () => setIsListening(false);
    rec.onerror = () => setIsListening(false);
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  }

  const handleSelectVoiceGender = useCallback((next: VoiceGender) => {
    setVoiceGender(next);
    saveVoiceGender(next);
    if (speechRef.current) {
      speechRef.current.stop();
      speechRef.current = null;
      setSpeakingMsgId(null);
      setActiveVoiceLabel('');
    }
  }, []);

  const toggleSpeak = useCallback(
    async (msgId: string, text: string) => {
      if (speakingMsgId === msgId) {
        speechRef.current?.stop();
        speechRef.current = null;
        setSpeakingMsgId(null);
        setActiveVoiceLabel('');
        return;
      }
      speechRef.current?.stop();
      speechRef.current = null;
      setSpeakingMsgId(msgId);
      setActiveVoiceLabel('');

      const controller = await speakNaturalSpanish({
        text,
        gender: voiceGender,
        veniceApiKey: settings.veniceKey.trim() || undefined,
        veniceModelId: settings.veniceKey.trim() ? 'tts-kokoro' : undefined,
        appAccessToken: settings.appAccessToken,
        onStatus: (status) => setActiveVoiceLabel(status),
        onStart: (label) => setActiveVoiceLabel(label),
        onEnd: () => {
          setSpeakingMsgId(null);
          setActiveVoiceLabel('');
        },
        onError: () => {
          setSpeakingMsgId(null);
          setActiveVoiceLabel('');
        },
      });
      speechRef.current = controller;
    },
    [speakingMsgId, voiceGender, settings.veniceKey, settings.appAccessToken]
  );

  const handleToggleSpeak = useCallback(
    (msgId: string, text: string) => {
      void toggleSpeak(msgId, text);
    },
    [toggleSpeak]
  );

  const maxInputChars = settings.maxInputChars ?? 12000;
  const maxAttachmentSizeMb = settings.maxAttachmentSizeMb ?? 4;
  const isOverInputLimit = input.length > maxInputChars;

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setAttachmentNotice(null);
    const maxBytes = maxAttachmentSizeMb * 1024 * 1024;
    const remainingSlots = Math.max(0, 4 - attachments.length);
    if (remainingSlots === 0) {
      setAttachmentNotice('Máximo 4 archivos adjuntos por mensaje.');
      e.target.value = '';
      return;
    }

    const newAtts: MessageAttachment[] = [];
    const rejected: string[] = [];

    for (const file of files.slice(0, remainingSlots)) {
      if (file.size > maxBytes) {
        rejected.push(`${file.name} (> ${maxAttachmentSizeMb} MB)`);
        continue;
      }
      if (file.type.startsWith('image/')) {
        if (file.type === 'image/svg+xml') {
          rejected.push(`${file.name} (SVG bloqueado por seguridad)`);
          continue;
        }
        const dataUrl = await readFileAsDataUrl(file);
        newAtts.push({
          id: crypto.randomUUID(),
          name: file.name,
          type: 'image',
          mimeType: file.type,
          dataUrl,
        });
      } else {
        const textContent = (await file.text()).slice(0, 24000);
        newAtts.push({
          id: crypto.randomUUID(),
          name: file.name,
          type: 'text',
          mimeType: file.type || 'text/plain',
          textContent,
        });
      }
    }

    if (rejected.length > 0) {
      setAttachmentNotice(`Omitidos por límite/seguridad: ${rejected.join(', ')}`);
    }
    if (newAtts.length > 0) {
      setAttachments((prev) => [...prev, ...newAtts]);
    }
    e.target.value = '';
  }

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    const trimmed = input.trim();
    if ((!trimmed && attachments.length === 0) || isStreaming || isOverInputLimit) return;
    const attsToSend = attachments;
    isNearBottomRef.current = true;
    setShowScrollToBottom(false);
    setAttachmentNotice(null);
    setInput('');
    setAttachments([]);
    await onSendMessage(trimmed || 'Analiza los archivos adjuntos.', attsToSend);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit();
    }
  }

  const copyMessage = useCallback((id: string, text: string) => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1500);
    });
  }, []);

  const handleRegenerateClick = useCallback(() => {
    void onRegenerateLast();
  }, [onRegenerateLast]);

  function exportChatMarkdown() {
    if (messages.length === 0) return;
    const md = messages
      .map((m) => `### ${m.role === 'user' ? 'Usuario' : 'UnboundAI'}\n\n${m.content}\n`)
      .join('\n---\n\n');
    downloadBlob(
      `unboundai-chat-${new Date().toISOString().slice(0, 10)}.md`,
      md,
      'text/markdown;charset=utf-8'
    );
  }

  function renderMarkdownWithArtifacts(content: string, streaming = false) {
    return (
      <MarkdownMessage
        content={content}
        isStreaming={streaming}
        onPreviewArtifact={setArtifactPreview}
      />
    );
  }

  const lastMessage = messages[messages.length - 1];
  const canRegenerate = !isStreaming && lastMessage?.role === 'assistant';
  const liveParsed = extractThinkAndContent(streamingText, streamingReasoning);

  const composerCard = (
    <div className="mx-auto w-full max-w-[820px]">
      {attachmentNotice && (
        <div className="mb-2.5 flex items-center justify-between gap-2 rounded-[14px] border border-[#D6B47C]/30 bg-[#D6B47C]/10 px-3.5 py-2 text-[12px] text-[#FAF0DA]">
          <span>{attachmentNotice}</span>
          <button
            type="button"
            onClick={() => setAttachmentNotice(null)}
            className="text-[#DEC08A] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {attachments.length > 0 && (
        <div className="mb-2.5 flex flex-wrap gap-2">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="animate-modal-pop flex items-center gap-2 rounded-[12px] border border-[#DEC08A]/25 bg-[#12141A] px-3 py-1.5 text-[12px] text-[#F5F2EB]"
            >
              {att.type === 'image' && att.dataUrl ? (
                <img src={att.dataUrl} alt={att.name} className="h-7 w-7 rounded object-cover" />
              ) : (
                <FileText className="h-4 w-4 text-[#DEC08A]" />
              )}
              <span className="max-w-[140px] truncate">{att.name}</span>
              <button
                type="button"
                onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                className="rounded p-0.5 text-[#8B8B95] hover:bg-white/10 hover:text-[#F5F2EB]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="w-full rounded-[26px] border border-white/[0.15] bg-[#12141A] px-[18px] pb-[14px] pt-[18px] shadow-[0_30px_80px_-30px_#000000] transition-colors focus-within:border-[#DEC08A]/45"
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.txt,.md,.json,.csv,.js,.ts,.tsx,.py,.html,.css,.sql,.xml"
          onChange={(e) => void handleFileSelect(e)}
          className="hidden"
        />

        <label htmlFor="ws-prompt" className="sr-only">
          Escribe tu mensaje
        </label>
        <textarea
          id="ws-prompt"
          rows={isHeroEmpty ? 3 : 2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Pregunta, pide una imagen o escribe / para ver comandos…"
          className={`max-h-44 w-full resize-none bg-transparent px-2 py-1.5 leading-[1.55] text-[#F5F2EB] placeholder-[#8B8B95] focus:outline-none ${
            isHeroEmpty ? 'text-[18px]' : 'text-[15px]'
          }`}
        />

        {input.length > Math.floor(maxInputChars * 0.7) && (
          <div
            className={`mb-1.5 flex items-center justify-end px-2 font-mono text-[11px] ${
              isOverInputLimit ? 'text-[#FB7185]' : 'text-[#8B8B95]'
            }`}
          >
            {input.length.toLocaleString()} / {maxInputChars.toLocaleString()} caracteres
            {isOverInputLimit ? ' · Límite superado' : ''}
          </div>
        )}

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Adjuntar archivo"
              title="Adjuntar imagen o documento"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-[12px] border border-white/[0.1] bg-transparent text-[#B4B4BC] transition-colors hover:border-white/25 hover:text-[#F5F2EB]"
            >
              <Paperclip className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={toggleSpeechRecognition}
              aria-label={isListening ? 'Detener dictado' : 'Dictar por voz'}
              title={isListening ? 'Detener dictado' : 'Dictar por voz'}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-[12px] border transition-colors ${
                isListening
                  ? 'animate-pulse border-[#FB7185]/50 bg-[#FB7185]/20 text-[#FDA4AF]'
                  : 'border-white/[0.1] bg-transparent text-[#B4B4BC] hover:border-white/25 hover:text-[#F5F2EB]'
              }`}
            >
              {isListening ? (
                <MicOff className="h-[18px] w-[18px]" strokeWidth={1.7} />
              ) : (
                <Mic className="h-[18px] w-[18px]" strokeWidth={1.7} />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="h-10 cursor-pointer rounded-[12px] border border-white/[0.1] bg-transparent px-3.5 text-[14px] text-[#B4B4BC] transition-colors hover:border-white/25 hover:text-[#F5F2EB]"
            >
              Ctrl K · Buscar
            </button>
          </div>

          {isStreaming ? (
            <button
              type="button"
              onClick={onStopStreaming}
              aria-label="Detener generación"
              className="flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-[14px] bg-[#FB7185]/20 text-[#FDA4AF] transition-colors hover:bg-[#FB7185]/30"
            >
              <Square className="h-4 w-4 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={(!input.trim() && attachments.length === 0) || isOverInputLimit}
              aria-label="Enviar"
              className="flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-[14px] bg-[#D6B47C] text-[#050507] transition-colors hover:bg-[#DEC08A] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ArrowUp className="h-5 w-5" strokeWidth={2.2} />
            </button>
          )}
        </div>
      </form>
    </div>
  );

  return (
    <div
      className="relative flex h-full flex-col overflow-hidden bg-[#07070A] text-[#F5F2EB]"
      style={
        isHeroEmpty
          ? {
              background:
                'radial-gradient(60% 50% at 50% 0%, rgba(214, 180, 124, 0.11), transparent 70%), #07070A',
            }
          : undefined
      }
    >
      {/* Top Mode & Controls Bar */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-[18px] sm:px-8">
        {/* Mode Segmented Control */}
        <div className="flex rounded-[12px] border border-white/[0.08] bg-white/[0.04] p-1">
          <button
            type="button"
            onClick={() => onToggleAgentMode(true)}
            className={`cursor-pointer rounded-[9px] px-[18px] py-2 text-[14px] transition-colors ${
              agentMode
                ? 'bg-[#DEC08A]/[0.12] font-semibold text-[#FAF0DA]'
                : 'font-medium text-[#B4B4BC] hover:text-[#F5F2EB]'
            }`}
          >
            Agente
          </button>
          <button
            type="button"
            onClick={() => onToggleAgentMode(false)}
            className={`cursor-pointer rounded-[9px] px-[18px] py-2 text-[14px] transition-colors ${
              !agentMode
                ? 'bg-[#DEC08A]/[0.12] font-semibold text-[#FAF0DA]'
                : 'font-medium text-[#B4B4BC] hover:text-[#F5F2EB]'
            }`}
          >
            Chat clásico
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <ModelSelector models={textModels} selectedId={modelId} onSelect={onModelChange} compact />

          <button
            type="button"
            onClick={onToggleWebSearch}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-[12px] border px-3.5 py-[9px] text-[14px] font-medium transition-colors ${
              webSearchEnabled
                ? 'border-[#D6B47C]/[0.27] bg-[#D6B47C]/[0.08] text-[#DEC08A]'
                : 'border-white/[0.1] bg-[#12141A] text-[#B4B4BC] hover:border-white/20 hover:text-[#F5F2EB]'
            }`}
            title="Activar búsqueda web privada"
          >
            <Globe className="h-4 w-4" strokeWidth={1.8} />
            <span>Web</span>
          </button>

          <button
            type="button"
            onClick={onToggleIncognito}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-[12px] border px-3.5 py-[9px] text-[14px] font-medium transition-colors ${
              incognitoMode
                ? 'border-[#A78BFA]/50 bg-[#A78BFA]/20 text-[#E9D5FF]'
                : 'border-[#A78BFA]/[0.27] bg-[#A78BFA]/[0.07] text-[#C4B5FD] hover:bg-[#A78BFA]/[0.14]'
            }`}
            title="Modo Efímero / Incógnito: no guarda nada en IndexedDB"
          >
            {incognitoMode && <EyeOff className="h-3.5 w-3.5" />}
            <span>{incognitoMode ? 'Incógnito' : 'Efímero'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowParams((v) => !v)}
            className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-[12px] border transition-colors ${
              showParams
                ? 'border-[#D6B47C]/40 bg-[#D6B47C]/15 text-[#DEC08A]'
                : 'border-white/[0.1] bg-[#12141A] text-[#B4B4BC] hover:border-white/20 hover:text-[#F5F2EB]'
            }`}
            title="Temperatura, límites y System Prompt"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={exportChatMarkdown}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-[12px] border border-white/[0.1] bg-[#12141A] text-[#B4B4BC] transition-colors hover:border-white/20 hover:text-[#F5F2EB]"
              title="Exportar conversación (.md)"
            >
              <Download className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {incognitoMode && (
        <div className="relative z-10 mx-auto mt-3 inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/30 bg-[#A78BFA]/12 px-3.5 py-1 text-[12px] text-[#C4B5FD]">
          <EyeOff className="h-3.5 w-3.5" />
          <span>Sesión efímera activa · solo en RAM, sin guardar en historial</span>
        </div>
      )}

      {showParams && (
        <ChatParamsDrawer
          activeCharacter={activeCharacter}
          customSystemPrompt={customSystemPrompt}
          onCustomSystemPromptChange={onCustomSystemPromptChange}
          temperature={temperature}
          onTemperatureChange={onTemperatureChange}
          topP={topP}
          onTopPChange={onTopPChange}
          maxTokens={maxTokens}
          onMaxTokensChange={onMaxTokensChange}
          frequencyPenalty={frequencyPenalty}
          onFrequencyPenaltyChange={onFrequencyPenaltyChange}
          maxHistoryMessages={maxHistoryMessages}
          onMaxHistoryMessagesChange={onMaxHistoryMessagesChange}
          allowAgentScrape={allowAgentScrape}
          onToggleAllowAgentScrape={onToggleAllowAgentScrape}
          allowAgentImageGen={allowAgentImageGen}
          onToggleAllowAgentImageGen={onToggleAllowAgentImageGen}
          onResetChatLimits={onResetChatLimits}
        />
      )}

      {activeCharacter && (
        <div className="relative z-10 mx-auto mt-3 flex items-center gap-2 rounded-full border border-[#DEC08A]/30 bg-[#12141A] px-3.5 py-1.5 text-[13px]">
          {activeCharacter.avatarDataUrl ? (
            <img
              src={activeCharacter.avatarDataUrl}
              alt={activeCharacter.name}
              className="h-5 w-5 rounded-full object-cover"
            />
          ) : (
            <span>{activeCharacter.avatarEmoji}</span>
          )}
          <span className="font-medium text-[#FAF0DA]">{activeCharacter.name}</span>
          <button
            type="button"
            onClick={onClearCharacter}
            className="ml-1 rounded-full p-0.5 text-[#8B8B95] hover:bg-white/10 hover:text-[#F5F2EB]"
            title="Quitar Mind"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* EMPTY HERO STATE */}
      {isHeroEmpty ? (
        <div className="animate-tab-enter relative z-10 flex flex-1 flex-col overflow-y-auto px-5 pb-12 pt-14 sm:px-8 sm:pt-16">
          <div className="mx-auto my-auto flex w-full max-w-[820px] flex-col items-center gap-9">
            <div className="flex flex-col items-center gap-5 text-center">
              <UnboundLogo size={54} withGlow />
              <h1 className="font-display text-[clamp(34px,4.4vw,58px)] font-semibold leading-[1.04] tracking-[-0.035em] text-[#F5F2EB] [text-wrap:balance]">
                {activeCharacter ? activeCharacter.name : 'Tus ideas, sin restricciones.'}
              </h1>
              <p className="max-w-[520px] text-[17px] leading-[1.6] text-[#A1A1AA]">
                {activeCharacter
                  ? activeCharacter.tagline
                  : 'Escribe, pide una imagen, genera un video o dicta con tu voz. Todo queda en tu navegador.'}
              </p>
            </div>

            {composerCard}

            {/* 4 Quick Action Cards */}
            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => {
                  if (!webSearchEnabled) onToggleWebSearch();
                  void onSendMessage(
                    'Busca las noticias más importantes de hoy sobre IA open-source',
                    []
                  );
                }}
                className="flex cursor-pointer flex-col gap-2.5 rounded-[18px] border border-white/[0.08] bg-[#0F1116] p-[18px] text-left transition-colors hover:border-[#DEC08A]/35 hover:bg-[#14161D]"
              >
                <Globe className="h-[22px] w-[22px] text-[#DEC08A]" strokeWidth={1.7} />
                <span className="text-[15px] font-semibold text-[#F5F2EB]">Conocer el mundo</span>
                <span className="text-[13px] leading-[1.5] text-[#A1A1AA]">
                  Busca en la web de forma privada.
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenImageStudio}
                className="flex cursor-pointer flex-col gap-2.5 rounded-[18px] border border-white/[0.08] bg-[#0F1116] p-[18px] text-left transition-colors hover:border-[#DEC08A]/35 hover:bg-[#14161D]"
              >
                <ImageIcon className="h-[22px] w-[22px] text-[#DEC08A]" strokeWidth={1.7} />
                <span className="text-[15px] font-semibold text-[#F5F2EB]">Generar una imagen</span>
                <span className="text-[13px] leading-[1.5] text-[#A1A1AA]">
                  Aparece dentro del hilo, en PNG.
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenVideoStudio}
                className="flex cursor-pointer flex-col gap-2.5 rounded-[18px] border border-white/[0.08] bg-[#0F1116] p-[18px] text-left transition-colors hover:border-[#DEC08A]/35 hover:bg-[#14161D]"
              >
                <Video className="h-[22px] w-[22px] text-[#DEC08A]" strokeWidth={1.7} />
                <span className="text-[15px] font-semibold text-[#F5F2EB]">Crear un video</span>
                <span className="text-[13px] leading-[1.5] text-[#A1A1AA]">
                  De texto o de una imagen.
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenCharacters}
                className="flex cursor-pointer flex-col gap-2.5 rounded-[18px] border border-white/[0.08] bg-[#0F1116] p-[18px] text-left transition-colors hover:border-[#DEC08A]/35 hover:bg-[#14161D]"
              >
                <Sparkles className="h-[22px] w-[22px] text-[#DEC08A]" strokeWidth={1.7} />
                <span className="text-[15px] font-semibold text-[#F5F2EB]">Sorpréndeme</span>
                <span className="text-[13px] leading-[1.5] text-[#A1A1AA]">
                  Un Mind elige por ti.
                </span>
              </button>
            </div>

            {/* Demo Banner Pill */}
            {!hasRealKey && (
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-[18px] py-3 text-center text-[14px] text-[#B4B4BC]">
                <span className="inline-flex items-center gap-2 text-[#F5F2EB]">
                  <span className="h-2 w-2 rounded-full bg-[#DEC08A]" />
                  Modo demo activo
                </span>
                <span>Conecta OpenRouter ($0) o Venice para modelos sin censura.</span>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="cursor-pointer font-semibold text-[#DEC08A] transition-colors hover:text-[#FAF0DA]"
                >
                  Configurar API
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ACTIVE CONVERSATION STATE */
        <>
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="relative z-10 flex-1 overflow-y-auto px-5 py-8 sm:px-8"
          >
            <div className="mx-auto max-w-[820px] space-y-9 pb-6">
              {messages.map((msg, idx) => {
                const resolvedModelName =
                  textModels.find((m) => m.id === msg.modelId)?.name ||
                  msg.resolvedModel ||
                  msg.modelId ||
                  'UnboundAI';
                const isLatestAssistant = idx === messages.length - 1 && !isStreaming;

                return (
                  <ChatMessageItem
                    key={msg.id}
                    msg={msg}
                    resolvedModelName={resolvedModelName}
                    activeCharacter={activeCharacter}
                    thinkDuration={thinkDurations[msg.id]}
                    isLatestAssistant={isLatestAssistant}
                    canRegenerate={idx === messages.length - 1 && canRegenerate}
                    isCopied={copiedId === msg.id}
                    isSpeaking={speakingMsgId === msg.id}
                    voiceGender={voiceGender}
                    activeVoiceLabel={speakingMsgId === msg.id ? activeVoiceLabel : ''}
                    onCopy={copyMessage}
                    onToggleSpeak={handleToggleSpeak}
                    onSelectVoiceGender={handleSelectVoiceGender}
                    onRegenerateLast={handleRegenerateClick}
                    onPreviewArtifact={setArtifactPreview}
                  />
                );
              })}

              {/* LIVE STREAMING & THINKING ASSISTANT TURN (Gemini + Grok + AI Studio style) */}
              {isStreaming && (
                <article className="animate-msg-assistant w-full">
                  <div className="mb-3 flex items-center gap-2.5">
                    <div className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#DEC08A]/45 bg-[#11131A] shadow-[0_0_16px_rgba(222,192,138,0.22)]">
                      <span className="animate-thinking-ring absolute inset-0 rounded-full border border-[#DEC08A]/40" />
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
                      <span className="font-display text-[14px] font-semibold tracking-[-0.01em] text-[#FAF0DA]">
                        {activeCharacter
                          ? activeCharacter.name
                          : streamingModelInfo?.name ||
                            textModels.find((m) => m.id === modelId)?.name ||
                            'UnboundAI'}
                      </span>
                      {streamingModelInfo?.provider && (
                        <span className="rounded-full border border-[#DEC08A]/25 bg-[#DEC08A]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#DEC08A]">
                          {streamingModelInfo.provider}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pl-0 sm:pl-9">
                    <ThinkingProcessCard
                      isLive={true}
                      hasContent={Boolean(liveParsed.content)}
                      thinkText={liveParsed.think}
                      toolSteps={streamingToolSteps}
                      sources={streamingSources}
                      modelLabel={
                        streamingModelInfo?.name ||
                        textModels.find((m) => m.id === modelId)?.name
                      }
                      provider={streamingModelInfo?.provider}
                      agentMode={agentMode}
                      webSearchEnabled={webSearchEnabled}
                    />

                    {streamingImages.length > 0 && (
                      <div className="mb-4 space-y-3">
                        {streamingImages.map((img) => (
                          <img
                            key={img.seed}
                            src={img.dataUrl}
                            alt={img.prompt}
                            className="max-h-[420px] w-full rounded-[18px] border border-white/10 object-contain"
                          />
                        ))}
                      </div>
                    )}

                    {liveParsed.content && (
                      <div className="relative">
                        {renderMarkdownWithArtifacts(liveParsed.content, true)}
                        <span
                          className="gemini-stream-caret mt-1.5"
                          aria-label="Generando respuesta"
                        />
                      </div>
                    )}
                  </div>
                </article>
              )}

              {error && (
                <div className="animate-modal-pop flex items-start justify-between gap-3 rounded-[16px] border border-[#FB7185]/30 bg-[#FB7185]/10 p-4 text-[13px] text-[#FDA4AF]">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FB7185]" />
                    <span>{error}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#FB7185]/20 px-3 py-1.5 font-semibold text-[#FFE4E6] hover:bg-[#FB7185]/30"
                  >
                    <Settings className="h-3.5 w-3.5" /> Ajustes
                  </button>
                </div>
              )}

            </div>
          </div>

          <div className="relative z-10 px-5 pb-5 pt-2 sm:px-8">
            {showScrollToBottom && (
              <div className="pointer-events-none absolute -top-11 left-0 right-0 flex justify-center">
                <button
                  type="button"
                  onClick={() => scrollToBottom(true)}
                  className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/[0.14] bg-[#12141C]/95 px-3.5 py-1.5 text-[12px] font-medium text-[#F5F2EB] shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur transition hover:border-[#DEC08A]/45 hover:text-[#FAF0DA]"
                >
                  <ArrowDown className="h-3.5 w-3.5 text-[#DEC08A]" />
                  <span>Ir al final</span>
                </button>
              </div>
            )}
            {composerCard}
          </div>
        </>
      )}

      {artifactPreview && (
        <ArtifactPreviewModal
          language={artifactPreview.language}
          code={artifactPreview.code}
          allowScripts={settings.allowArtifactScripts !== false}
          onClose={() => setArtifactPreview(null)}
        />
      )}
    </div>
  );
}
