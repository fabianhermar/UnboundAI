'use client';

import { useEffect, useState } from 'react';
import {
  Search,
  Bot,
  MessageSquare,
  Image as ImageIcon,
  Film,
  Volume2,
  Users,
  Settings,
  EyeOff,
  Plus,
} from 'lucide-react';
import type { Conversation } from '@/lib/db';
import type { ActiveTab } from './Sidebar';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  conversations: Conversation[];
  onSelectConversation: (id: string) => void;
  onNavigate: (tab: ActiveTab) => void;
  onNewChat: (agentMode: boolean) => void;
  onToggleIncognito: () => void;
  onOpenSettings: () => void;
}

export function CommandPalette({
  open,
  onClose,
  conversations,
  onSelectConversation,
  onNavigate,
  onNewChat,
  onToggleIncognito,
  onOpenSettings,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();

  const actions = [
    {
      id: 'new-agent',
      label: 'Nuevo Chat en Modo Agente',
      icon: Bot,
      run: () => {
        onNavigate('chat');
        onNewChat(true);
      },
    },
    {
      id: 'new-chat',
      label: 'Nuevo Chat Clásico',
      icon: Plus,
      run: () => {
        onNavigate('chat');
        onNewChat(false);
      },
    },
    {
      id: 'incognito',
      label: 'Alternar Modo Incógnito (Efímero)',
      icon: EyeOff,
      run: () => {
        onNavigate('chat');
        onToggleIncognito();
      },
    },
    {
      id: 'tab-images',
      label: 'Ir a Estudio de Imágenes',
      icon: ImageIcon,
      run: () => onNavigate('images'),
    },
    {
      id: 'tab-video',
      label: 'Ir a Estudio de Video',
      icon: Film,
      run: () => onNavigate('video'),
    },
    {
      id: 'tab-audio',
      label: 'Ir a Estudio de Audio y Voz',
      icon: Volume2,
      run: () => onNavigate('audio'),
    },
    {
      id: 'tab-chars',
      label: 'Ir a Personajes',
      icon: Users,
      run: () => onNavigate('characters'),
    },
    {
      id: 'settings',
      label: 'Abrir Ajustes y Claves BYOK',
      icon: Settings,
      run: () => onOpenSettings(),
    },
  ].filter((a) => !q || a.label.toLowerCase().includes(q));

  const matchingConvs = conversations
    .filter((c) => !q || c.title.toLowerCase().includes(q))
    .slice(0, 6);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 pt-[12vh] p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-zinc-800 px-4 py-3">
          <Search className="h-4 w-4 text-zinc-500" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar chats, módulos o acciones... (Esc para cerrar)"
            className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
          <kbd className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-[10px] text-zinc-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          {actions.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Acciones rápidas
              </div>
              {actions.map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => {
                      act.run();
                      onClose();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-zinc-200 hover:bg-zinc-900"
                  >
                    <Icon className="h-4 w-4 text-emerald-400" />
                    <span>{act.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {matchingConvs.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Conversaciones recientes
              </div>
              {matchingConvs.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onNavigate('chat');
                    onSelectConversation(c.id);
                    onClose();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-zinc-300 hover:bg-zinc-900"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-zinc-500" />
                  <span className="truncate">{c.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
