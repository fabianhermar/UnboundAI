'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowUp,
  Square,
  Copy,
  Check,
  AlertCircle,
  Settings,
  X,
  Globe,
  Paperclip,
  FileText,
  RotateCcw,
  SlidersHorizontal,
  Download,
  ExternalLink,
  Bot,
  MessageSquare,
  Brain,
  ChevronDown,
  ChevronRight,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  EyeOff,
  Loader2,
  CheckCircle2,
  Play,
  Image as ImageIcon,
  Film,
  Sparkles,
  KeyRound,
  Zap,
  Coins,
  Crown,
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
import { ModelSelector } from './ModelSelector';
import { ArtifactPreviewModal } from './ArtifactPreviewModal';
import { UnboundLogo } from './UnboundLogo';
import { HeroVideoBackground } from './HeroVideoBackground';

type ExecutionProfile = 'quality' | 'speed' | 'cost';

const EXECUTION_PROFILES: Record<
  ExecutionProfile,
  { label: string; desc: string; icon: typeof Crown }
> = {
  quality: {
    label: 'Calidad',
    desc: 'El mejor modelo para cada trabajo',
    icon: Crown,
  },
  speed: {
    label: 'Velocidad',
    desc: 'Modelos más rápidos, esperas más cortas',
    icon: Zap,
  },
  cost: {
    label: 'Coste',
    desc: 'Menos créditos por ejecución',
    icon: Coins,
  },
};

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
  onOpenVideoStudio: () => void;
  initialPrompt?: string;
}

