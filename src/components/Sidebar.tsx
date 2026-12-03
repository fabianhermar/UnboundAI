'use client';

import { useState, ViewTransition } from 'react';
import Link from 'next/link';
import {
  Bot,
  Image as ImageIcon,
  Film,
  Volume2,
  Sparkles,
  KeyRound,
  Trash2,
  PanelLeftClose,
  Search,
  Pin,
  Folder,
  MoreHorizontal,
  Shield,
  Command,
  Home,
  Palette,
} from 'lucide-react';
import { CHAT_FOLDERS, type ChatFolder, type Conversation } from '@/lib/db';
import { UnboundLogo } from './UnboundLogo';

export type ActiveTab = 'chat' | 'images' | 'video' | 'audio' | 'characters';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onTogglePinConversation: (id: string, pinned: boolean) => void;
  onChangeConversationFolder: (id: string, folder: ChatFolder) => void;
  onOpenSettings: () => void;
  onOpenCommandPalette: () => void;
  onCloseMobile?: () => void;
}

export function Sidebar({
  activeTab,
  onTabChange,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onTogglePinConversation,
  onChangeConversationFolder,
  onOpenSettings,
  onOpenCommandPalette,
  onCloseMobile,
}: SidebarProps) {
  const [search, setSearch] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<'Todas' | ChatFolder>('Todas');

  const filteredConvs = conversations
    .filter((c) => {
      if (selectedFolder !== 'Todas' && (c.folder || 'General') !== selectedFolder) return false;
      if (search.trim() && !c.title.toLowerCase().includes(search.trim().toLowerCase())) {
        return false;
      }
      return true;
    })
    .sort(
      (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.updatedAt - a.updatedAt
    );

  return (
    <aside className="flex h-full w-[252px] flex-col bg-[#070709] text-zinc-300 select-none">
      {/* Brand Wordmark (Venice-inspired italic serif) */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <button
          type="button"
          onClick={() => {
            onTabChange('chat');
            onNewChat();
            onCloseMobile?.();
          }}
          className="flex items-center gap-2 transition hover:opacity-90"
        >
          {onCloseMobile ? (
            <UnboundLogo size={28} />
          ) : (
            <ViewTransition name="unbound-brand" share="morph" default="none">
              <UnboundLogo size={28} />
            </ViewTransition>
          )}
          <span className="font-display text-[22px] font-semibold leading-none tracking-tight text-white">
            Unbound<span className="text-[#d6b47c]">AI</span>
          </span>
        </button>
        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/5 hover:text-zinc-200"
            aria-label="Cerrar menú"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/5 hover:text-zinc-200"
            title="Paleta de comandos (Ctrl+K)"
          >
            <Command className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Primary Navigation */}
      <nav className="space-y-0.5 px-2.5 pt-1">
        <button
          type="button"
          onClick={() => {
            onTabChange('chat');
            onNewChat();
            onCloseMobile?.();
          }}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
            activeTab === 'chat' && !activeConversationId
              ? 'bg-white/[0.08] text-white'
              : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
          }`}
        >
          <Bot className="h-4 w-4 shrink-0" />
          <span>Chat agéntico</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onTabChange('images');
            onCloseMobile?.();
          }}
          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition ${
            activeTab === 'images'
              ? 'bg-white/[0.08] text-white'
              : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
          }`}
        >
          <span className="flex items-center gap-3">
            <ImageIcon className="h-4 w-4 shrink-0" />
            <span>Studio</span>
          </span>
          <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-medium text-indigo-300">
            Nuevo
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onTabChange('video');
            onCloseMobile?.();
          }}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
            activeTab === 'video'
              ? 'bg-white/[0.08] text-white'
              : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
          }`}
        >
          <Film className="h-4 w-4 shrink-0" />
          <span>Video IA</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onTabChange('characters');
            onCloseMobile?.();
          }}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
            activeTab === 'characters'
              ? 'bg-white/[0.08] text-white'
              : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
          }`}
        >
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>Minds</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onTabChange('audio');
            onCloseMobile?.();
          }}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
            activeTab === 'audio'
              ? 'bg-white/[0.08] text-white'
              : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
          }`}
        >
          <Volume2 className="h-4 w-4 shrink-0" />
          <span>Audio y Voz</span>
        </button>

        <div className="my-2 border-t border-white/[0.06]" />

        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onCloseMobile?.();
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-zinc-400 transition hover:bg-white/[0.04] hover:text-zinc-100"
        >
          <KeyRound className="h-4 w-4 shrink-0" />
          <span>API y Claves</span>
        </button>

        <Link
          href="/brand"
          transitionTypes={['nav-forward']}
          onClick={() => onCloseMobile?.()}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-zinc-500 transition hover:bg-white/[0.04] hover:text-[#DEC08A]"
        >
          <Palette className="h-4 w-4 shrink-0" />
          <span>Kit de Marca</span>
        </Link>

        <Link
          href="/"
          transitionTypes={['nav-back']}
          onClick={() => onCloseMobile?.()}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-zinc-500 transition hover:bg-white/[0.04] hover:text-zinc-200"
        >
          <Home className="h-4 w-4 shrink-0" />
          <span>Página de inicio</span>
        </Link>
      </nav>

      {/* Folders Section */}
      <div className="px-4 pt-4 pb-2">
        <div className="mb-2 text-[11px] font-medium text-zinc-500">Carpetas</div>
        <div className="flex flex-wrap gap-1">
          {(['Todas', ...CHAT_FOLDERS] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setSelectedFolder(f)}
              className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition ${
                selectedFolder === f
                  ? 'bg-white/10 text-white'
                  : 'text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Chats Section */}
      <div className="flex min-h-0 flex-1 flex-col px-2.5 pt-2">
        <div className="mb-1.5 flex items-center justify-between px-1.5">
          <span className="text-[11px] font-medium text-zinc-500">Chats</span>
          {conversations.length > 3 && (
            <div className="flex items-center gap-1 rounded-md bg-white/[0.04] px-1.5 py-0.5">
              <Search className="h-3 w-3 text-zinc-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar..."
                className="w-20 bg-transparent text-[10px] text-zinc-200 placeholder-zinc-600 focus:outline-none"
              />
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto space-y-0.5 pr-0.5">
          {filteredConvs.length === 0 ? (
            <p className="px-2 py-2 text-[11px] text-zinc-600">
              Tus conversaciones privadas aparecerán aquí.
            </p>
          ) : (
            filteredConvs.map((conv) => {
              const active = activeTab === 'chat' && conv.id === activeConversationId;
              const currentFolder = conv.folder || 'General';
              const nextFolder =
                CHAT_FOLDERS[(CHAT_FOLDERS.indexOf(currentFolder) + 1) % CHAT_FOLDERS.length];

              return (
                <div
                  key={conv.id}
                  className={`group flex items-center justify-between rounded-lg px-2 py-1.5 text-[12px] transition ${
                    active
                      ? 'bg-white/[0.08] text-white'
                      : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onTabChange('chat');
                      onSelectConversation(conv.id);
                      onCloseMobile?.();
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    {conv.pinned ? (
                      <Pin className="h-3 w-3 shrink-0 text-[#d6b47c]" />
                    ) : (
                      <Bot className="h-3.5 w-3.5 shrink-0 text-zinc-600" />
                    )}
                    <span className="truncate">{conv.title || 'Nueva conversación'}</span>
                  </button>
                  <div className="ml-1 flex shrink-0 items-center opacity-0 transition group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onTogglePinConversation(conv.id, !conv.pinned);
                      }}
                      className="rounded p-1 text-zinc-500 hover:bg-white/10 hover:text-[#d6b47c]"
                      title={conv.pinned ? 'Desfijar' : 'Fijar chat'}
                    >
                      <Pin className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChangeConversationFolder(conv.id, nextFolder);
                      }}
                      className="rounded p-1 text-zinc-500 hover:bg-white/10 hover:text-zinc-200"
                      title={`Carpeta: ${currentFolder} → mover a ${nextFolder}`}
                    >
                      <Folder className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteConversation(conv.id);
                      }}
                      className="rounded p-1 text-zinc-500 hover:bg-white/10 hover:text-rose-400"
                      title="Eliminar chat"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Compact Bottom User / Privacy Footer */}
      <div className="border-t border-white/[0.06] p-3">
        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onCloseMobile?.();
          }}
          className="flex w-full items-center justify-between rounded-xl px-2 py-1.5 text-left transition hover:bg-white/[0.04]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#d6b47c]/30 to-[#d6b47c]/10 text-[#d6b47c] ring-1 ring-[#d6b47c]/30">
              <Shield className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-medium text-zinc-100">Modo Privado</div>
              <div className="truncate text-[10px] text-zinc-500">Local-first · BYOK</div>
            </div>
          </div>
          <MoreHorizontal className="h-4 w-4 shrink-0 text-zinc-500" />
        </button>
      </div>
    </aside>
  );
}
