import type { Metadata } from 'next';
import { MarketingLayout } from '@/components/site/MarketingLayout';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { CHANGELOG_ENTRIES } from '@/content/pages';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Novedades y cambios — UnboundAI',
  description:
    'Registro cronológico de mejoras, actualizaciones de seguridad y nuevas capacidades de UnboundAI.',
  path: '/changelog',
});

export default function ChangelogPage() {
  return (
    <MarketingLayout>
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[860px] px-4 sm:px-6 lg:px-8">
          <Badge tone="accent">Novedades</Badge>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-[#f5f6f8] sm:text-5xl">
            Registro de cambios
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#a8aebc]">
            Seguimiento de lanzamientos y mejoras de la plataforma. Las entradas iniciales se
            muestran como formato de ejemplo hasta publicar el historial definitivo de versiones.
          </p>

          <div className="mt-10 space-y-6">
            {CHANGELOG_ENTRIES.map((entry) => (
              <Card key={entry.version}>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-semibold text-[#f5e6c8]">
                      {entry.version}
                    </span>
                    <Badge tone="warning">[{entry.tag}]</Badge>
                  </div>
                  <span className="text-xs text-[#7d8496]">{entry.date}</span>
                </div>
                <h2 className="mt-4 font-display text-xl font-semibold text-[#f5f6f8]">
                  {entry.title}
                </h2>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#a8aebc]">
                  {entry.changes.map((change) => (
                    <li key={change} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d4b47c]"
                        aria-hidden="true"
                      />
                      <span>{change}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