function extractThinkAndContent(raw: string, externalReasoning?: string) {
  let think = externalReasoning?.trim() ?? '';
  let content = raw;

  const thinkMatch = content.match(/<think>([\s\S]*?)(?:<\/think>|$)/i);
  if (thinkMatch) {
    const inner = thinkMatch[1].trim();
    if (inner) think = think ? `${think}\n${inner}` : inner;
    content = content.replace(/<think>[\s\S]*?(?:<\/think>|$)/i, '').trim();
  }
  return { think, content };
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
  onOpenVideoStudio,
  initialPrompt,
}: ChatViewProps) {
  const [input, setInput] = useState(initialPrompt ?? '');
  const [attachments, setAttachments] = useState<MessageAttachment[]>([]);
  const [attachmentNotice, setAttachmentNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showParams, setShowParams] = useState(false);
  const [expandedThink, setExpandedThink] = useState<Record<string, boolean>>({});
  const [artifactPreview, setArtifactPreview] = useState<{ language: string; code: string } | null>(
    null
  );
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [execProfile, setExecProfile] = useState<ExecutionProfile>('quality');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [profilePos, setProfilePos] = useState<{ left: number; top?: number; bottom?: number } | null>(
    null
  );

  const profileBtnRef = useRef<HTMLButtonElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const isHeroEmpty = messages.length === 0 && !isStreaming;
  const hasRealKey = Boolean(
    settings.openrouterKey.trim() || settings.veniceKey.trim() || settings.customBaseUrl.trim()
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, streamingText, streamingToolSteps.length, streamingImages.length]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const updateProfilePos = useCallback(() => {
    const btn = profileBtnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const width = 280;
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
    const spaceBelow = window.innerHeight - rect.bottom;
    if (spaceBelow < 220 && rect.top > spaceBelow) {
      setProfilePos({ left, bottom: window.innerHeight - rect.top + 8 });
    } else {
      setProfilePos({ left, top: rect.bottom + 8 });
    }
  }, []);

  useEffect(() => {
    if (!profileMenuOpen) return;
    updateProfilePos();
    function onDown(e: MouseEvent) {
      const t = e.target as Node;
      if (profileBtnRef.current?.contains(t) || profileMenuRef.current?.contains(t)) return;
      setProfileMenuOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', updateProfilePos);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', updateProfilePos);
    };
  }, [profileMenuOpen, updateProfilePos]);

  function selectExecutionProfile(profile: ExecutionProfile) {
    setExecProfile(profile);
    setProfileMenuOpen(false);

    // Smartly suggest a matching model if the user already configured API keys
    if (!hasRealKey) return;
    const hasVenice = Boolean(settings.veniceKey.trim());
    const hasOR = Boolean(settings.openrouterKey.trim());

    if (profile === 'cost') {
      const freeMatch = textModels.find((m) => m.provider === 'openrouter' && m.isFree);
      if (hasOR && freeMatch) {
        onModelChange(freeMatch.id);
        return;
      }
    } else if (profile === 'speed') {
      const fastMatch = textModels.find(
        (m) =>
          ((hasVenice && m.provider === 'venice') || (hasOR && m.provider === 'openrouter')) &&
          /flash|lightning|turbo|mini|nano/i.test(m.apiModelId)
      );
      if (fastMatch) {
        onModelChange(fastMatch.id);
        return;
      }
    } else if (profile === 'quality') {
      const bestMatch = textModels.find(
        (m) =>
          (hasVenice && m.apiModelId === 'venice-uncensored-1-2') ||
          (hasOR && /ultra|gemma-4-31b/i.test(m.apiModelId))
      );
      if (bestMatch) {
        onModelChange(bestMatch.id);
      }
    }
  }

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

  function toggleSpeak(msgId: string, text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const clean = text.replace(/[#*`>_~]/g, ' ').slice(0, 3500);
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'es-ES';
    utter.onend = () => setSpeakingMsgId(null);
    utter.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utter);
  }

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

  async function copyMessage(id: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  function exportChatMarkdown() {
    if (messages.length === 0) return;
    const md = messages
      .map((m) => `### ${m.role === 'user' ? 'Usuario' : 'UnboundAI'}\n\n${m.content}\n`)
      .join('\n---\n\n');
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `unboundai-chat-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function renderMarkdownWithArtifacts(content: string) {
    return (
      <div className="prose-chat">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            a({ href, children, ...props }) {
              const safeHref =
                typeof href === 'string' && /^(https?:|mailto:)/i.test(href.trim())
                  ? href.trim()
                  : '#';
              return (
                <a
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  {...props}
                >
                  {children}
                </a>
              );
            },
            code({ className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || '');
              const lang = match?.[1]?.toLowerCase() ?? '';
              const codeStr = String(children).replace(/\n$/, '');
              const isBlock = Boolean(match) || codeStr.includes('\n');
              const canPreview = lang === 'html' || lang === 'svg' || lang === 'mermaid';

              if (!isBlock) {
                return (
                  <code className={className} {...props}>
                    {children}
                  </code>
                );
              }

              return (
                <div className="my-2 overflow-hidden rounded-xl border border-white/[0.08] bg-[#090a0d]">
                  <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.03] px-3 py-1.5 text-[11px] text-zinc-400">
                    <span className="font-mono uppercase">{lang || 'code'}</span>
                    <div className="flex items-center gap-1.5">
                      {canPreview && (
                        <button
                          type="button"
                          onClick={() => setArtifactPreview({ language: lang, code: codeStr })}
                          className="inline-flex items-center gap-1 rounded-md bg-[#d6b47c]/15 px-2 py-0.5 font-medium text-[#e8cba0] hover:bg-[#d6b47c]/25"
                        >
                          <Play className="h-3 w-3" /> Vista previa
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void navigator.clipboard.writeText(codeStr)}
                        className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-zinc-400 hover:bg-white/10 hover:text-zinc-100"
                      >
                        <Copy className="h-3 w-3" /> Copiar
                      </button>
                    </div>
                  </div>
                  <pre className="!my-0 !border-0 !rounded-none">
                    <code className={className} {...props}>
                      {children}
                    </code>
                  </pre>
                </div>
              );
            },
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    );
  }

  const lastMessage = messages[messages.length - 1];
  const canRegenerate = !isStreaming && lastMessage?.role === 'assistant';
  const liveParsed = extractThinkAndContent(streamingText, streamingReasoning);
  const ActiveProfileIcon = EXECUTION_PROFILES[execProfile].icon;

  const composerCard = (
    <div className="w-full max-w-[700px] mx-auto">
      {attachmentNotice && (
        <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-[11px] text-amber-200">
          <span>{attachmentNotice}</span>
          <button
            type="button"
            onClick={() => setAttachmentNotice(null)}
            className="text-amber-300 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      {attachments.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="animate-modal-pop flex items-center gap-2 rounded-xl border border-[#D6B47C]/25 bg-[#141317]/90 px-2.5 py-1.5 text-xs text-zinc-200 backdrop-blur"
            >
              {att.type === 'image' && att.dataUrl ? (
                <img src={att.dataUrl} alt={att.name} className="h-7 w-7 rounded object-cover" />
              ) : (
                <FileText className="h-4 w-4 text-[#d6b47c]" />
              )}
              <span className="max-w-[140px] truncate">{att.name}</span>
              <button
                type="button"
                onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                className="rounded p-0.5 text-zinc-400 hover:bg-white/10 hover:text-zinc-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Floating Glassmorphic Composer Shell */}
      <div className="overflow-hidden rounded-[26px] border border-[#DEC08A]/20 bg-[#111217]/85 shadow-[0_24px_80px_rgba(0,0,0,0.7)] backdrop-blur-2xl transition-all duration-300 focus-within:border-[#DEC08A]/45 focus-within:shadow-[0_24px_90px_rgba(0,0,0,0.8),0_0_40px_rgba(214,180,124,0.1)]">
        {isHeroEmpty && !hasRealKey && (
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] bg-white/[0.03] px-4 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#d6b47c]/15 text-[#d6b47c]">
                <KeyRound className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 text-left">
                <div className="truncate text-xs font-medium text-zinc-100">Modo Demo activo</div>
                <div className="truncate text-[11px] text-zinc-400">
                  Conecta OpenRouter gratis ($0) o Venice API para modelos sin censura.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              className="unbound-gold-btn shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold transition"
            >
              Configurar API
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-3.5">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.txt,.md,.json,.csv,.js,.ts,.tsx,.py,.html,.css,.sql,.xml"
            onChange={(e) => void handleFileSelect(e)}
            className="hidden"
          />

          <textarea
            rows={isHeroEmpty ? 2 : 1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              agentMode
                ? 'Generar imágenes a partir de descripciones, buscar o preguntar cualquier cosa...'
                : 'Escribe tu mensaje sin restricciones...'
            }
            className="max-h-40 w-full resize-none bg-transparent px-1.5 pt-0.5 pb-2 text-[14px] text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />

          {input.length > Math.floor(maxInputChars * 0.7) && (
            <div
              className={`mb-1 flex items-center justify-end px-1.5 font-mono text-[10px] ${
                isOverInputLimit ? 'text-rose-400' : 'text-zinc-500'
              }`}
            >
              {input.length.toLocaleString()} / {maxInputChars.toLocaleString()} caracteres
              {isOverInputLimit ? ' · Límite superado (ajustable en ⚙️)' : ''}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Multimedia Attach */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.06] bg-white/[0.03] text-zinc-300 transition hover:border-[#DEC08A]/40 hover:bg-white/[0.08] hover:text-[#FAF0DA]"
                title="Agregar elemento multimedia (imágenes o documentos)"
              >
                <Paperclip className="h-3.5 w-3.5" />
              </button>

              {/* Agent / Classic Selector */}
              <button
                type="button"
                onClick={() => onToggleAgentMode(!agentMode)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  agentMode
                    ? 'border-[#D6B47C]/35 bg-[#D6B47C]/15 text-[#FAF0DA]'
                    : 'border-white/[0.07] bg-white/[0.03] text-zinc-400 hover:text-zinc-200'
                }`}
                title="Cambiar entre Agente automático y Chat clásico"
              >
                {agentMode ? (
                  <Bot className="h-3.5 w-3.5 text-[#DEC08A]" />
                ) : (
                  <MessageSquare className="h-3.5 w-3.5" />
                )}
                <span>{agentMode ? 'Agente' : 'Clásico'}</span>
              </button>

              {/* Quality / Speed / Cost Selector */}
              <button
                ref={profileBtnRef}
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-zinc-200 transition hover:border-[#DEC08A]/35 hover:bg-white/[0.08]"
                title="Elegir prioridad: Calidad, Velocidad o Coste"
              >
                <ActiveProfileIcon className="h-3.5 w-3.5 text-[#DEC08A]" />
                <span>{EXECUTION_PROFILES[execProfile].label}</span>
                <ChevronDown
                  className={`h-3 w-3 text-zinc-400 transition-transform ${
                    profileMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Model Selector */}
              <ModelSelector
                models={textModels}
                selectedId={modelId}
                onSelect={onModelChange}
                compact
              />

              {/* Web Search Toggle */}
              <button
                type="button"
                onClick={onToggleWebSearch}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  webSearchEnabled
                    ? 'border-[#d6b47c]/40 bg-[#d6b47c]/15 text-[#e8cba0]'
                    : 'border-transparent text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200'
                }`}
                title="Forzar búsqueda web privada"
              >
                <Globe className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Web</span>
              </button>
            </div>

            {/* Circular Ivory/Gold Action Button */}
            <div className="flex items-center gap-1.5">
              {isStreaming ? (
                <button
                  type="button"
                  onClick={onStopStreaming}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-500/20 text-rose-300 transition hover:scale-105 hover:bg-rose-500/30"
                  title="Detener generación"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                </button>
              ) : input.trim() || attachments.length > 0 ? (
                <button
                  type="submit"
                  className="unbound-gold-btn flex h-9 w-9 items-center justify-center rounded-full transition duration-200 hover:scale-105 active:scale-95"
                  title="Enviar"
                >
                  <ArrowUp className="h-4 w-4 stroke-[2.4]" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={toggleSpeechRecognition}
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition duration-200 hover:scale-105 active:scale-95 ${
                    isListening
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-[#f4f1ea] text-zinc-950 shadow-md hover:bg-white'
                  }`}
                  title={isListening ? 'Detener dictado' : 'Dictar por voz'}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* Portal Popover for Quality / Speed / Cost */}
      {profileMenuOpen &&
        profilePos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={profileMenuRef}
            style={{
              position: 'fixed',
              left: profilePos.left,
              top: profilePos.top,
              bottom: profilePos.bottom,
              width: 280,
            }}
            className="animate-modal-pop z-[9999] rounded-2xl border border-[#DEC08A]/20 bg-[#0d0e13]/98 p-1.5 shadow-[0_24px_70px_rgba(0,0,0,0.88)] backdrop-blur-2xl"
          >
            {(Object.keys(EXECUTION_PROFILES) as ExecutionProfile[]).map((key) => {
              const item = EXECUTION_PROFILES[key];
              const Icon = item.icon;
              const active = execProfile === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectExecutionProfile(key)}
                  className={`flex w-full items-start gap-2.5 rounded-xl p-2.5 text-left transition ${
                    active
                      ? 'bg-[#D6B47C]/15 text-[#FAF0DA] ring-1 ring-[#D6B47C]/35'
                      : 'text-zinc-300 hover:bg-white/[0.05]'
                  }`}
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-[#DEC08A]">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-xs font-semibold text-[#FAF0DA]">
                      {item.label}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-zinc-400">{item.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#090a0e]">
      {/* Hero Video Background — visible ONLY in empty state, fades smoothly away when chatting */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          isHeroEmpty ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {isHeroEmpty && <HeroVideoBackground />}
      </div>

      {/* Top Minimal Header */}
      <header className="relative z-10 flex items-center justify-between gap-2 px-5 py-3.5">
        <button
          type="button"
          onClick={() => onToggleAgentMode(!agentMode)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DEC08A] transition hover:text-[#FAF0DA]"
        >
          {agentMode ? (
            <>
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Usar el chat clásico</span>
              <ExternalLink className="h-3 w-3 opacity-80" />
            </>
          ) : (
            <>
              <Bot className="h-3.5 w-3.5" />
              <span>Usar el chat agéntico</span>
              <ExternalLink className="h-3 w-3 opacity-80" />
            </>
          )}
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleIncognito}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
              incognitoMode
                ? 'border-violet-400/40 bg-violet-500/20 text-violet-200'
                : 'border-white/[0.08] bg-black/35 text-zinc-400 backdrop-blur hover:text-zinc-100'
            }`}
            title="Modo Incógnito: no guarda nada en IndexedDB"
          >
            <EyeOff className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{incognitoMode ? 'Incógnito' : 'Efímero'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowParams((v) => !v)}
            className={`rounded-full border p-1.5 transition ${
              showParams
                ? 'border-[#d6b47c]/40 bg-[#d6b47c]/15 text-[#e8cba0]'
                : 'border-white/[0.08] bg-black/35 text-zinc-400 backdrop-blur hover:text-zinc-100'
            }`}
            title="Temperatura y System Prompt"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={exportChatMarkdown}
              className="rounded-full border border-white/[0.08] bg-black/35 p-1.5 text-zinc-400 backdrop-blur transition hover:text-zinc-100"
              title="Exportar conversación (.md)"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </header>

      {incognitoMode && (
        <div className="relative z-10 mx-auto mb-1 inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-[11px] text-violet-200 backdrop-blur">
          <EyeOff className="h-3 w-3" />
          <span>Modo Incógnito activo: no se guarda en historial local</span>
        </div>
      )}

      {showParams && (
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
      )}

      {activeCharacter && (
        <div className="relative z-10 mx-auto mb-2 flex items-center gap-2 rounded-full border border-[#d6b47c]/30 bg-[#14161b]/85 px-3.5 py-1.5 text-xs backdrop-blur">
          {activeCharacter.avatarDataUrl ? (
            <img
              src={activeCharacter.avatarDataUrl}
              alt={activeCharacter.name}
              className="h-5 w-5 rounded-full object-cover"
            />
          ) : (
            <span>{activeCharacter.avatarEmoji}</span>
          )}
          <span className="font-medium text-[#e8cba0]">{activeCharacter.name}</span>
          <button
            type="button"
            onClick={onClearCharacter}
            className="ml-1 rounded-full p-0.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            title="Quitar personaje"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* HERO STATE */}
      {isHeroEmpty ? (
        <div className="animate-tab-enter relative z-10 flex flex-1 flex-col items-center justify-between px-4 pb-6 pt-4">
          <div className="flex flex-1 w-full flex-col items-center justify-center -mt-6">
            <div className="mb-6 text-center">
              <UnboundLogo size={58} withGlow className="mx-auto" />
              <h2 className="mt-4 font-display text-3xl sm:text-[42px] font-semibold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
                {activeCharacter ? activeCharacter.name : 'Tus ideas, sin restricciones.'}
              </h2>
              {activeCharacter && (
                <p className="mt-1.5 text-sm text-zinc-300">{activeCharacter.tagline}</p>
              )}
            </div>

            {composerCard}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!webSearchEnabled) onToggleWebSearch();
                  void onSendMessage(
                    'Busca las noticias más importantes de hoy sobre IA open-source',
                    []
                  );
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#14151a]/80 px-3.5 py-2 text-xs font-medium text-zinc-200 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-[#DEC08A]/40 hover:bg-[#1c1a17]"
              >
                <Globe className="h-3.5 w-3.5 text-[#DEC08A]" />
                Conocer el mundo
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!agentMode) onToggleAgentMode(true);
                  void onSendMessage(
                    'Genera una imagen cinematográfica de un faro solitario en un océano oscuro bajo tormenta eléctrica',
                    []
                  );
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#14151a]/80 px-3.5 py-2 text-xs font-medium text-zinc-200 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-[#DEC08A]/40 hover:bg-[#1c1a17]"
              >
                <ImageIcon className="h-3.5 w-3.5 text-[#DEC08A]" />
                Generar cualquier imagen
              </button>

              <button
                type="button"
                onClick={onOpenVideoStudio}
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#14151a]/80 px-3.5 py-2 text-xs font-medium text-zinc-200 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-[#DEC08A]/40 hover:bg-[#1c1a17]"
              >
                <Film className="h-3.5 w-3.5 text-[#DEC08A]" />
                Crear vídeo de IA
              </button>

              <button
                type="button"
                onClick={() =>
                  void onSendMessage(
                    'Sorpréndeme con un relato breve cyberpunk lleno de atmósfera y un diagrama mermaid de su mundo',
                    []
                  )
                }
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#14151a]/80 px-3.5 py-2 text-xs font-medium text-zinc-200 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-[#DEC08A]/40 hover:bg-[#1c1a17]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FAF0DA]" />
                Sorpréndeme
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleAgentMode(!agentMode)}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-300/80 transition hover:text-[#FAF0DA]"
          >
            <span>
              {agentMode
                ? '¿Buscas otros modelos? Ve al chat clásico.'
                : '¿Quieres herramientas automáticas? Vuelve al chat agéntico.'}
            </span>
            <ExternalLink className="h-3 w-3" />
          </button>
        </div>
      ) : (
        /* ACTIVE CONVERSATION STATE (clean dark canvas + iMessage spring animations) */
        <>
          <div className="relative z-10 flex-1 overflow-y-auto px-4 py-4">
            <div className="mx-auto max-w-3xl space-y-5">
              {messages.map((msg, idx) => {
                const parsed =
                  msg.role === 'assistant'
                    ? extractThinkAndContent(msg.content, msg.reasoning)
                    : { think: '', content: msg.content };
                const thinkOpen = Boolean(expandedThink[msg.id]);

                return (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === 'user'
                        ? 'justify-end animate-msg-user'
                        : 'justify-start animate-msg-assistant'
                    }`}
                  >
                    <div
                      className={`group relative max-w-[90%] rounded-2xl px-4 py-3 text-sm ${
                        msg.role === 'user'
                          ? 'rounded-br-md bg-gradient-to-br from-[#2a2114] via-[#1c1711] to-[#161418] text-[#FAF0DA] ring-1 ring-[#D6B47C]/30 shadow-[0_8px_24px_rgba(0,0,0,0.35)]'
                          : 'rounded-bl-md bg-[#121318] text-zinc-200 ring-1 ring-white/[0.07]'
                      }`}
                    >
                      {msg.role === 'assistant' && (msg.resolvedModel || msg.modelId) && (
                        <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] text-zinc-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#DEC08A]" />
                          <span className="font-medium text-[#DEC08A]">
                            {textModels.find((m) => m.id === msg.modelId)?.name ||
                              msg.resolvedModel ||
                              msg.modelId}
                          </span>
                          {msg.resolvedModel &&
                            msg.resolvedModel !==
                              textModels.find((m) => m.id === msg.modelId)?.apiModelId && (
                              <span className="text-zinc-500">({msg.resolvedModel})</span>
                            )}
                          {msg.provider && (
                            <span className="uppercase text-zinc-600">· {msg.provider}</span>
                          )}
                        </div>
                      )}

                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="mb-2.5 flex flex-wrap gap-2">
                          {msg.attachments.map((att) =>
                            att.type === 'image' && att.dataUrl ? (
                              <img
                                key={att.id}
                                src={att.dataUrl}
                                alt={att.name}
                                className="h-24 w-24 rounded-lg border border-white/10 object-cover"
                              />
                            ) : (
                              <span
                                key={att.id}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/40 px-2.5 py-1 text-xs text-zinc-300"
                              >
                                <FileText className="h-3.5 w-3.5 text-[#d6b47c]" />
                                {att.name}
                              </span>
                            )
                          )}
                        </div>
                      )}

                      {msg.toolSteps && msg.toolSteps.length > 0 && (
                        <div className="mb-2.5 flex flex-wrap gap-1.5">
                          {msg.toolSteps.map((step) => (
                            <span
                              key={step.id}
                              className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-black/40 px-2.5 py-0.5 text-[11px] text-zinc-300"
                            >
                              <CheckCircle2 className="h-3 w-3 text-[#d6b47c]" />
                              {step.label}
                            </span>
                          ))}
                        </div>
                      )}

                      {parsed.think && (
                        <div className="mb-3 rounded-xl border border-white/[0.07] bg-black/35">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedThink((prev) => ({ ...prev, [msg.id]: !thinkOpen }))
                            }
                            className="flex w-full items-center justify-between px-3 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <Brain className="h-3.5 w-3.5 text-[#d6b47c]" />
                              Proceso de pensamiento
                            </span>
                            {thinkOpen ? (
                              <ChevronDown className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5" />
                            )}
                          </button>
                          {thinkOpen && (
                            <div className="border-t border-white/[0.06] px-3 py-2.5 text-xs leading-relaxed text-zinc-400 whitespace-pre-wrap">
                              {parsed.think}
                            </div>
                          )}
                        </div>
                      )}

                      {msg.generatedImages && msg.generatedImages.length > 0 && (
                        <div className="mb-3 space-y-2">
                          {msg.generatedImages.map((img) => (
                            <div
                              key={img.seed}
                              className="relative overflow-hidden rounded-xl border border-white/10 bg-black"
                            >
                              <img
                                src={img.dataUrl}
                                alt={img.prompt}
                                className="max-h-96 w-full object-contain"
                              />
                              <a
                                href={img.dataUrl}
                                download={`unbound-agent-${img.seed}.png`}
                                className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/80 px-2.5 py-1 text-[11px] font-medium text-zinc-100 backdrop-blur hover:bg-[#f4f1ea] hover:text-zinc-950"
                              >
                                <Download className="h-3 w-3" /> Descargar
                              </a>
                            </div>
                          ))}
                        </div>
                      )}

                      {msg.role === 'assistant' ? (
                        renderMarkdownWithArtifacts(parsed.content)
                      ) : (
                        <p className="whitespace-pre-wrap leading-relaxed">{parsed.content}</p>
                      )}

                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-3 border-t border-white/[0.07] pt-2.5">
                          <div className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                            <Globe className="h-3 w-3 text-[#d6b47c]" /> Fuentes web
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.sources.map((src, sIdx) => (
                              <a
                                key={src.url}
                                href={src.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex max-w-[220px] items-center gap-1 truncate rounded-full border border-white/[0.08] bg-black/40 px-2.5 py-1 text-[11px] text-zinc-300 transition hover:border-[#d6b47c]/40 hover:text-[#e8cba0]"
                                title={src.title}
                              >
                                <span className="font-mono text-[10px] text-[#d6b47c]">
                                  [{sIdx + 1}]
                                </span>
                                <span className="truncate">{src.title}</span>
                                <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-60" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {msg.role === 'assistant' && (
                        <div className="mt-2 flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => void copyMessage(msg.id, parsed.content)}
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-zinc-500 hover:bg-white/10 hover:text-zinc-200"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-400" /> Copiado
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /> Copiar
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSpeak(msg.id, parsed.content)}
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-zinc-500 hover:bg-white/10 hover:text-zinc-200"
                          >
                            {speakingMsgId === msg.id ? (
                              <>
                                <VolumeX className="h-3 w-3 text-[#d6b47c]" /> Detener
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3 w-3" /> Escuchar
                              </>
                            )}
                          </button>
                          {idx === messages.length - 1 && canRegenerate && (
                            <button
                              type="button"
                              onClick={() => void onRegenerateLast()}
                              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-zinc-500 hover:bg-white/10 hover:text-zinc-200"
                            >
                              <RotateCcw className="h-3 w-3" /> Regenerar
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {isStreaming && (
                <div className="animate-msg-assistant flex justify-start">
                  <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-[#121318] px-4 py-3 text-sm text-zinc-200 ring-1 ring-white/[0.07]">
                    {streamingModelInfo && (
                      <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] text-zinc-400">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#DEC08A]" />
                        <span className="font-medium text-[#DEC08A]">
                          {streamingModelInfo.name}
                        </span>
                        <span className="text-zinc-500">({streamingModelInfo.apiModelId})</span>
                        <span className="uppercase text-zinc-600">
                          · {streamingModelInfo.provider}
                        </span>
                      </div>
                    )}
                    {streamingToolSteps.length > 0 && (
                      <div className="mb-2.5 flex flex-wrap gap-1.5">
                        {streamingToolSteps.map((step) => (
                          <span
                            key={step.id}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-black/40 px-2.5 py-0.5 text-[11px] text-zinc-300"
                          >
                            {step.status === 'running' ? (
                              <Loader2 className="h-3 w-3 animate-spin text-[#d6b47c]" />
                            ) : (
                              <CheckCircle2 className="h-3 w-3 text-[#d6b47c]" />
                            )}
                            {step.label}
                          </span>
                        ))}
                      </div>
                    )}

                    {liveParsed.think && (
                      <div className="mb-2.5 rounded-xl border border-white/[0.07] bg-black/35 px-3 py-2 text-xs text-zinc-400">
                        <div className="mb-1 inline-flex items-center gap-1.5 font-medium text-[#d6b47c]">
                          <Brain className="h-3.5 w-3.5 animate-pulse" /> Razonando...
                        </div>
                        <p className="line-clamp-3 whitespace-pre-wrap">{liveParsed.think}</p>
                      </div>
                    )}

                    {streamingImages.length > 0 && (
                      <div className="mb-3 space-y-2">
                        {streamingImages.map((img) => (
                          <img
                            key={img.seed}
                            src={img.dataUrl}
                            alt={img.prompt}
                            className="max-h-96 w-full rounded-xl border border-white/10 object-contain"
                          />
                        ))}
                      </div>
                    )}

                    {streamingSources.length > 0 && streamingToolSteps.length === 0 && (
                      <div className="mb-2 flex items-center gap-1.5 text-[11px] text-[#d6b47c]">
                        <Globe className="h-3 w-3" />
                        <span>{streamingSources.length} fuentes web encontradas</span>
                      </div>
                    )}

                    {liveParsed.content ? (
                      renderMarkdownWithArtifacts(liveParsed.content)
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-[#d6b47c]" />
                        {agentMode ? 'Ejecutando agente...' : 'Pensando...'}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {error && (
                <div className="animate-modal-pop flex items-start justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{error}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-rose-500/20 px-2.5 py-1 font-medium text-rose-100 hover:bg-rose-500/30"
                  >
                    <Settings className="h-3 w-3" /> Ajustes
                  </button>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          </div>

          <div className="relative z-10 px-4 pb-4 pt-2">{composerCard}</div>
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

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
