import type { Metadata } from 'next';
import { MarketingLayout } from '@/components/site/MarketingLayout';
import { ModelsCatalogClient } from '@/components/models/ModelsCatalogClient';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { PUBLIC_CATALOG_STATS } from '@/content/models-catalog';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Catálogo de modelos — UnboundAI',
  description:
    'Explora los modelos de texto, imagen, video y audio compatibles con UnboundAI, con filtros por proveedor, acceso gratuito o API key y contexto.',
  path: '/modelos',
});

export default function ModelosPage() {
  return (
    <MarketingLayout>
      <section className="border-b border-white/[0.08]">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Badge tone="accent">Catálogo de modelos</Badge>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold tracking-[-0.03em] text-[#f5f6f8] sm:text-5xl">
            {PUBLIC_CATALOG_STATS.total} modelos configurados en un solo espacio.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#a8aebc]">
            Filtra por modalidad, proveedor o disponibilidad gratuita. Además de este catálogo
            estático, al conectar tu clave de OpenRouter, Venice o un servidor propio puedes cargar
            los modelos adicionales publicados en vivo por tu proveedor.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-5">
            {[
              { label: 'Texto y chat', count: PUBLIC_CATALOG_STATS.byModality.text },
              { label: 'Imagen', count: PUBLIC_CATALOG_STATS.byModality.image },
              { label: 'Video', count: PUBLIC_CATALOG_STATS.byModality.video },
              { label: 'Audio', count: PUBLIC_CATALOG_STATS.byModality.audio },
              { label: 'RAG y Embeddings', count: PUBLIC_CATALOG_STATS.byModality.rag },
            ].map((stat) => (
              <Card key={stat.label} className="p-4">
                <div className="font-display text-2xl font-semibold text-[#f5f6f8]">
                  {stat.count}
                </div>
                <div className="mt-1 text-xs text-[#a8aebc]">{stat.label}</div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <ModelsCatalogClient />
        </div>
      </section>
    </MarketingLayout>
  );
}
