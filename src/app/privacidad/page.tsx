import type { Metadata } from 'next';
import { LegalPageView } from '@/components/site/LegalPageView';
import { LEGAL_DOCUMENTS } from '@/content/pages';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Política de privacidad — UnboundAI',
  description:
    'Borrador de la política de privacidad de UnboundAI: almacenamiento local en el navegador, proxy sin estado y proveedores externos.',
  path: '/privacidad',
});

export default function PrivacidadPage() {
  return <LegalPageView {...LEGAL_DOCUMENTS.privacidad} />;
}
