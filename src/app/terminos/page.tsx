import type { Metadata } from 'next';
import { LegalPageView } from '@/components/site/LegalPageView';
import { LEGAL_DOCUMENTS } from '@/content/pages';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Términos de servicio — UnboundAI',
  description:
    'Borrador de los términos de servicio de UnboundAI, uso de claves de API de terceros y responsabilidad del usuario.',
  path: '/terminos',
});

export default function TerminosPage() {
  return <LegalPageView {...LEGAL_DOCUMENTS.terminos} />;
}
