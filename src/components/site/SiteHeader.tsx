'use client';

import { useEffect, useState, ViewTransition } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { UnboundLogo } from '@/components/UnboundLogo';
import { MAIN_NAV } from '@/content/site';

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMobileOpen(false);
    }
    if (mobileOpen) {
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
  }, [mobileOpen]);

  return (
    <>
      <a href="#contenido-principal" className="skip-link">
        Saltar al contenido principal
      </a>
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#06070A]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 text-[#F5F2EB] transition-opacity hover:opacity-90"
          >
            <ViewTransition name="unbound-brand" share="morph" default="none">
              <UnboundLogo size={30} />
            </ViewTransition>
            <span className="font-display text-[22px] font-semibold tracking-[-0.03em]">
              UnboundAI
            </span>
          </Link>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-0.5 rounded-full border border-white/[0.08] bg-white/[0.03] p-[5px] md:flex"
          >
            {MAIN_NAV.map((item) => {
              const isActive =
                item.href !== '/#producto' &&
                (pathname === item.href || pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`rounded-full px-4 py-2 text-[14px] font-medium transition-colors ${
                    isActive
                      ? 'bg-white/[0.08] text-[#FAF0DA]'
                      : 'text-[#D4D4D8] hover:bg-white/[0.05] hover:text-[#F5F2EB]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <Link
              href="/chat?tab=images"
              className="inline-flex items-center justify-center rounded-[12px] border border-white/[0.15] px-[18px] py-[10px] text-[14px] font-medium text-[#F5F2EB] transition-colors hover:border-white/25 hover:bg-white/[0.04]"
            >
              Studio
            </Link>
            <Link
              href="/chat"
              className="inline-flex items-center justify-center rounded-[12px] bg-[#D6B47C] px-[18px] py-[10px] text-[14px] font-semibold text-[#050507] transition-colors hover:bg-[#DEC08A]"
            >
              Abrir workspace
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="menu-movil"
            aria-label={mobileOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] border border-white/[0.14] bg-white/[0.03] text-[#F5F2EB] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileOpen && (
          <div
            id="menu-movil"
            className="border-t border-white/[0.08] bg-[#0B0D11] px-5 py-4 md:hidden"
          >
            <nav aria-label="Navegación móvil" className="flex flex-col gap-1">
              {MAIN_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center rounded-[12px] px-3 text-[15px] font-medium text-[#D4D4D8] hover:bg-white/[0.04] hover:text-[#F5F2EB]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2.5 border-t border-white/[0.08] pt-4">
              <Link
                href="/chat?tab=images"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-[12px] border border-white/[0.16] text-[14px] font-medium text-[#F5F2EB]"
              >
                Studio
              </Link>
              <Link
                href="/chat"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-[12px] bg-[#D6B47C] text-[14px] font-semibold text-[#050507]"
              >
                Abrir workspace
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
