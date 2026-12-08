import type { Metadata } from 'next';
import { Check } from 'lucide-react';
import { MarketingLayout } from '@/components/site/MarketingLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Accordion } from '@/components/ui/Accordion';
import { WaitlistForm } from '@/components/forms/WaitlistForm';
import { PRICING_TIERS } from '@/content/site';
import { PRICING_PAGE_CONTENT } from '@/content/pages';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Precios y planes — UnboundAI',
  description:
    'Usa UnboundAI gratis hoy con tu propia API key. Consulta la estructura prevista de los futuros planes Pro y Equipos y únete a la lista de espera.',
  path: '/precios',
});

export default function PreciosPage() {
  return (
    <MarketingLayout>
      <section className="border-b border-white/[0.08]">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Badge tone="accent">{PRICING_PAGE_CONTENT.eyebrow}</Badge>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold tracking-[-0.03em] text-[#f5f6f8] sm:text-5xl">
            {PRICING_PAGE_CONTENT.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#a8aebc]">
            {PRICING_PAGE_CONTENT.subtitle}
          </p>
          <p className="mt-4 inline-block rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-2 text-xs text-amber-200">
            {PRICING_PAGE_CONTENT.placeholderNotice}
          </p>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {PRICING_TIERS.map((tier) => (
              <Card
                key={tier.id}
                elevated={tier.highlighted}
                className={`flex flex-col justify-between ${
                  tier.highlighted ? 'border-[#d4b47c]/35' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-semibold text-[#f5f6f8]">
                      {tier.name}
                    </h2>
                    {tier.badge && (
                      <Badge tone={tier.id === 'byok-free' ? 'success' : 'accent'}>
                        {tier.badge}
                      </Badge>
                    )}
                  </div>
                  <div className="mt-4 font-display text-2xl font-semibold text-[#f5f6f8]">
                    {tier.priceLabel}
                  </div>
                  <p className="mt-1 text-xs text-[#7d8496]">{tier.billingNote}</p>
                  <p className="mt-4 text-sm leading-relaxed text-[#a8aebc]">{tier.description}</p>
                  <ul className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-5 text-sm text-[#d1d5de]">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check
                          className="mt-1 h-4 w-4 shrink-0 text-[#d4b47c]"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <Button
                    href={tier.ctaHref}
                    variant={tier.id === 'byok-free' ? 'primary' : 'secondary'}
                    size="md"
                    className="w-full"
                  >
                    {tier.ctaLabel}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="border-b border-white/[0.08] bg-[#0a0b0f] py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold text-[#f5f6f8] sm:text-3xl">
            Comparativa prevista de capacidades
          </h2>
          <div className="mt-8 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d0e13]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-[#101218] text-xs font-semibold uppercase tracking-[0.06em] text-[#a8aebc]">
                    <th scope="col" className="px-5 py-4">Capacidad</th>
                    <th scope="col" className="px-5 py-4">Gratis (BYOK)</th>
                    <th scope="col" className="px-5 py-4">Pro</th>
                    <th scope="col" className="px-5 py-4">Equipos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {PRICING_PAGE_CONTENT.comparisonRows.map((row) => (
                    <tr key={row.feature}>
                      <td className="px-5 py-3.5 font-medium text-[#f5f6f8]">{row.feature}</td>
                      <td className="px-5 py-3.5 text-[#a8aebc]">{row.free}</td>
                      <td className="px-5 py-3.5 text-[#d1d5de]">{row.pro}</td>
                      <td className="px-5 py-3.5 text-[#d1d5de]">{row.teams}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Card elevated className="mt-10">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <h2 className="font-display text-xl font-semibold text-[#f5f6f8]">
                  Lista de espera para planes Pro y Equipos
                </h2>
                <p className="mt-2 text-sm text-[#a8aebc]">
                  Recibe notificación directa cuando habilitemos suscripciones y cuentas.
                </p>
              </div>
              <div className="lg:col-span-7">
                <WaitlistForm plan="pro" idPrefix="pricing-waitlist" />
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Billing FAQ */}
      <section className="py-16">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold text-[#f5f6f8] sm:text-3xl">
            Preguntas sobre facturación
          </h2>
          <div className="mt-8">
            <Accordion items={PRICING_PAGE_CONTENT.billingFaqs} defaultOpenId="cambio-plan" />
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
