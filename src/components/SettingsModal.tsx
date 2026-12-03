'use client';

import { useRef, useState } from 'react';
import {
  X,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Check,
  ExternalLink,
  Download,
  Upload,
  Lock,
  AlertTriangle,
} from 'lucide-react';
import {
  exportLocalBackup,
  importLocalBackup,
  normalizeSettings,
  type AppSettings,
  type LocalBackupPayload,
} from '../lib/db';

interface SettingsModalProps {
  settings: AppSettings;
  onSave: (next: AppSettings) => Promise<void>;
  onWipeData: (includeKeys?: boolean) => Promise<void>;
  onClose: () => void;
}

type SettingsTab = 'keys' | 'security' | 'privacy';

function validateCustomUrlClient(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return 'Solo se permiten direcciones HTTP o HTTPS.';
    }
    if (parsed.username || parsed.password) {
      return 'No incrustes credenciales en la URL.';
    }
    const host = parsed.hostname.toLowerCase();
    if (/^169\.254\./.test(host) || host === 'metadata.google.internal' || host === '0.0.0.0') {
      return 'Dirección bloqueada por política anti-SSRF.';
    }
    return null;
  } catch {
    return 'La URL base no tiene un formato válido (ej. https://api.tu-servidor.com/v1).';
  }
}

