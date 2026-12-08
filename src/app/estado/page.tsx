import type { Metadata } from 'next';
import { Activity } from 'lucide-react';
import { MarketingLayout } from '@/components/site/MarketingLayout';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { STATUS_COMPONENTS } from '@/content/pages';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Estado del servicio — UnboundAI',
  description:
    'Panel de disponibilidad de la aplicación web, el proxy sin estado y las pasarelas de UnboundAI.',
  path: '/estado',
});

export default function EstadoPage() {
  return (
    <MarketingLayout>
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[860px] px-4 sm:px-6 lg:px-8">
          <Badge tone="accent">Estado del servicio</Badge>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-[#f5f6f8] sm:text-5xl">
            Disponibilidad de la plataforma
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#a8aebc]">
            Esta página funciona como maqueta estructural lista para conectarse a un servicio externo
            de monitorización ([COMPLETAR: Better Stack, Statuspage, UptimeRobot o endpoint /api/health]).
          </p>

          <Card elevated className="mt-8 border-emerald-400/25">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
                <Activity className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-[#f5f6f8]">
                  Estado general: Maqueta operativa
                </h2>
                <p className="text-xs text-[#a8aebc]">
                  Conectar a monitorización automática para mostrar métricas reales de disponibilidad.
                </p>
              </div>
            </div>
          </Card>

          <div className="mt-6 space-y-3">
            {STATUS_COMPONENTS.map((comp) => (
              <Card key={comp.name} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-sm font-semibold text-[#f5f6f8]">{comp.name}</h3>
                  <p className="mt-1 text-xs text-[#a8aebc]">{comp.detail}</p>
                </div>
                <Badge tone={comp.status.includes('COMPLETAR') ? 'warning' : 'success'}>
                  {comp.status}
                </Badge>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
