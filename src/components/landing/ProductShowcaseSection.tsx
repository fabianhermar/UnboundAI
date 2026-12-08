'use client';

import { useState } from 'react';
import { ArrowUpRight, Bot, Film, Image as ImageIcon, MessageSquare, Volume2 } from 'lucide-react';
import { LANDING_CONTENT, type ShowcaseTabId } from '@/content/landing';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { ShowcaseMockup } from './ProductUiMockups';

const TAB_ICONS: Record<ShowcaseTabId, typeof MessageSquare> = {
  chat: MessageSquare,
  images: ImageIcon,
  video: Film,
  audio: Volume2,
  minds: Bot,
};

export function ProductShowcaseSection() {
  const [activeTab, setActiveTab] = useState<ShowcaseTabId>('images');

  const options = LANDING_CONTENT.showcase.tabs.map((tab) => {
    const Icon = TAB_ICONS[tab.id];
    return {
      id: tab.id,
      label: tab.label,
      icon: <Icon className="h-4 w-4" aria-hidden="true" />,
    };
  });

  return (
    <Tabs<ShowcaseTabId>
      ariaLabel="Herramientas de UnboundAI"
      options={options}
      activeId={activeTab}
      onChange={setActiveTab}
    >
      {(currentId) => {
        const current = LANDING_CONTENT.showcase.tabs.find((t) => t.id === currentId)!;
        return (
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-4">
              <h3 className="font-editorial text-3xl leading-[1.12] tracking-[-0.015em] text-[#f5f6f8] sm:text-4xl">
                {current.headline}
              </h3>
              <p className="text-sm leading-[1.75] text-[#a8aebc]">{current.description}</p>
              <div className="pt-2">
                <Button href={current.ctaHref} variant="secondary" size="md" className="rounded-full">
                  <span>{current.ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
            <div className="space-y-2.5 lg:col-span-8">
              <ShowcaseMockup tab={current.id} />
              <p className="text-right font-mono text-[11px] text-[#7d8496]">
                {current.mockupCaption}
              </p>
            </div>
          </div>
        );
      }}
    </Tabs>
  );
}
