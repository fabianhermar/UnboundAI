'use client';

import type { ModelMaker } from '@/shared/models';
import { withBasePath } from '@/lib/base-path';

export const MAKER_LABELS: Record<ModelMaker, string> = {
  unbound: 'UnboundAI',
  openrouter: 'OpenRouter',
  venice: 'Venice AI',
  deepseek: 'DeepSeek',
  abliteration: 'Abliteration · Venice',
  zhipu: 'Z.ai (GLM)',
  qwen: 'Qwen · Alibaba',
  aion: 'Aion Labs',
  gemini: 'Google Gemini',
  gemma: 'Google Gemma',
  google: 'Google',
  anthropic: 'Anthropic · Claude',
  openai: 'OpenAI',
  xai: 'xAI · Grok',
  moonshot: 'Moonshot · Kimi',
  minimax: 'MiniMax',
  meta: 'Meta · Llama',
  mistral: 'Mistral AI',
  amazon: 'Amazon AWS',
  nvidia: 'NVIDIA',
  baidu: 'Baidu · ERNIE',
  liquid: 'Liquid AI',
  blackforest: 'Black Forest Labs',
  bytedance: 'ByteDance',
  krea: 'Krea',
  ideogram: 'Ideogram',
  recraft: 'Recraft',
  luma: 'Luma Labs',
  tencent: 'Tencent · Hunyuan',
  kling: 'Kling AI',
  runway: 'Runway',
  elevenlabs: 'ElevenLabs',
  kokoro: 'Kokoro · Venice',
  gradium: 'Gradium · Venice',
  sonilo: 'Sonilo · Venice',
  pollinations: 'Pollinations',
  custom: 'Custom / Ollama',
};

/**
 * Maps each ModelMaker to its official SVG logo downloaded into /public/logos/.
 */
const MAKER_LOGO_SRC: Record<ModelMaker, string> = {
  openai: '/logos/openai.svg',
  anthropic: '/logos/anthropic.svg',
  gemini: '/logos/gemini.svg',
  gemma: '/logos/gemma.svg',
  google: '/logos/google.svg',
  nvidia: '/logos/nvidia.svg',
  meta: '/logos/meta.svg',
  deepseek: '/logos/deepseek.svg',
  qwen: '/logos/qwen.svg',
  xai: '/logos/xai.svg',
  moonshot: '/logos/moonshot.svg',
  zhipu: '/logos/zhipu.svg',
  minimax: '/logos/minimax.svg',
  mistral: '/logos/mistral.svg',
  amazon: '/logos/amazon.svg',
  baidu: '/logos/baidu.svg',
  liquid: '/logos/liquid.svg',
  openrouter: '/logos/openrouter.svg',
  venice: '/logos/venice.svg',
  abliteration: '/logos/venice.svg',
  aion: '/logos/aion.svg',
  blackforest: '/logos/blackforest.svg',
  bytedance: '/logos/bytedance.svg',
  kling: '/logos/kling.svg',
  runway: '/logos/runway.svg',
  luma: '/logos/luma.svg',
  ideogram: '/logos/ideogram.svg',
  recraft: '/logos/recraft.svg',
  tencent: '/logos/tencent.svg',
  krea: '/logos/krea.svg',
  elevenlabs: '/logos/elevenlabs.svg',
  kokoro: '/logos/venice.svg',
  gradium: '/logos/venice.svg',
  sonilo: '/logos/venice.svg',
  pollinations: '/logos/pollinations.svg',
  custom: '/logos/custom.svg',
  unbound: '/logos/unbound.svg',
};

interface ModelLogoProps {
  maker: ModelMaker;
  size?: 'xs' | 'sm' | 'md';
}

export function ModelLogo({ maker, size = 'md' }: ModelLogoProps) {
  const src = withBasePath(MAKER_LOGO_SRC[maker] ?? '/logos/venice.svg');
  const label = MAKER_LABELS[maker] ?? 'AI';

  const boxSize =
    size === 'xs'
      ? 'h-4 w-4 rounded-md p-[2px]'
      : size === 'sm'
      ? 'h-5 w-5 rounded-md p-[2.5px]'
      : 'h-8 w-8 rounded-lg p-1.5';

  return (
    <span
      title={label}
      className={`inline-flex shrink-0 items-center justify-center border border-white/[0.1] bg-white/[0.05] ${boxSize}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={label}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-contain"
      />
    </span>
  );
}
