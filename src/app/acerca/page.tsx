import type { Metadata } from 'next';
import { MarketingLayout } from '@/components/site/MarketingLayout';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ABOUT_PAGE_CONTENT } from '@/content/pages';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Acerca de UnboundAI',
  description:
    'Conoce la misión y los principios de producto de UnboundAI: privacidad por diseño, transparencia y libertad para elegir modelos.',
  path: '/acerca',
});

export default function AcercaPage() {
  return (
    <MarketingLayout>
      <section className="border-b border-white/[0.08] py-16 lg:py-20">
        <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8">
          <Badge tone="accent">{ABOUT_PAGE_CONTENT.eyebrow}</Badge>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-[#f5f6f8] sm:text-5xl">
            {ABOUT_PAGE_CONTENT.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#a8aebc]">
            {ABOUT_PAGE_CONTENT.subtitle}
          </p>

          <Card elevated className="mt-10">
            <h2 className="font-display text-xl font-semibold text-[#f5f6f8]">Nuestra misión</h2>
            <p className="mt-3 text-sm leading-[1.75] text-[#d1d5de] sm:text-base">
              {ABOUT_PAGE_CONTENT.mission}
            </p>
            <p className="mt-4 text-xs text-[#7d8496]">{ABOUT_PAGE_CONTENT.companyDetailsNote}</p>
          </Card>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold text-[#f5f6f8] sm:text-3xl">
            Principios de producto
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {ABOUT_PAGE_CONTENT.principles.map((principle) => (
              <Card key={principle.title}>
                <h3 className="font-display text-lg font-semibold text-[#f5f6f8]">
                  {principle.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#a8aebc]">
                  {principle.description}
                </p>
              </Card>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Button href="/chat" variant="primary" size="md">
              Abrir el chat
            </Button>
            <Button href="/contacto" variant="secondary" size="md">
              Contactar con el equipo
            </Button>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