export function SettingsModal({ settings, onSave, onWipeData, onClose }: SettingsModalProps) {
  const [form, setForm] = useState<Required<AppSettings>>(() => normalizeSettings(settings));
  const [activeTab, setActiveTab] = useState<SettingsTab>('keys');
  const [saved, setSaved] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [confirmWipeMode, setConfirmWipeMode] = useState<'none' | 'history' | 'all'>('none');
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleExportBackup() {
    const data = await exportLocalBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `unboundai-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice('Backup exportado correctamente (sin incluir tus API Keys ni tokens).');
  }

  async function handleImportBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setBackupNotice('Error: el archivo de backup supera el límite de 25 MB.');
      e.target.value = '';
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as LocalBackupPayload;
      await importLocalBackup(parsed);
      setBackupNotice('Backup validado e importado correctamente.');
    } catch (err) {
      setBackupNotice(`Error importando backup: ${(err as Error).message}`);
    } finally {
      e.target.value = '';
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationErr = validateCustomUrlClient(form.customBaseUrl);
    if (validationErr) {
      setUrlError(validationErr);
      setActiveTab('keys');
      return;
    }
    setUrlError(null);
    await onSave(form);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 550);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#DEC08A]" />
            <h2 className="font-display text-lg font-semibold tracking-tight text-zinc-100">
              Ajustes, Seguridad &amp; Límites
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-5 grid grid-cols-3 gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/70 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('keys')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition ${
              activeTab === 'keys'
                ? 'bg-[#D6B47C]/20 text-[#FAF0DA]'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Claves &amp; Acceso</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition ${
              activeTab === 'security'
                ? 'bg-[#D6B47C]/20 text-[#FAF0DA]'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Seguridad &amp; Límites</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition ${
              activeTab === 'privacy'
                ? 'bg-[#D6B47C]/20 text-[#FAF0DA]'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Respaldo &amp; Datos</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'keys' && (
            <>
              <p className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 text-xs leading-relaxed text-zinc-400">
                Tus API Keys se guardan únicamente en el{' '}
                <strong className="text-zinc-200">IndexedDB local de tu navegador</strong>. El puente
                stateless solo las reenvía en memoria sin guardarlas ni registrar tus prompts.
              </p>

              {/* OpenRouter */}
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-medium text-zinc-200">
                    OpenRouter API Key <span className="text-emerald-400">(Tiene modelos gratis $0)</span>
                  </label>
                  <a
                    href="https://openrouter.ai/keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-[#DEC08A] hover:underline"
                  >
                    Obtener gratis <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <input
                  type="password"
                  autoComplete="off"
                  value={form.openrouterKey}
                  onChange={(e) => setForm({ ...form, openrouterKey: e.target.value })}
                  placeholder="sk-or-v1-..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-[#D6B47C] focus:outline-none"
                />
              </div>

              {/* Venice API */}
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-medium text-zinc-200">
                    Venice.ai API Key <span className="text-amber-400">(Modelos Uncensored + Lustify)</span>
                  </label>
                  <a
                    href="https://venice.ai/settings/api"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-[#DEC08A] hover:underline"
                  >
                    Panel API <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <input
                  type="password"
                  autoComplete="off"
                  value={form.veniceKey}
                  onChange={(e) => setForm({ ...form, veniceKey: e.target.value })}
                  placeholder="venice-..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:border-[#D6B47C] focus:outline-none"
                />
              </div>

              {/* Custom OpenAI-compatible */}
              <div className="space-y-3 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3.5">
                <div className="text-xs font-semibold text-zinc-300">
                  Endpoint Personalizado (RunPod / Featherless / Novita / Ollama)
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-zinc-400">
                    Base URL (sin /chat/completions)
                  </label>
                  <input
                    type="url"
                    value={form.customBaseUrl}
                    onChange={(e) => {
                      setForm({ ...form, customBaseUrl: e.target.value });
                      setUrlError(null);
                    }}
                    placeholder="https://api.tu-servidor.com/v1"
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 focus:border-[#D6B47C] focus:outline-none"
                  />
                  {urlError && (
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-rose-400">
                      <AlertTriangle className="h-3 w-3" />
                      {urlError}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-zinc-400">Nombre del modelo</label>
                    <input
                      type="text"
                      value={form.customModelName}
                      onChange={(e) => setForm({ ...form, customModelName: e.target.value })}
                      placeholder="dolphin-mistral-24b"
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 focus:border-[#D6B47C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-zinc-400">API Key (opcional)</label>
                    <input
                      type="password"
                      autoComplete="off"
                      value={form.customApiKey}
                      onChange={(e) => setForm({ ...form, customApiKey: e.target.value })}
                      placeholder="sk-..."
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 focus:border-[#D6B47C] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Optional Server Access Token */}
              <div className="rounded-xl border border-[#D6B47C]/20 bg-[#D6B47C]/5 p-3.5">
                <label className="mb-1 block text-xs font-semibold text-[#FAF0DA]">
                  Token de Acceso del Servidor (Opcional · X-Unbound-Token)
                </label>
                <p className="mb-2 text-[11px] text-zinc-400">
                  Solo necesario si este servidor tiene activada la autenticación privada mediante{' '}
                  <code className="text-zinc-200">UNBOUND_ACCESS_TOKEN</code>.
                </p>
                <input
                  type="password"
                  autoComplete="off"
                  value={form.appAccessToken}
                  onChange={(e) => setForm({ ...form, appAccessToken: e.target.value })}
                  placeholder="Token privado del despliegue..."
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 focus:border-[#D6B47C] focus:outline-none"
                />
              </div>
            </>
          )}

          {activeTab === 'security' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3.5 space-y-3.5">
                <div className="text-xs font-semibold text-[#FAF0DA]">
                  Límites por defecto del Chat
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
                      <span>Tokens máx. de salida</span>
                      <span className="font-mono text-zinc-200">{form.defaultMaxTokens}</span>
                    </div>
                    <input
                      type="range"
                      min={256}
                      max={16384}
                      step={256}
                      value={form.defaultMaxTokens}
                      onChange={(e) =>
                        setForm({ ...form, defaultMaxTokens: Number(e.target.value) })
                      }
                      className="w-full accent-[#D6B47C]"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
                      <span>Ventana de historial</span>
                      <span className="font-mono text-zinc-200">{form.maxHistoryMessages} msgs</span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={60}
                      step={2}
                      value={form.maxHistoryMessages}
                      onChange={(e) =>
                        setForm({ ...form, maxHistoryMessages: Number(e.target.value) })
                      }
                      className="w-full accent-[#D6B47C]"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
                      <span>Límite por prompt</span>
                      <span className="font-mono text-zinc-200">
                        {form.maxInputChars.toLocaleString()} chars
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1000}
                      max={50000}
                      step={1000}
                      value={form.maxInputChars}
                      onChange={(e) => setForm({ ...form, maxInputChars: Number(e.target.value) })}
                      className="w-full accent-[#D6B47C]"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
                      <span>Tamaño máx. adjunto</span>
                      <span className="font-mono text-zinc-200">{form.maxAttachmentSizeMb} MB</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={8}
                      step={1}
                      value={form.maxAttachmentSizeMb}
                      onChange={(e) =>
                        setForm({ ...form, maxAttachmentSizeMb: Number(e.target.value) })
                      }
                      className="w-full accent-[#D6B47C]"
                    />
                  </div>
                </div>
              </div>

              {/* Granular Security Toggles */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3.5 space-y-3">
                <div className="text-xs font-semibold text-[#FAF0DA]">
                  Controles de Seguridad y Sandbox
                </div>

                <label className="flex cursor-pointer items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-zinc-200">
                      Lectura automática de enlaces en Modo Agente
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      Con protección anti-SSRF (bloqueo de redes privadas, metadatos cloud y DNS rebinding).
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.allowAgentScrape}
                    onChange={(e) => setForm({ ...form, allowAgentScrape: e.target.checked })}
                    className="mt-0.5 h-4 w-4 accent-[#D6B47C]"
                  />
                </label>

                <label className="flex cursor-pointer items-start justify-between gap-3 border-t border-zinc-800/80 pt-3">
                  <div>
                    <div className="text-xs font-medium text-zinc-200">
                      Generación automática de imágenes inline
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      Desactívalo si prefieres evitar llamadas automáticas al generador de imágenes desde el chat.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.allowAgentImageGen}
                    onChange={(e) => setForm({ ...form, allowAgentImageGen: e.target.checked })}
                    className="mt-0.5 h-4 w-4 accent-[#D6B47C]"
                  />
                </label>

                <label className="flex cursor-pointer items-start justify-between gap-3 border-t border-zinc-800/80 pt-3">
                  <div>
                    <div className="text-xs font-medium text-zinc-200">
                      Permitir JavaScript en vista previa de artefactos HTML
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      Siempre se ejecuta dentro de un iframe aislado con CSP estricta sin acceso a red ni cookies.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.allowArtifactScripts}
                    onChange={(e) => setForm({ ...form, allowArtifactScripts: e.target.checked })}
                    className="mt-0.5 h-4 w-4 accent-[#D6B47C]"
                  />
                </label>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-4">
              {/* Backup Export / Import */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-zinc-200">
                      Respaldo Local (Portabilidad)
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      Exporta o restaura tus chats, personajes e imágenes en JSON (nunca incluye tus API Keys).
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleExportBackup()}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                    >
                      <Download className="h-3.5 w-3.5" /> Exportar
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                    >
                      <Upload className="h-3.5 w-3.5" /> Importar
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json"
                      onChange={(e) => void handleImportBackup(e)}
                      className="hidden"
                    />
                  </div>
                </div>
                {backupNotice && <p className="text-[11px] text-emerald-400">{backupNotice}</p>}
              </div>

              {/* Danger zone: Privacy wipe */}
              <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                  <ShieldAlert className="h-4 w-4" />
                  Borrado de emergencia (Privacidad)
                </div>
                <p className="text-[11px] text-zinc-400">
                  Elimina de inmediato los datos almacenados localmente en este navegador.
                </p>

                {confirmWipeMode === 'none' ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmWipeMode('history')}
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                    >
                      Borrar historial y galería
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmWipeMode('all')}
                      className="rounded-lg border border-rose-500/50 bg-rose-600/20 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-600/35"
                    >
                      Borrar todo (incluyendo API Keys)
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await onWipeData(confirmWipeMode === 'all');
                        setConfirmWipeMode('none');
                        onClose();
                      }}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                    >
                      {confirmWipeMode === 'all'
                        ? 'Confirmar borrado TOTAL + Keys'
                        : 'Confirmar borrado de historial'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmWipeMode('none')}
                      className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-zinc-800/80 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-sm text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="unbound-gold-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition"
            >
              {saved ? <Check className="h-4 w-4" /> : null}
              {saved ? 'Guardado' : 'Guardar Ajustes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
