'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  X,
  Wand2,
  Loader2,
  Download,
  RefreshCw,
  Search,
  Flame,
} from 'lucide-react';
import { TEXT_MODELS } from '@/shared/models';
import {
  db,
  ensureSeeded,
  MIND_CATEGORIES,
  type AppSettings,
  type Character,
  type MindCategory,
} from '@/lib/db';
import { generateImage } from '@/lib/api';
import { downloadJson } from '@/lib/utils/download';

interface CharactersViewProps {
  characters: Character[];
  settings: AppSettings;
  onStartCharacterChat: (char: Character) => void;
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg,#FAF0DA,#B89154)',
  'linear-gradient(135deg,#E4E4E7,#8B8B95)',
  'linear-gradient(135deg,#DEC08A,#7C5C2C)',
] as const;

export function CharactersView({
  characters,
  settings,
  onStartCharacterChat,
}: CharactersViewProps) {
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | MindCategory>('Todos');
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [category, setCategory] = useState<MindCategory>('Creatividad');
  const [avatarEmoji, setAvatarEmoji] = useState('✦');
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | undefined>(undefined);
  const [firstMessage, setFirstMessage] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [defaultModelId, setDefaultModelId] = useState('openrouter:text:google/gemma-4-31b-it:free');
  const [temperature, setTemperature] = useState(0.8);
  const [generatingAvatar, setGeneratingAvatar] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void ensureSeeded();
  }, []);

  async function handleSyncOfficialMinds() {
    if (syncing) return;
    setSyncing(true);
    try {
      await ensureSeeded();
    } finally {
      setTimeout(() => setSyncing(false), 350);
    }
  }

  const filtered = characters.filter((c) => {
    if (selectedCategory !== 'Todos' && (c.category ?? 'Creatividad') !== selectedCategory) {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const caps = (c.capabilities ?? []).join(' ');
    return `${c.name} ${c.tagline} ${c.category ?? ''} ${caps}`.toLowerCase().includes(q);
  });

  async function handleGenerateAvatar() {
    if (!name.trim() || generatingAvatar) return;
    setGeneratingAvatar(true);
    try {
      const res = await generateImage({
        modelId: 'pollinations-flux',
        prompt: `Editorial luxury avatar portrait of ${name.trim()}, ${
          tagline.trim() || 'mysterious AI persona'
        }, obsidian dark studio, warm champagne gold rim lighting, ultra crisp`,
        width: 512,
        height: 512,
        settings,
      });
      setAvatarDataUrl(res.imageDataUrl);
    } catch {
      // keep emoji fallback
    } finally {
      setGeneratingAvatar(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !systemPrompt.trim()) return;

    await db.characters.put({
      id: crypto.randomUUID(),
      name: name.trim(),
      tagline: tagline.trim() || 'Mind personalizado',
      category,
      avatarEmoji: avatarEmoji.trim() || '✦',
      avatarDataUrl,
      firstMessage: firstMessage.trim() || undefined,
      systemPrompt: systemPrompt.trim(),
      defaultModelId,
      temperature,
      isUncensoredRecommended: true,
      createdAt: Date.now(),
    });

    setName('');
    setTagline('');
    setAvatarDataUrl(undefined);
    setFirstMessage('');
    setSystemPrompt('');
    setCreating(false);
  }

  function exportCharacter(char: Character) {
    downloadJson(`mind-${char.name.toLowerCase().replace(/\s+/g, '-')}.json`, char);
  }

  async function importCharacter(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Partial<Character>;
      if (!parsed.name || !parsed.systemPrompt) throw new Error('JSON incompleto');
      await db.characters.put({
        id: crypto.randomUUID(),
        name: parsed.name,
        tagline: parsed.tagline || 'Mind importado',
        category: parsed.category ?? 'Creatividad',
        avatarEmoji: parsed.avatarEmoji || '✦',
        avatarDataUrl: parsed.avatarDataUrl,
        firstMessage: parsed.firstMessage,
        systemPrompt: parsed.systemPrompt,
        defaultModelId: parsed.defaultModelId || 'openrouter:text:google/gemma-4-31b-it:free',
        temperature: typeof parsed.temperature === 'number' ? parsed.temperature : 0.8,
        isUncensoredRecommended: Boolean(parsed.isUncensoredRecommended),
        createdAt: Date.now(),
      });
    } catch {
      alert('No se pudo importar el Mind. Asegúrate de subir un JSON válido.');
    } finally {
      e.target.value = '';
    }
  }

  return (
    <div className="animate-tab-enter flex h-full flex-col overflow-hidden bg-[#07070A] text-[#F5F2EB]">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] px-5 pb-6 pt-7 sm:px-8">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[34px] font-semibold tracking-[-0.03em]">Minds</h1>
          <p className="text-[15px] text-[#A1A1AA]">
            Identidades privadas con system prompt, temperatura y avatar propio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-[12px] border border-white/[0.12] bg-[#12141A] px-3.5 py-2.5">
            <Search className="h-4 w-4 text-[#8B8B95]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar Mind…"
              className="w-36 bg-transparent text-[14px] text-[#F5F2EB] placeholder-[#8B8B95] focus:outline-none sm:w-44"
            />
          </div>

          <input
            ref={importRef}
            type="file"
            accept="application/json"
            onChange={(e) => void importCharacter(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[12px] border border-white/[0.15] bg-transparent px-4 py-[11px] text-[14px] font-medium text-[#E4E4E7] transition-colors hover:border-white/30 hover:bg-white/[0.04]"
          >
            Importar JSON
          </button>

          <button
            type="button"
            onClick={() => void handleSyncOfficialMinds()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[12px] border border-white/[0.15] bg-transparent px-4 py-[11px] text-[14px] font-medium text-[#E4E4E7] transition-colors hover:border-white/30 hover:bg-white/[0.04]"
            title="Sincronizar o restaurar los Minds oficiales"
          >
            {syncing && <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#DEC08A]" />}
            <span>Sincronizar</span>
          </button>

          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[12px] bg-[#D6B47C] px-[18px] py-[11px] text-[14px] font-semibold text-[#050507] transition-colors hover:bg-[#DEC08A]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            <span>Nuevo Mind</span>
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 pb-10 pt-6 sm:px-8">
        <div className="flex flex-col gap-6">
          {/* Category Chips */}
          <div className="flex flex-wrap gap-2.5">
            {(['Todos', ...MIND_CATEGORIES] as const).map((cat) => {
              const count =
                cat === 'Todos'
                  ? characters.length
                  : characters.filter((c) => (c.category ?? 'Creatividad') === cat).length;
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`inline-flex cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2.5 text-[14px] font-medium transition-colors ${
                    active
                      ? 'border-[#F5F2EB] bg-[#F5F2EB] text-[#050507]'
                      : 'border-white/[0.12] bg-white/[0.04] text-[#D4D4D8] hover:border-white/25 hover:text-[#F5F2EB]'
                  }`}
                >
                  <span>{cat}</span>
                  <span className="font-mono text-[12px] opacity-70">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Minds Grid */}
          <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
            {/* Create Card */}
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="flex min-h-[230px] cursor-pointer flex-col items-center justify-center gap-3.5 rounded-[24px] border border-dashed border-[#DEC08A]/40 bg-transparent p-6 text-[#DEC08A] transition-colors hover:border-[#DEC08A]/70 hover:bg-[#DEC08A]/[0.04]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#DEC08A]/40">
                <Plus className="h-[22px] w-[22px]" />
              </span>
              <span className="text-[16px] font-semibold">Crear un Mind</span>
              <span className="text-[13px] text-[#A1A1AA]">
                System prompt, temperatura y avatar con IA
              </span>
            </button>

            {filtered.map((char, idx) => {
              const bg = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
              return (
                <article
                  key={char.id}
                  className="group flex min-w-0 flex-col gap-4 rounded-[24px] border border-white/[0.08] bg-[#0F1116] p-6 transition-colors hover:border-white/[0.16]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3.5">
                      {char.avatarDataUrl ? (
                        <img
                          src={char.avatarDataUrl}
                          alt={char.name}
                          className="h-[52px] w-[52px] shrink-0 rounded-full border border-[#DEC08A]/35 object-cover"
                        />
                      ) : (
                        <span
                          className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full text-[22px] text-[#08080A]"
                          style={{ background: bg }}
                        >
                          {char.avatarEmoji || (char.name.trim()[0] || 'M').toUpperCase()}
                        </span>
                      )}
                      <div className="flex min-w-0 flex-col gap-1">
                        <h2 className="truncate font-display text-[20px] font-semibold tracking-[-0.02em] text-[#F5F2EB]">
                          {char.name}
                        </h2>
                        <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#A1A1AA]">
                          <span>{char.category ?? 'Creatividad'}</span>
                          {char.isUncensoredRecommended && (
                            <span className="inline-flex items-center gap-0.5 text-[#DEC08A]">
                              · <Flame className="h-3 w-3" /> Uncensored
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => exportCharacter(char)}
                        className="rounded-[8px] p-1.5 text-[#8B8B95] hover:bg-white/10 hover:text-[#DEC08A]"
                        title="Exportar JSON"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void db.characters.delete(char.id)}
                        className="rounded-[8px] p-1.5 text-[#8B8B95] hover:bg-[#FB7185]/20 hover:text-[#FB7185]"
                        title="Eliminar Mind"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[15px] leading-[1.6] text-[#B4B4BC]">{char.tagline}</p>

                  {char.capabilities && char.capabilities.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {char.capabilities.map((cap) => (
                        <span
                          key={cap}
                          className="rounded-full border border-white/[0.1] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-[#C9C9D0]"
                        >
                          {cap}
                        </span>
                      ))}
                    </div>
                  )}

                  {char.firstMessage && (
                    <div className="rounded-[14px] border border-white/[0.07] bg-[#0B0D11] px-3.5 py-2.5">
                      <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#8B8B95]">
                        Presentación
                      </div>
                      <p className="line-clamp-2 text-[13px] leading-[1.55] text-[#B4B4BC]">
                        &ldquo;{char.firstMessage}&rdquo;
                      </p>
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                    <span className="font-mono text-[12px] text-[#A1A1AA]">
                      Temp. {char.temperature.toFixed(1)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartCharacterChat(char)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-[11px] border border-[#DEC08A]/[0.27] bg-[#DEC08A]/[0.1] px-4 py-[9px] text-[14px] font-semibold text-[#DEC08A] transition-colors hover:bg-[#DEC08A]/[0.18]"
                    >
                      Usar
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Create Mind Modal */}
      {creating && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setCreating(false)}
        >
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-pop max-h-[90vh] w-full max-w-xl space-y-5 overflow-y-auto rounded-[26px] border border-white/[0.12] bg-[#0F1116] p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#F5F2EB]">
                Crear nuevo Mind
              </h3>
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="rounded-[10px] p-1.5 text-[#A1A1AA] hover:bg-white/10 hover:text-[#F5F2EB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-3.5">
              {avatarDataUrl ? (
                <img
                  src={avatarDataUrl}
                  alt="Avatar"
                  className="h-14 w-14 rounded-full border border-[#DEC08A]/40 object-cover"
                />
              ) : (
                <input
                  type="text"
                  value={avatarEmoji}
                  onChange={(e) => setAvatarEmoji(e.target.value)}
                  className="h-14 w-14 rounded-full border border-white/[0.15] bg-[#08090C] text-center text-xl text-[#FAF0DA] focus:border-[#DEC08A]/50 focus:outline-none"
                />
              )}
              <div className="flex-1 space-y-1.5">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nombre del Mind (ej. Arquitecto de software…)"
                  className="w-full rounded-[12px] border border-white/[0.15] bg-[#08090C] px-3.5 py-2.5 text-[14px] text-[#F5F2EB] placeholder-[#8B8B95] focus:border-[#DEC08A]/50 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void handleGenerateAvatar()}
                  disabled={!name.trim() || generatingAvatar}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[12px] text-[#DEC08A] hover:text-[#FAF0DA] disabled:opacity-40"
                >
                  {generatingAvatar ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="h-3.5 w-3.5" />
                  )}
                  Generar Avatar con IA (Gratis $0)
                </button>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] text-[#D4D4D8]">Descripción corta</label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Especialidad o estilo"
                  className="w-full rounded-[12px] border border-white/[0.15] bg-[#08090C] px-3.5 py-2.5 text-[14px] text-[#F5F2EB] placeholder-[#8B8B95] focus:border-[#DEC08A]/50 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] text-[#D4D4D8]">
                  Saludo automático (opcional)
                </label>
                <input
                  type="text"
                  value={firstMessage}
                  onChange={(e) => setFirstMessage(e.target.value)}
                  placeholder="Primer mensaje al abrir chat"
                  className="w-full rounded-[12px] border border-white/[0.15] bg-[#08090C] px-3.5 py-2.5 text-[14px] text-[#F5F2EB] placeholder-[#8B8B95] focus:border-[#DEC08A]/50 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] text-[#D4D4D8]">
                System Prompt (Personalidad y reglas)
              </label>
              <textarea
                rows={4}
                required
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="Define cómo piensa, habla y responde este Mind…"
                className="w-full rounded-[14px] border border-white/[0.15] bg-[#08090C] p-3.5 text-[14px] text-[#F5F2EB] placeholder-[#8B8B95] focus:border-[#DEC08A]/50 focus:outline-none"
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-[13px] text-[#D4D4D8]">Categoría</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MindCategory)}
                  className="w-full rounded-[12px] border border-white/[0.15] bg-[#08090C] px-3 py-2.5 text-[13px] text-[#F5F2EB] focus:border-[#DEC08A]/50 focus:outline-none"
                >
                  {MIND_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] text-[#D4D4D8]">
                  Modelo por defecto
                </label>
                <select
                  value={defaultModelId}
                  onChange={(e) => setDefaultModelId(e.target.value)}
                  className="w-full rounded-[12px] border border-white/[0.15] bg-[#08090C] px-3 py-2.5 text-[13px] text-[#F5F2EB] focus:border-[#DEC08A]/50 focus:outline-none"
                >
                  {TEXT_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className="mb-1.5 flex justify-between text-[13px] text-[#D4D4D8]">
                  <span>Temperatura</span>
                  <span className="font-mono text-[#DEC08A]">{temperature.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.3}
                  step={0.1}
                  value={temperature}
                  onChange={(e) => setTemperature(Number(e.target.value))}
                  className="mt-2.5 w-full accent-[#D6B47C]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="cursor-pointer rounded-[12px] border border-white/[0.15] px-4 py-2.5 text-[14px] font-medium text-[#D4D4D8] hover:bg-white/[0.04]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-[12px] bg-[#D6B47C] px-5 py-2.5 text-[14px] font-semibold text-[#050507] hover:bg-[#DEC08A]"
              >
                Guardar Mind
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
