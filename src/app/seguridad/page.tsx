import type { Metadata } from 'next';
import { Check, Laptop, KeyRound, Mail, Server } from 'lucide-react';
import { MarketingLayout } from '@/components/site/MarketingLayout';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { LANDING_CONTENT } from '@/content/landing';
import { SECURITY_PAGE_CONTENT } from '@/content/pages';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Seguridad y privacidad — UnboundAI',
  description:
    'Arquitectura de privacidad de UnboundAI: historial en navegador, manejo de API keys, proxy sin estado, protección anti-SSRF y reporte de vulnerabilidades.',
  path: '/seguridad',
});

const FLOW_ICONS = [Laptop, Server, KeyRound] as const;

export default function SeguridadPage() {
  return (
    <MarketingLayout>
      <section className="border-b border-white/[0.08]">
        <div className="mx-auto max-w-[960px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Badge tone="accent">{SECURITY_PAGE_CONTENT.eyebrow}</Badge>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-[#f5f6f8] sm:text-5xl">
            {SECURITY_PAGE_CONTENT.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#a8aebc]">
            {SECURITY_PAGE_CONTENT.subtitle}
          </p>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {LANDING_CONTENT.security.flow.map((node, index) => {
              const Icon = FLOW_ICONS[index];
              return (
                <Card key={node.label}>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-[#14161e] text-[#d4b47c]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 font-display text-lg font-semibold text-[#f5f6f8]">
                    {node.label}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#a8aebc]">{node.detail}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] py-16">
        <div className="mx-auto max-w-[960px] space-y-10 px-4 sm:px-6 lg:px-8">
          {SECURITY_PAGE_CONTENT.sections.map((sec) => (
            <article key={sec.id} id={sec.id} className="space-y-3">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#f5f6f8]">
                {sec.title}
              </h2>
              {sec.body.map((paragraph) => (
                <p key={paragraph} className="text-sm leading-[1.75] text-[#a8aebc] sm:text-base">
                  {paragraph}
                </p>
              ))}
            </article>
          ))}

          <div className="grid gap-6 pt-4 md:grid-cols-2">
            <Card>
              <h2 className="text-base font-semibold text-[#f5f6f8]">Qué sí se almacena y dónde</h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#a8aebc]">
                {LANDING_CONTENT.security.stored.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d4b47c]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <h2 className="text-base font-semibold text-[#f5f6f8]">
                Qué no almacenamos en nuestros servidores
              </h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#a8aebc]">
                {LANDING_CONTENT.security.notStored.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-emerald-300"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8">
          <Card elevated className="border-[#d4b47c]/30">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4b47c]/30 bg-[#d4b47c]/10 text-[#d4b47c]">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-xl font-semibold text-[#f5f6f8]">
                  {SECURITY_PAGE_CONTENT.vulnerabilityChannel.title}
                </h2>
                <p className="text-sm leading-relaxed text-[#a8aebc]">
                  {SECURITY_PAGE_CONTENT.vulnerabilityChannel.description}
                </p>
                <p className="font-mono text-sm text-[#f5e6c8]">
                  {SECURITY_PAGE_CONTENT.vulnerabilityChannel.email}
                </p>
                <p className="text-xs text-[#7d8496]">
                  {SECURITY_PAGE_CONTENT.vulnerabilityChannel.pgpNote}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </MarketingLayout>
  );
}
