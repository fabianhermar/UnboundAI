'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cpu,
  FileSearch,
  Globe,
  Image as ImageIcon,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type { SearchSource, ToolStepRecord } from '@/lib/db';

interface ThinkingProcessCardProps {
  isLive: boolean;
  hasContent: boolean;
  thinkText: string;
  toolSteps: ToolStepRecord[];
  sources?: SearchSource[];
  modelLabel?: string;
  provider?: string;
  agentMode?: boolean;
  webSearchEnabled?: boolean;
  durationSeconds?: number;
  defaultOpen?: boolean;
}

interface TimelineStep {
  id: string;
  title: string;
  detail?: string;
  status: 'running' | 'done' | 'error';
  kind: 'analyze' | 'route' | 'web_search' | 'web_scrape' | 'generate_image' | 'think' | 'write';
}

function StepIcon({ kind, status }: { kind: TimelineStep['kind']; status: TimelineStep['status'] }) {
  if (status === 'running') {
    return (
      <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
        <span className="animate-thinking-ring absolute inset-0 rounded-full bg-[#DEC08A]/25" />
        <Loader2 className="relative h-3.5 w-3.5 animate-spin text-[#DEC08A]" />
      </span>
    );
  }

  if (status === 'error') {
    return <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FB7185]" />;
  }

  switch (kind) {
    case 'web_search':
      return <Globe className="h-3.5 w-3.5 shrink-0 text-[#DEC08A]" />;
    case 'web_scrape':
      return <FileSearch className="h-3.5 w-3.5 shrink-0 text-[#DEC08A]" />;
    case 'generate_image':
      return <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#DEC08A]" />;
    case 'route':
      return <Cpu className="h-3.5 w-3.5 shrink-0 text-[#DEC08A]" />;
    case 'think':
      return <Brain className="h-3.5 w-3.5 shrink-0 text-[#DEC08A]" />;
    default:
      return <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />;
  }
}

