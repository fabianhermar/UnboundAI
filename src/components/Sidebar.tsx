'use client';

import { useState, ViewTransition } from 'react';
import Link from 'next/link';
import {
  MessageSquare,
  Image as ImageIcon,
  Video,
  Mic,
  User,
  KeyRound,
  Trash2,
  PanelLeftClose,
  Search,
  Pin,
  Folder,
  Plus,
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

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  icon: typeof MessageSquare;
}> = [
  { id: 'chat', label: 'Chat agéntico', icon: MessageSquare },
  { id: 'images', label: 'Studio', icon: ImageIcon },
  { id: 'video', label: 'Video', icon: Video },
  { id: 'audio', label: 'Audio y voz', icon: Mic },
  { id: 'characters', label: 'Minds', icon: User },
];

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
    <aside className="flex h-full w-[264px] shrink-0 flex-col gap-[22px] border-r border-white/[0.07] bg-[#0B0D11] px-4 pb-[18px] pt-[22px] text-[#F5F2EB] select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-1.5">
        <Link
          href="/"
          transitionTypes={['nav-back']}
          onClick={() => onCloseMobile?.()}
          className="inline-flex items-center gap-2.5 text-[#F5F2EB] transition-opacity hover:opacity-90"
        >
          {onCloseMobile ? (
            <UnboundLogo size={28} />
          ) : (
            <ViewTransition name="unbound-brand" share="morph" default="none">
              <UnboundLogo size={28} />
            </ViewTransition>
          )}
          <span className="font-display text-[21px] font-semibold tracking-[-0.03em]">
            UnboundAI
          </span>
        </Link>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-[10px] p-1.5 text-[#8B8B95] transition hover:bg-white/[0.05] hover:text-[#F5F2EB]"
            aria-label="Cerrar menú"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Primary CTA: Nuevo chat */}
      <button
        type="button"
        onClick={() => {
          onTabChange('chat');
          onNewChat();
          onCloseMobile?.();
        }}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-[#D6B47C] px-4 py-[13px] text-[15px] font-semibold text-[#050507] transition-colors hover:bg-[#DEC08A]"
      >
        <Plus className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
        <span>Nuevo chat</span>
      </button>

      {/* ESPACIO Module Navigation */}
      <nav aria-label="Módulos del workspace" className="flex flex-col gap-1">
        <span className="px-2.5 pb-2 font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
          ESPACIO
        </span>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTabChange(item.id);
                onCloseMobile?.();
              }}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-[12px] border px-3 py-[11px] text-[15px] font-medium transition-colors ${
                isActive
                  ? 'border-[#DEC08A]/20 bg-[#DEC08A]/[0.08] text-[#FAF0DA]'
                  : 'border-transparent bg-transparent text-[#B4B4BC] hover:bg-white/[0.04] hover:text-[#F5F2EB]'
              }`}
            >
              <Icon className="h-[19px] w-[19px] shrink-0" strokeWidth={1.7} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* CARPETAS */}
      <div className="flex flex-col gap-3">
        <span className="px-2.5 font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
          CARPETAS
        </span>
        <div className="flex flex-wrap gap-1.5 px-1">
          {(['Todas', ...CHAT_FOLDERS] as const).map((f) => {
            const active = selectedFolder === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setSelectedFolder(f)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-[13px] transition-colors ${
                  active
                    ? 'bg-[#F5F2EB] font-medium text-[#050507]'
                    : 'border border-white/[0.12] text-[#C9C9D0] hover:border-white/25 hover:text-[#F5F2EB]'
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {/* CHATS */}
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="flex items-center justify-between px-2.5">
          <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">CHATS</span>
          {conversations.length > 3 && (
            <div className="flex items-center gap-1 rounded-[8px] border border-white/[0.08] bg-white/[0.03] px-2 py-0.5">
              <Search className="h-3 w-3 text-[#8B8B95]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar…"
                className="w-20 bg-transparent text-[11px] text-[#F5F2EB] placeholder-[#8B8B95] focus:outline-none"
              />
            </div>
          )}
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto px-1">
          {filteredConvs.length === 0 ? (
            <div className="flex flex-col gap-2 rounded-[16px] border border-dashed border-white/[0.15] px-4 py-5">
              <span className="text-[14px] font-medium text-[#D4D4D8]">
                Aún no hay conversaciones
              </span>
              <span className="text-[13px] leading-[1.55] text-[#A1A1AA]">
                Tus chats se guardan solo en este navegador. Empieza uno nuevo o prueba un Mind.
              </span>
            </div>
          ) : (
            filteredConvs.map((conv) => {
              const active = activeTab === 'chat' && conv.id === activeConversationId;
              const currentFolder = conv.folder || 'General';
              const nextFolder =
                CHAT_FOLDERS[(CHAT_FOLDERS.indexOf(currentFolder) + 1) % CHAT_FOLDERS.length];

              return (
                <div
                  key={conv.id}
                  className={`group flex items-center justify-between rounded-[11px] px-2.5 py-2 text-[13px] transition-colors ${
                    active
                      ? 'bg-[#DEC08A]/[0.1] text-[#FAF0DA]'
                      : 'text-[#B4B4BC] hover:bg-white/[0.04] hover:text-[#F5F2EB]'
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
                      <Pin className="h-3.5 w-3.5 shrink-0 text-[#DEC08A]" />
                    ) : (
                      <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#8B8B95]" />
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
                      className="rounded p-1 text-[#8B8B95] hover:bg-white/10 hover:text-[#DEC08A]"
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
                      className="rounded p-1 text-[#8B8B95] hover:bg-white/10 hover:text-[#F5F2EB]"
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
                      className="rounded p-1 text-[#8B8B95] hover:bg-white/10 hover:text-[#FB7185]"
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

      {/* Bottom Privacy Badge + API Keys */}
      <div className="mt-auto flex flex-col gap-3">
        <div className="flex items-center gap-2.5 rounded-[14px] border border-[#34D399]/20 bg-[#34D399]/[0.07] px-3.5 py-3">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#34D399]" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] font-semibold text-[#6EE7B7]">Modo privado</span>
            <span className="text-[12px] text-[#A1A1AA]">Local-first · BYOK</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onCloseMobile?.();
          }}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] px-3 py-[11px] text-[14px] font-medium text-[#D4D4D8] transition-colors hover:bg-white/[0.05] hover:text-[#F5F2EB]"
        >
          <KeyRound className="h-[18px] w-[18px] shrink-0" strokeWidth={1.7} aria-hidden="true" />
          <span>API y claves</span>
        </button>
      </div>
    </aside>
  );
}
