import { Suspense, ViewTransition } from 'react';
import type { Metadata } from 'next';
import { ChatWorkspaceClient } from '@/components/ChatWorkspaceClient';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Espacio de trabajo — UnboundAI',
  description:
    'Chat con modo agente, Studio de imágenes, Video, Audio y Minds con almacenamiento local en tu navegador y soporte para tu propia API key.',
  path: '/chat',
});

export default function ChatWorkspacePage() {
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
      <Suspense fallback={<div className="h-screen w-full bg-[#07070A]" />}>
        <ChatWorkspaceClient />
      </Suspense>
    </ViewTransition>
  );
}
