import type { Metadata } from 'next';
import { MarketingLayout } from '@/components/site/MarketingLayout';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DOCS_PAGE_CONTENT } from '@/content/pages';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Documentación — UnboundAI',
  description:
    'Guía de inicio rápido, configuración de API keys por proveedor, atajos de teclado y respaldo de datos en JSON para UnboundAI.',
  path: '/docs',
});

export default function DocsPage() {
  return (
    <MarketingLayout>
      <section className="border-b border-white/[0.08]">
        <div className="mx-auto max-w-[1040px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Badge tone="accent">{DOCS_PAGE_CONTENT.eyebrow}</Badge>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-[#f5f6f8] sm:text-5xl">
            {DOCS_PAGE_CONTENT.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#a8aebc]">
            {DOCS_PAGE_CONTENT.subtitle}
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {DOCS_PAGE_CONTENT.quickStart.map((item) => (
              <Card key={item.step}>
                <span className="font-mono text-xs text-[#d4b47c]">Paso {item.step}</span>
                <h2 className="mt-2 font-display text-lg font-semibold text-[#f5f6f8]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#a8aebc]">{item.text}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] bg-[#0a0b0f] py-16">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold text-[#f5f6f8] sm:text-3xl">
            Cómo obtener y configurar tu API key por proveedor
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {DOCS_PAGE_CONTENT.providerGuides.map((guide) => (
              <Card key={guide.name} className="flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#f5f6f8]">
                    {guide.name}
                  </h3>
                  <ol className="mt-4 list-decimal space-y-2.5 pl-4 text-sm leading-relaxed text-[#a8aebc]">
                    {guide.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
                <p className="mt-5 border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-[#7d8496]">
                  {guide.note}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto grid max-w-[1040px] gap-8 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <Card>
            <h2 className="font-display text-xl font-semibold text-[#f5f6f8]">
              Atajos de teclado
            </h2>
            <dl className="mt-5 divide-y divide-white/[0.06] text-sm">
              {DOCS_PAGE_CONTENT.shortcuts.map((sc) => (
                <div key={sc.keys} className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <dt>
                    <kbd className="rounded-lg border border-white/14 bg-[#14161e] px-2.5 py-1 font-mono text-xs text-[#f5e6c8]">
                      {sc.keys}
                    </kbd>
                  </dt>
                  <dd className="text-xs text-[#a8aebc] sm:text-right">{sc.action}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="flex flex-col justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#f5f6f8]">
                Exportar, importar y borrar datos
              </h2>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#a8aebc]">
                {DOCS_PAGE_CONTENT.backupSteps.map((step) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d4b47c]"
                      aria-hidden="true"
                    />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6 pt-4">
              <Button href="/chat" variant="primary" size="md">
                Abrir el espacio de trabajo
              </Button>
            </div>
          </Card>
        </div>
      </section>
    </MarketingLayout>
  );
}
