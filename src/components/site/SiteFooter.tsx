import Link from 'next/link';
import { UnboundLogo } from '@/components/UnboundLogo';
import { FOOTER_COLUMNS, SITE_CONFIG } from '@/content/site';

export function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#050507]">
      <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-[#F5F2EB]">
              <UnboundLogo size={26} />
              <span className="font-display text-[20px] font-semibold tracking-[-0.03em]">
                UnboundAI
              </span>
            </Link>
            <p className="max-w-xs text-[14px] leading-[1.6] text-[#A1A1AA]">
              {SITE_CONFIG.privacyTagline}
            </p>
            <span className="font-mono text-[12px] tracking-[0.08em] text-[#8B8B95]">
              LOCAL-FIRST · STATELESS PROXY
            </span>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="flex flex-col gap-3">
                <h2 className="font-mono text-[12px] uppercase tracking-[0.1em] text-[#8B8B95]">
                  {col.title}
                </h2>
                <ul className="flex flex-col gap-2.5">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-[14px] text-[#D4D4D8] transition-colors hover:text-[#FAF0DA]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/[0.07] pt-8 text-[13px] text-[#8B8B95] sm:flex-row sm:items-center sm:justify-between">
          <p>{SITE_CONFIG.copyright}</p>
          <div className="flex flex-wrap items-center gap-5">
            {SITE_CONFIG.socialLinks.map((social) => (
              <span key={social.label} className="text-[#8B8B95]">
                {social.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
