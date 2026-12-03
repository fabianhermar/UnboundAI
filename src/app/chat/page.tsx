import { ViewTransition } from 'react';
import type { Metadata } from 'next';
import { App } from '@/App';
import type { ActiveTab } from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'UnboundAI — Workspace Agéntico',
  description:
    'Chat agéntico sin censura, generador de imágenes integrado, Studio, Video IA y Minds en privacidad local-first.',
};

const VALID_TABS: ActiveTab[] = ['chat', 'images', 'video', 'audio', 'characters'];

export default async function ChatWorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; model?: string; prompt?: string }>;
}) {
  const resolved = await searchParams;
  const rawTab = resolved?.tab as ActiveTab | undefined;
  const initialTab: ActiveTab = rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'chat';
  const initialModelId = typeof resolved?.model === 'string' ? resolved.model : undefined;
  const initialPrompt = typeof resolved?.prompt === 'string' ? resolved.prompt : undefined;

  return (
    <ViewTransition
      enter={{
        'nav-forward': 'nav-forward',
        'nav-back': 'nav-back',
        default: 'page-fade',
      }}
      exit={{
        'nav-forward': 'nav-forward',
        'nav-back': 'nav-back',
        default: 'page-fade',
      }}
      default="none"
    >
      <App
        initialTab={initialTab}
        initialModelId={initialModelId}
        initialPrompt={initialPrompt}
      />
    </ViewTransition>
  );
}
