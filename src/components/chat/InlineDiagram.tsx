'use client';

import { useEffect, useId, useState } from 'react';
import { Check, Code2, Copy, Eye, Maximize2, AlertTriangle } from 'lucide-react';

interface InlineDiagramProps {
  language: 'mermaid' | 'svg';
  code: string;
  onExpand: () => void;
}

let mermaidInitialized = false;

/**
 * Auto-repairs the most common LLM Mermaid syntax mistakes without altering valid diagrams:
 * - Unquoted square-bracket node labels containing parentheses, slashes, colons, or `\n`,
 *   e.g. `GW[API Gateway\n(Kong / Traefik)]` -> `GW["API Gateway<br/>(Kong / Traefik)"]`
 * - Unquoted diamond `{...}` labels containing parentheses or `\n`
 */
function sanitizeMermaidCode(raw: string): string {
  return raw
    .split('\n')
    .map((line) => {
      // Skip comments, directives, subgraph headers, and style/class lines
      if (/^\s*(%%|subgraph\b|end\b|classDef\b|class\b|style\b|linkStyle\b|click\b)/i.test(line)) {
        return line;
      }

      // Quote unquoted node labels `ID[Label with (parens) or \n]`
      let fixed = line.replace(
        /(\b[A-Za-z0-9_-]+)\[([^\]"]+)\]/g,
        (_match, id: string, label: string) => {
          // Skip special bracket shapes like [[subroutine]], [(cylinder)], [/parallelogram/], [\trapezoid\]
          if (
            label.startsWith('[') ||
            label.startsWith('(') ||
            label.startsWith('/') ||
            label.startsWith('\\')
          ) {
            return `${id}[${label}]`;
          }
          if (/[()\\/:,;&<>]|\\n/.test(label)) {
            const clean = label.replace(/\\n/g, '<br/>').replace(/"/g, "'").trim();
            return `${id}["${clean}"]`;
          }
          return `${id}[${label}]`;
        }
      );

      // Quote unquoted decision labels `ID{Label with (parens) or \n}`
      fixed = fixed.replace(
        /(\b[A-Za-z0-9_-]+)\{([^\}"]+)\}/g,
        (_match, id: string, label: string) => {
          if (label.startsWith('{')) return `${id}{${label}}`;
          if (/[()\\/:,;&<>]|\\n/.test(label)) {
            const clean = label.replace(/\\n/g, '<br/>').replace(/"/g, "'").trim();
            return `${id}{"${clean}"}`;
          }
          return `${id}{${label}}`;
        }
      );

      return fixed;
    })
    .join('\n');
}

export function InlineDiagram({ language, code, onExpand }: InlineDiagramProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [view, setView] = useState<'diagram' | 'code'>('diagram');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (language !== 'mermaid' || view !== 'diagram') return;
    let cancelled = false;

    const timer = setTimeout(async () => {
      const trimmed = code.trim();
      if (!trimmed) return;

      const uniqueId = `mmd-${reactId}-${Date.now()}`;
      try {
        const mermaidMod = await import('mermaid');
        const mermaid = mermaidMod.default;
        if (!mermaidInitialized) {
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: 'strict',
            suppressErrorRendering: true,
            theme: 'base',
            themeVariables: {
              darkMode: true,
              background: '#0b0d12',
              primaryColor: '#171b24',
              primaryTextColor: '#f4f4f5',
              primaryBorderColor: '#d6b47c',
              secondaryColor: '#12161f',
              secondaryTextColor: '#e4e4e7',
              secondaryBorderColor: '#3f4656',
              tertiaryColor: '#0e1118',
              lineColor: '#9ca3af',
              textColor: '#e4e4e7',
              mainBkg: '#171b24',
              nodeBorder: '#d6b47c',
              clusterBkg: '#11141c',
              clusterBorder: '#2e3444',
              edgeLabelBackground: '#0b0d12',
              fontFamily: 'Albert Sans Variable, ui-sans-serif, system-ui, sans-serif',
              fontSize: '13px',
            },
            flowchart: {
              htmlLabels: true,
              curve: 'basis',
              padding: 14,
            },
          });
          mermaidInitialized = true;
        }

        // 1. Validate first with suppressErrors so Mermaid never injects error SVGs into document.body
        let candidate = trimmed;
        let isValid = Boolean(await mermaid.parse(candidate, { suppressErrors: true }));

        // 2. If raw LLM syntax failed, try auto-sanitizing unquoted labels & `\n`
        if (!isValid) {
          const sanitized = sanitizeMermaidCode(trimmed);
          if (sanitized !== trimmed) {
            isValid = Boolean(await mermaid.parse(sanitized, { suppressErrors: true }));
            if (isValid) candidate = sanitized;
          }
        }

        if (!isValid) {
          if (!cancelled) {
            setSvgMarkup('');
            setRenderError('Sintaxis de diagrama incompleta o no válida.');
          }
          return;
        }

        const { svg } = await mermaid.render(uniqueId, candidate);
        if (!cancelled) {
          setSvgMarkup(svg);
          setRenderError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setSvgMarkup('');
          setRenderError(
            err instanceof Error ? err.message : 'Sintaxis de diagrama incompleta o inválida.'
          );
        }
      } finally {
        // Clean up any temporary DOM node Mermaid may have created
        if (typeof document !== 'undefined') {
          document.getElementById(`d${uniqueId}`)?.remove();
          document.getElementById(uniqueId)?.remove();
        }
      }
    }, 320);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [language, code, view, reactId]);

  async function handleCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const svgSrcDoc =
    language === 'svg'
      ? `<!doctype html><html><head><meta charset="utf-8" /><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:;" /><style>html,body{margin:0;padding:16px;background:#0b0d12;color:#f4f4f5;display:flex;align-items:center;justify-content:center;min-height:100%;box-sizing:border-box;}svg{max-width:100%;height:auto;}</style></head><body>${code}</body></html>`
      : '';

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-white/[0.1] bg-[#0b0d12] shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.03] px-3 py-1.5 text-[11px] text-zinc-400">
        <div className="flex items-center gap-2">
          <span className="font-mono font-semibold uppercase tracking-wider text-[#e8cba0]">
            {language === 'mermaid' ? 'Diagrama · Mermaid' : 'Gráfico · SVG'}
          </span>
          <div className="inline-flex rounded-lg border border-white/[0.08] bg-black/40 p-0.5">
            <button
              type="button"
              onClick={() => setView('diagram')}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium transition ${
                view === 'diagram'
                  ? 'bg-[#d6b47c]/20 text-[#FAF0DA]'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Eye className="h-3 w-3" /> Gráfico
            </button>
            <button
              type="button"
              onClick={() => setView('code')}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium transition ${
                view === 'code'
                  ? 'bg-[#d6b47c]/20 text-[#FAF0DA]'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Code2 className="h-3 w-3" /> Código
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onExpand}
            className="inline-flex items-center gap-1 rounded-md bg-[#d6b47c]/15 px-2 py-0.5 font-medium text-[#e8cba0] transition hover:bg-[#d6b47c]/25"
          >
            <Maximize2 className="h-3 w-3" /> Ampliar
          </button>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-zinc-400 transition hover:bg-white/10 hover:text-zinc-100"
          >
            {copied ? (
              <Check className="h-3 w-3 text-emerald-400" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>
      </div>

      {/* Body */}
      {view === 'code' ? (
        <pre className="!my-0 !rounded-none !border-0 !bg-[#090a0d] p-3.5 text-xs leading-relaxed text-zinc-200 overflow-x-auto">
          <code>{code}</code>
        </pre>
      ) : language === 'svg' ? (
        <div className="w-full overflow-x-auto bg-[#0b0d12]">
          <iframe
            title="Gráfico SVG"
            sandbox=""
            referrerPolicy="no-referrer"
            srcDoc={svgSrcDoc}
            className="h-[320px] w-full border-0 bg-[#0b0d12]"
          />
        </div>
      ) : svgMarkup && !renderError ? (
        <div
          className="mermaid-inline-container flex w-full justify-center overflow-x-auto p-5"
          // Mermaid renders sanitized SVG under securityLevel: 'strict'
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
      ) : renderError ? (
        <div className="p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] text-amber-300/90">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>
              Mostrando código fuente (el diagrama aún está generándose o tiene un detalle de
              sintaxis).
            </span>
          </div>
          <pre className="!my-0 !rounded-lg !border !border-white/[0.06] !bg-[#090a0d] p-3 text-xs text-zinc-300 overflow-x-auto">
            <code>{code}</code>
          </pre>
        </div>
      ) : (
        <div className="flex items-center justify-center py-8 text-xs text-zinc-500">
          Renderizando diagrama...
        </div>
      )}
    </div>
  );
}
