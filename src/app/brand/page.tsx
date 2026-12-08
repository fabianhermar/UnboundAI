import type { Metadata } from 'next';
import { BrandKitPage } from '@/components/BrandKitPage';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Kit de marca — UnboundAI',
  description:
    'Guía oficial de marca de UnboundAI: logotipos SVG/PNG, paleta obsidiana y champán, tipografía, voz de marca y tokens de diseño.',
  path: '/brand',
});

export default function BrandPage() {
  return <BrandKitPage />;
}
