'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Play } from 'lucide-react';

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

interface MarkdownMessageProps {
  content: string;
  onPreviewArtifact: (artifact: { language: string; code: string }) => void;
}

export function MarkdownMessage({ content, onPreviewArtifact }: MarkdownMessageProps) {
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
              <a href={safeHref} target="_blank" rel="noopener noreferrer" {...props}>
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
                        onClick={() => onPreviewArtifact({ language: lang, code: codeStr })}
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
                <pre className="!my-0 !rounded-none !border-0">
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
