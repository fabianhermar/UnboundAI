import { AlertTriangle } from 'lucide-react';
import { MarketingLayout } from './MarketingLayout';
import { Badge } from '@/components/ui/Badge';
import { LEGAL_DRAFT_BANNER } from '@/content/pages';

interface LegalSection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
}

interface LegalPageViewProps {
  title: string;
  description: string;
  updatedAt: string;
  sections: readonly LegalSection[];
}

export function LegalPageView({
  title,
  description,
  updatedAt,
  sections,
}: LegalPageViewProps) {
  return (
    <MarketingLayout>
      <article className="py-16 lg:py-20">
        <div className="mx-auto max-w-[820px] px-4 sm:px-6 lg:px-8">
          <Badge tone="neutral">Documentación legal</Badge>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-[#f5f6f8] sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-base text-[#a8aebc]">{description}</p>
          <p className="mt-2 text-xs text-[#7d8496]">Última actualización: {updatedAt}</p>

          <div
            role="note"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <p>{LEGAL_DRAFT_BANNER}</p>
          </div>

          <div className="mt-10 space-y-8 border-t border-white/[0.08] pt-8">
            {sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="font-display text-xl font-semibold text-[#f5f6f8]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-sm leading-[1.75] text-[#a8aebc] sm:text-base">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </article>
    </MarketingLayout>
  );
}
