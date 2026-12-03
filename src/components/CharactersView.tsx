'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Plus,
  MessageSquare,
  Trash2,
  Flame,
  X,
  Wand2,
  Loader2,
  Download,
  Upload,
  Sparkles,
  Search,
  RefreshCw,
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

interface CharactersViewProps {
  characters: Character[];
  settings: AppSettings;
  onStartCharacterChat: (char: Character) => void;
}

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

  // Guarantee all starter Minds (v3) are seeded & upgraded immediately on mount/HMR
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
    const blob = new Blob([JSON.stringify(char, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mind-${char.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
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
    <div className="animate-tab-enter relative flex h-full flex-col overflow-hidden bg-[#08090c]">
      {/* Warm Bronze Top Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 h-72 w-[480px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(214,180,124,0.16) 0%, rgba(124,92,44,0.08) 60%, transparent 75%)',
        }}
      />

      {/* Editorial Header */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] bg-[#08090c]/85 px-6 py-4 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#DEC08A]" />
            <h2 className="font-display text-lg font-semibold tracking-tight text-[#FAF0DA]">
              Minds <span className="text-[#D6B47C]">· Personajes</span>
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-zinc-400">
            Identidades privadas con system prompt, temperatura y avatar IA propio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar Mind..."
              className="w-32 bg-transparent text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none sm:w-40"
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
            onClick={() => void handleSyncOfficialMinds()}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-[#DEC08A]/35 hover:text-[#FAF0DA]"
            title="Sincronizar o restaurar los 12 Minds oficiales"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin text-[#DEC08A]' : ''}`} />
            <span className="hidden sm:inline">Sincronizar</span>
          </button>

          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-[#DEC08A]/35 hover:text-[#FAF0DA]"
          >
            <Upload className="h-3.5 w-3.5" /> Importar
          </button>

          <button
            type="button"
            onClick={() => setCreating(true)}
            className="unbound-gold-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition hover:scale-[1.02] active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" /> Nuevo Mind
          </button>
        </div>
      </header>

      {/* Category Filter Bar */}
      <div className="relative z-10 flex items-center gap-1.5 overflow-x-auto border-b border-white/[0.05] bg-[#08090c]/60 px-6 py-2.5">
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
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                active
                  ? 'border-[#DEC08A]/50 bg-[#D6B47C]/20 text-[#FAF0DA]'
                  : 'border-white/[0.07] bg-white/[0.02] text-zinc-400 hover:border-white/15 hover:text-zinc-200'
              }`}
            >
              <span>{cat}</span>
              <span
                className={`font-mono text-[10px] ${active ? 'text-[#DEC08A]' : 'text-zinc-500'}`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Editorial Cards Roster */}
      <div className="relative z-10 flex-1 overflow-y-auto px-6 py-6">
        <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((char) => (
            <div
              key={char.id}
              className="unbound-bronze-card group flex flex-col justify-between rounded-2xl p-5 transition duration-300 hover:-translate-y-1 hover:border-[#DEC08A]/50"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {char.avatarDataUrl ? (
                      <img
                        src={char.avatarDataUrl}
                        alt={char.name}
                        className="h-12 w-12 rounded-2xl border border-[#DEC08A]/35 object-cover shadow-lg"
                      />
                    ) : (
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DEC08A]/25 bg-gradient-to-br from-[#FAF0DA]/15 to-[#7C5C2C]/20 text-xl">
                        {char.avatarEmoji}
                      </span>
                    )}
                    <div>
                      <h3 className="font-display text-base font-semibold text-[#FAF0DA]">
                        {char.name}
                      </h3>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                        {char.category && (
                          <span className="text-[#DEC08A]/90">{char.category}</span>
                        )}
                        {char.isUncensoredRecommended && (
                          <span className="inline-flex items-center gap-0.5 text-amber-300">
                            · <Flame className="h-2.5 w-2.5" /> Uncensored
                          </span>
                        )}
                        <span className="text-zinc-500">· T:{char.temperature.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 opacity-60 transition group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => exportCharacter(char)}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-[#DEC08A]"
                      title="Exportar JSON"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void db.characters.delete(char.id)}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/20 hover:text-rose-300"
                      title="Eliminar Mind"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-3.5 text-[13px] leading-relaxed text-zinc-200/90">
                  {char.tagline}
                </p>

                {char.capabilities && char.capabilities.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {char.capabilities.map((cap) => (
                      <span
                        key={cap}
                        className="rounded-md border border-[#DEC08A]/15 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-zinc-300"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                )}

                {char.firstMessage && (
                  <div className="mt-3.5 rounded-xl border border-white/[0.07] bg-black/40 px-3.5 py-2.5">
                    <div className="mb-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#DEC08A]/80">
                      Presentación
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-300/90">
                      &ldquo;{char.firstMessage}&rdquo;
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onStartCharacterChat(char)}
                className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DEC08A]/30 bg-[#D6B47C]/15 py-2.5 text-xs font-semibold text-[#FAF0DA] transition hover:bg-[#D6B47C]/25"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Iniciar conversación
              </button>
            </div>
          ))}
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
            className="animate-modal-pop max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl border border-[#DEC08A]/25 bg-[#0d0e13] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#FAF0DA]">Crear nuevo Mind</h3>
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              {avatarDataUrl ? (
                <img
                  src={avatarDataUrl}
                  alt="Avatar"
                  className="h-14 w-14 rounded-2xl border border-[#DEC08A]/40 object-cover"
                />
              ) : (
                <input
                  type="text"
                  value={avatarEmoji}
                  onChange={(e) => setAvatarEmoji(e.target.value)}
                  className="h-14 w-14 rounded-2xl border border-white/10 bg-black/50 text-center text-xl text-[#FAF0DA] focus:border-[#DEC08A]/50 focus:outline-none"
                />
              )}
              <div className="flex-1 space-y-1.5">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nombre del Mind (ej. Director de Arte, Guionista Noir...)"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm text-[#FAF0DA] focus:border-[#DEC08A]/50 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void handleGenerateAvatar()}
                  disabled={!name.trim() || generatingAvatar}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#DEC08A] hover:text-[#FAF0DA] disabled:opacity-40"
                >
                  {generatingAvatar ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Wand2 className="h-3 w-3" />
                  )}
                  Generar Avatar con IA (Gratis $0)
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-zinc-400">
                  Descripción corta
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Especialidad o estilo"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-zinc-100 focus:border-[#DEC08A]/50 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-zinc-400">
                  Saludo automático (opcional)
                </label>
                <input
                  type="text"
                  value={firstMessage}
                  onChange={(e) => setFirstMessage(e.target.value)}
                  placeholder="Primer mensaje al abrir chat"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs text-zinc-100 focus:border-[#DEC08A]/50 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase text-zinc-400">
                System Prompt (Personalidad y reglas)
              </label>
              <textarea
                rows={4}
                required
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="Define cómo piensa, habla y responde este Mind..."
                className="w-full rounded-xl border border-white/10 bg-black/50 p-3 text-sm text-zinc-100 focus:border-[#DEC08A]/50 focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-zinc-400">
                  Categoría
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MindCategory)}
                  className="w-full rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs text-zinc-100 focus:border-[#DEC08A]/50 focus:outline-none"
                >
                  {MIND_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-zinc-400">
                  Modelo por defecto
                </label>
                <select
                  value={defaultModelId}
                  onChange={(e) => setDefaultModelId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs text-zinc-100 focus:border-[#DEC08A]/50 focus:outline-none"
                >
                  {TEXT_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-zinc-400">
                  <span>Temperatura</span>
                  <span className="text-[#FAF0DA]">{temperature.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.3}
                  step={0.05}
                  value={temperature}
                  onChange={(e) => setTemperature(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D6B47C]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="rounded-full px-4 py-2 text-xs text-zinc-400 hover:text-zinc-200"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="unbound-gold-btn rounded-full px-5 py-2 text-xs font-semibold"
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
