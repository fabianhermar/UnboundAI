import { ViewTransition } from 'react';
import type { Metadata } from 'next';
import { BrandKitPage } from '@/components/BrandKitPage';

export const metadata: Metadata = {
  title: 'UnboundAI — Kit de Marca & Identidad Visual',
  description:
    'Guía oficial de marca de UnboundAI: logotipos SVG/PNG, paleta Obsidiana & Champagne Gold, tipografía, reglas de uso, badges y DESIGN.md.',
};

export default function BrandPage() {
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
      <BrandKitPage />
    </ViewTransition>
  );
}
