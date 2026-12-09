'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export function FinalPromptCta() {
  const router = useRouter();
  const [prompt, setPrompt] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (trimmed) {
      router.push(`/chat?prompt=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/chat');
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-[680px] flex-wrap items-center gap-2 rounded-[10px] border border-white/[0.16] bg-[#060709] p-2 pl-5 focus-within:border-[#DEC08A]/60"
    >
      <label htmlFor="cta-prompt" className="sr-only">
        Tu primer prompt
      </label>
      <input
        id="cta-prompt"
        type="text"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Genera una ciudad futurista de oro y obsidiana…"
        className="min-w-[200px] flex-1 bg-transparent py-3 text-[16px] text-[#F5F2EB] placeholder-[#8B8B95] focus:outline-none"
      />
      <button
        type="submit"
        className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#D6B47C] px-6 py-3.5 text-[15px] font-semibold text-[#050507] transition-colors hover:bg-[#DEC08A]"
      >
        Lanzar en /chat
      </button>
    </form>
  );
}