export function ThinkingProcessCard({
  isLive,
  hasContent,
  thinkText,
  toolSteps,
  sources = [],
  modelLabel,
  provider,
  agentMode = false,
  webSearchEnabled = false,
  durationSeconds,
  defaultOpen,
}: ThinkingProcessCardProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [userToggled, setUserToggled] = useState<boolean | null>(null);
  const startRef = useRef<number>(Date.now());
  const thinkScrollRef = useRef<HTMLDivElement>(null);

  // Track live elapsed thinking time while streaming before/during thought
  useEffect(() => {
    if (!isLive) return;
    startRef.current = Date.now();
    setElapsedMs(0);

    const interval = window.setInterval(() => {
      setElapsedMs(Date.now() - startRef.current);
    }, 100);

    return () => window.clearInterval(interval);
  }, [isLive]);

  // Freeze timer once content starts flowing and no tools are still running
  const hasRunningTool = toolSteps.some((s) => s.status === 'running');
  const isActivelyThinking = isLive && (!hasContent || hasRunningTool);

  const [frozenSeconds, setFrozenSeconds] = useState<number | null>(null);
  useEffect(() => {
    if (!isLive) {
      setFrozenSeconds(null);
      return;
    }
    if (!isActivelyThinking && frozenSeconds === null && elapsedMs > 0) {
      setFrozenSeconds(Math.max(0.2, elapsedMs / 1000));
    }
  }, [isLive, isActivelyThinking, frozenSeconds, elapsedMs]);

  // Auto-scroll live reasoning preview
  useEffect(() => {
    if (isLive && thinkScrollRef.current) {
      thinkScrollRef.current.scrollTop = thinkScrollRef.current.scrollHeight;
    }
  }, [isLive, thinkText]);

  const isOpen =
    userToggled !== null ? userToggled : defaultOpen !== undefined ? defaultOpen : isActivelyThinking;

  // Build real + contextual timeline steps
  const steps: TimelineStep[] = [];

  if (isLive) {
    steps.push({
      id: 'analyze-prompt',
      title: 'Analizando tu consulta y contexto',
      detail: agentMode
        ? 'Evaluando si se requieren herramientas externas o razonamiento profundo'
        : 'Interpretando intención y contexto de la conversación',
      status: elapsedMs > 450 || Boolean(modelLabel) || hasContent || toolSteps.length > 0 ? 'done' : 'running',
      kind: 'analyze',
    });

    if (modelLabel) {
      steps.push({
        id: 'route-model',
        title: `Conectado con ${modelLabel}`,
        detail: provider ? `Proveedor activo: ${provider.toUpperCase()}` : undefined,
        status: 'done',
        kind: 'route',
      });
    }
  }

  for (const step of toolSteps) {
    steps.push({
      id: step.id,
      title: step.label,
      detail: step.detail,
      status: step.status,
      kind:
        step.tool === 'auto_route'
          ? 'route'
          : step.tool === 'web_search'
            ? 'web_search'
            : step.tool === 'web_scrape'
              ? 'web_scrape'
              : 'generate_image',
    });
  }

  if (sources.length > 0 && !toolSteps.some((s) => s.tool === 'web_search')) {
    steps.push({
      id: 'web-sources-summary',
      title: `${sources.length} fuentes web verificadas`,
      detail: sources
        .slice(0, 3)
        .map((s) => s.title)
        .join(' · '),
      status: 'done',
      kind: 'web_search',
    });
  }

  if (thinkText) {
    steps.push({
      id: 'internal-reasoning',
      title: isActivelyThinking ? 'Razonando paso a paso' : 'Razonamiento completado',
      status: isActivelyThinking && !hasContent ? 'running' : 'done',
      kind: 'think',
    });
  } else if (isLive && !hasContent && !hasRunningTool && elapsedMs > 500) {
    steps.push({
      id: 'synthesizing',
      title: webSearchEnabled
        ? 'Contrastando información y redactando'
        : elapsedMs > 2200
          ? 'Estructurando la mejor respuesta'
          : 'Procesando respuesta',
      status: 'running',
      kind: 'write',
    });
  }

  // Determine headline label
  const activeTool = toolSteps.find((s) => s.status === 'running');
  let headerLabel = 'Proceso de pensamiento';
  if (isActivelyThinking) {
    if (activeTool) {
      headerLabel = `${activeTool.label}…`;
    } else if (thinkText) {
      headerLabel = 'Razonando paso a paso…';
    } else if (elapsedMs < 900) {
      headerLabel = 'Analizando tu consulta…';
    } else if (agentMode) {
      headerLabel = 'Ejecutando pasos del agente…';
    } else {
      headerLabel = 'Pensando y estructurando…';
    }
  } else {
    const secs = durationSeconds ?? frozenSeconds;
    const secLabel = secs !== null && secs !== undefined ? `durante ${secs.toFixed(1)} s` : '';
    const countLabel = steps.length > 1 ? ` · ${steps.length} pasos` : '';
    headerLabel = secLabel ? `Pensó ${secLabel}${countLabel}` : `Proceso de pensamiento${countLabel}`;
  }

  const displaySeconds = isActivelyThinking
    ? `${(elapsedMs / 1000).toFixed(1)} s`
    : (durationSeconds ?? frozenSeconds) !== null && (durationSeconds ?? frozenSeconds) !== undefined
      ? `${(durationSeconds ?? frozenSeconds)!.toFixed(1)} s`
      : null;

  return (
    <div
      className={`mb-3.5 overflow-hidden rounded-[16px] border transition-colors ${
        isActivelyThinking
          ? 'border-[#DEC08A]/25 bg-[#0D0F15]'
          : 'border-white/[0.08] bg-[#0B0D12]/90'
      }`}
    >
      {/* Header button */}
      <button
        type="button"
        onClick={() => setUserToggled((prev) => (prev === null ? !isOpen : !prev))}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.025]"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {/* Grok / AI Studio style orbital spark indicator */}
          {isActivelyThinking ? (
            <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
              <span
                className="animate-thinking-orbit absolute inset-0 rounded-full"
                style={{
                  background:
                    'conic-gradient(from 0deg, transparent 0deg, rgba(222,192,138,0.9) 120deg, transparent 260deg)',
                  WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 0)',
                  mask: 'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 0)',
                }}
              />
              <span className="h-1.5 w-1.5 rounded-full bg-[#FAF0DA] shadow-[0_0_8px_rgba(222,192,138,0.9)]" />
            </span>
          ) : (
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DEC08A]/12 text-[#DEC08A]">
              <Sparkles className="h-3 w-3" />
            </span>
          )}

          <span
            className={`truncate text-[13px] font-medium ${
              isActivelyThinking ? 'thinking-shimmer-text' : 'text-[#C4C4CC]'
            }`}
          >
            {headerLabel}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {displaySeconds && isActivelyThinking && (
            <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[#A1A1AA]">
              {displaySeconds}
            </span>
          )}
          <span className="text-[#8B8B95]">
            {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </span>
        </div>
      </button>

      {/* Expandable timeline & reasoning content */}
      {isOpen && (
        <div className="border-t border-white/[0.06] px-4 py-3">
          {steps.length > 0 && (
            <ol className="relative space-y-2.5 border-l border-white/[0.1] pl-4">
              {steps.map((step) => (
                <li key={step.id} className="relative">
                  <span className="absolute -left-[25px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0D0F15]">
                    <StepIcon kind={step.kind} status={step.status} />
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-[12.5px] font-medium leading-snug ${
                        step.status === 'running' ? 'text-[#FAF0DA]' : 'text-[#D4D4D8]'
                      }`}
                    >
                      {step.title}
                    </p>
                    {step.detail && (
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#8B8B95]">
                        {step.detail}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}

          {thinkText && (
            <div
              ref={thinkScrollRef}
              className={`${
                steps.length > 0 ? 'mt-3 border-t border-white/[0.06] pt-3' : ''
              } max-h-56 overflow-y-auto pr-1 text-[12.5px] leading-[1.65] text-[#9E9EA8]`}
            >
              <div className="whitespace-pre-wrap font-sans">{thinkText}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
