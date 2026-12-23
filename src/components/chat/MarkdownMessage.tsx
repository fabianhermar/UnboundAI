'use client';

import { memo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy, Play } from 'lucide-react';
import { InlineDiagram } from './InlineDiagram';

export function extractThinkAndContent(raw: string, externalReasoning?: string) {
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

const MERMAID_HEAD_RE =
  /^\s*(?:%%\{[\s\S]*?\}%%\s*)?(?:flowchart|graph|sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|gantt|pie|mindmap|timeline|journey|gitGraph|quadrantChart|requirementDiagram|xychart-beta|sankey-beta|block-beta|packet-beta)\b/i;

const ASCII_DIAGRAM_RE = /[┌┐└┘├┤┬┴┼─│═║╔╗╚╝╠╣╦╩╬▲▼◄►▶◀]/;

function CodeBlockCard({
  lang,
  codeStr,
  isAsciiDiagram,
  canPreviewHtml,
  onPreviewHtml,
}: {
  lang: string;
  codeStr: string;
  isAsciiDiagram: boolean;
  canPreviewHtml: boolean;
  onPreviewHtml: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(codeStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-white/[0.09] bg-[#090a0d]">
      <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.03] px-3 py-1.5 text-[11px] text-zinc-400">
        <span className="font-mono uppercase tracking-wide">
          {lang || (isAsciiDiagram ? 'diagrama' : 'code')}
        </span>
        <div className="flex items-center gap-1.5">
          {canPreviewHtml && (
            <button
              type="button"
              onClick={onPreviewHtml}
              className="inline-flex items-center gap-1 rounded-md bg-[#d6b47c]/15 px-2 py-0.5 font-medium text-[#e8cba0] transition hover:bg-[#d6b47c]/25"
            >
              <Play className="h-3 w-3" /> Vista previa
            </button>
          )}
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
      <pre
        className={`!my-0 !rounded-none !border-0 overflow-x-auto p-3.5 ${
          isAsciiDiagram
            ? 'font-mono text-[12px] leading-[1.35] whitespace-pre [font-variant-ligatures:none]'
            : 'text-[12.5px] leading-relaxed'
        }`}
      >
        <code className={lang ? `language-${lang}` : undefined}>{codeStr}</code>
      </pre>
    </div>
  );
}

interface MarkdownMessageProps {
  content: string;
  isStreaming?: boolean;
  onPreviewArtifact: (artifact: { language: string; code: string }) => void;
}

export const MarkdownMessage = memo(function MarkdownMessage({
  content,
  isStreaming = false,
  onPreviewArtifact,
}: MarkdownMessageProps) {
  return (
    <div className={`prose-chat ${isStreaming ? 'prose-chat-streaming' : ''}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a({ href, children, ...props }) {
            const safeHref =
              typeof href === 'string' && /^(https?:|mailto:)/i.test(href.trim())
                ? href.trim()
                : '#';
            return (
              <a href={safeHref} target="_blank" rel="noopener noreferrer" {...props}>
                {children}
              </a>
            );
          },
          table({ children, ...props }) {
            return (
              <div className="my-3.5 w-full overflow-x-auto rounded-xl border border-white/[0.1] bg-[#0b0d12] shadow-[0_8px_28px_rgba(0,0,0,0.35)]">
                <table {...props}>{children}</table>
              </div>
            );
          },
          pre({ children }) {
            // Avoid wrapping custom code/diagram cards in an extra <pre>
            return <>{children}</>;
          },
          code({ className, children, ...props }) {
            const match = /language-([\w-]+)/.exec(className || '');
            const lang = match?.[1]?.toLowerCase() ?? '';
            const codeStr = String(children).replace(/\n$/, '');
            const isBlock = Boolean(match) || codeStr.includes('\n');

            if (!isBlock) {
              return (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            }

            const isMermaid =
              lang === 'mermaid' || (!lang && MERMAID_HEAD_RE.test(codeStr));
            const isSvg =
              lang === 'svg' ||
              ((!lang || lang === 'xml' || lang === 'html') &&
                /^\s*<svg[\s>]/i.test(codeStr) &&
                /<\/svg>\s*$/i.test(codeStr));

            if (isMermaid) {
              return (
                <InlineDiagram
                  language="mermaid"
                  code={codeStr}
                  onExpand={() => onPreviewArtifact({ language: 'mermaid', code: codeStr })}
                />
              );
            }

            if (isSvg) {
              return (
                <InlineDiagram
                  language="svg"
                  code={codeStr}
                  onExpand={() => onPreviewArtifact({ language: 'svg', code: codeStr })}
                />
              );
            }

            const isAsciiDiagram = !lang && ASCII_DIAGRAM_RE.test(codeStr);

            return (
              <CodeBlockCard
                lang={lang}
                codeStr={codeStr}
                isAsciiDiagram={isAsciiDiagram}
                canPreviewHtml={lang === 'html'}
                onPreviewHtml={() => onPreviewArtifact({ language: 'html', code: codeStr })}
              />
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});
