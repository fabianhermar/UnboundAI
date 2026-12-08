import type { Metadata } from 'next';
import { LandingPage } from '@/components/LandingPage';
import { LANDING_CONTENT } from '@/content/landing';
import {
  buildFaqPageJsonLd,
  buildOrganizationJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
  buildWebSiteJsonLd,
} from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'UnboundAI — Espacio de IA privado con tus propias claves',
  description:
    'Chat agéntico, imágenes, video, audio y asistentes en un solo lugar. Tu historial se guarda en tu navegador y tú eliges el proveedor con tu API key.',
  path: '/',
});

export default function HomePage() {
  const structuredData = [
    buildOrganizationJsonLd(),
    buildWebSiteJsonLd(),
    buildSoftwareApplicationJsonLd(),
    buildFaqPageJsonLd(LANDING_CONTENT.faqs),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <LandingPage />
    </>
  );
}
