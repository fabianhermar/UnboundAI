'use client';

import { X, Copy, Check, Code2, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

interface ArtifactPreviewModalProps {
  language: string;
  code: string;
  allowScripts?: boolean;
  onClose: () => void;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectStrictCsp(html: string, allowScripts: boolean): string {
  const csp = allowScripts
    ? "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; font-src data:;"
    : "default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:;";
  const metaTag = `<meta http-equiv="Content-Security-Policy" content="${csp}">`;

  if (/<head[^>]*>/i.test(html)) {
    return html.replace(/<head([^>]*)>/i, `<head$1>${metaTag}`);
  }
  return `<!doctype html><html><head><meta charset="utf-8" />${metaTag}</head><body>${html}</body></html>`;
}

export function ArtifactPreviewModal({
  language,
  code,
  allowScripts = true,
  onClose,
}: ArtifactPreviewModalProps) {
  const [copied, setCopied] = useState(false);

  const isHtml = language === 'html' || language === 'svg';
  const isMermaid = language === 'mermaid';

  const iframeSrcDoc = isHtml
    ? language === 'svg'
      ? injectStrictCsp(
          `<div style="margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#09090b;color:#f4f4f5;">${code}</div>`,
          false
        )
      : injectStrictCsp(code, allowScripts)
    : isMermaid
    ? `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src https://cdn.jsdelivr.net 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:;" />
  <script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"></script>
  <style>body{margin:0;padding:24px;background:#09090b;color:#e4e4e7;display:flex;justify-content:center;font-family:system-ui,sans-serif;}</style>
</head>
<body>
  <pre class="mermaid">${escapeHtml(code)}</pre>
  <script>mermaid.initialize({ startOnLoad: true, theme: 'dark', securityLevel: 'strict' });</script>
</body>
</html>`
    : '';

  const sandboxAttr = isMermaid || (language === 'html' && allowScripts) ? 'allow-scripts' : '';

  async function handleCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex h-[82vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-zinc-100">
            <Code2 className="h-4 w-4 text-emerald-400" />
            <span>Vista previa de Artefacto ({language.toUpperCase()})</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
              <ShieldCheck className="h-3 w-3" />
              Sandbox CSP {sandboxAttr ? 'Aislado' : 'Sin JS'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copiado' : 'Copiar código'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-zinc-950">
          <iframe
            title="Vista previa de artefacto"
            sandbox={sandboxAttr}
            referrerPolicy="no-referrer"
            srcDoc={iframeSrcDoc}
            className="h-full w-full border-0 bg-zinc-950"
          />
        </div>
      </div>
    </div>
  );
}
