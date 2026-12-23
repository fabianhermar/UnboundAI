'use client';

import { useSearchParams } from 'next/navigation';
import { App } from '@/App';
import type { ActiveTab } from '@/components/Sidebar';

const VALID_TABS: ActiveTab[] = ['chat', 'images', 'video', 'audio', 'characters'];

export function ChatWorkspaceClient() {
  const searchParams = useSearchParams();
  const rawTab = searchParams.get('tab') as ActiveTab | null;
  const initialTab: ActiveTab = rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'chat';
  const initialModelId = searchParams.get('model') || undefined;
  const initialPrompt = searchParams.get('prompt') || undefined;

  return (
    <App
      initialTab={initialTab}
      initialModelId={initialModelId}
      initialPrompt={initialPrompt}
    />
  );
}
