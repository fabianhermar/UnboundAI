import type { Metadata } from 'next';
import { LegalPageView } from '@/components/site/LegalPageView';
import { LEGAL_DOCUMENTS } from '@/content/pages';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Política de cookies y almacenamiento — UnboundAI',
  description:
    'Borrador de la política de cookies y almacenamiento local en navegador utilizado por UnboundAI.',
  path: '/cookies',
});

export default function CookiesPage() {
  return <LegalPageView {...LEGAL_DOCUMENTS.cookies} />;
}
