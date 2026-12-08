import type { Metadata } from 'next';
import { MarketingLayout } from '@/components/site/MarketingLayout';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ContactForm } from '@/components/forms/ContactForm';
import { SITE_CONFIG } from '@/content/site';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Contacto — UnboundAI',
  description:
    'Ponte en contacto con UnboundAI para consultas generales, planes para equipos, soporte técnico o reportes de seguridad.',
  path: '/contacto',
});

export default function ContactoPage() {
  return (
    <MarketingLayout>
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8">
          <Badge tone="accent">Contacto</Badge>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-[#f5f6f8] sm:text-5xl">
            Hablemos sobre tu caso de uso.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#a8aebc]">
            Escríbenos mediante el formulario o utiliza los canales directos de correo según el
            motivo de tu consulta.
          </p>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <Card elevated className="lg:col-span-7">
              <ContactForm />
            </Card>

            <div className="space-y-4 lg:col-span-5">
              <Card>
                <h2 className="font-display text-lg font-semibold text-[#f5f6f8]">
                  Canales directos
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs text-[#7d8496]">Consultas generales</dt>
                    <dd className="mt-0.5 font-mono text-xs text-[#f5e6c8]">
                      {SITE_CONFIG.contactEmails.general}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7d8496]">Soporte técnico</dt>
                    <dd className="mt-0.5 font-mono text-xs text-[#f5e6c8]">
                      {SITE_CONFIG.contactEmails.support}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7d8496]">Reporte de vulnerabilidades</dt>
                    <dd className="mt-0.5 font-mono text-xs text-[#f5e6c8]">
                      {SITE_CONFIG.contactEmails.security}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7d8496]">Legal y privacidad</dt>
                    <dd className="mt-0.5 font-mono text-xs text-[#f5e6c8]">
                      {SITE_CONFIG.contactEmails.legal}
                    </dd>
                  </div>
                </dl>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
