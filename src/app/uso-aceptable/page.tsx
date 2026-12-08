import type { Metadata } from 'next';
import { LegalPageView } from '@/components/site/LegalPageView';
import { LEGAL_DOCUMENTS } from '@/content/pages';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Política de uso aceptable — UnboundAI',
  description:
    'Borrador de la política de uso aceptable de UnboundAI, usos prohibidos y cumplimiento con proveedores de modelos.',
  path: '/uso-aceptable',
});

export default function UsoAceptablePage() {
  return <LegalPageView {...LEGAL_DOCUMENTS['uso-aceptable']} />;
}
