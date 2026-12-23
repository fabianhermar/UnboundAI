'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface WaitlistFormProps {
  plan?: 'pro' | 'teams' | 'general';
  idPrefix?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function WaitlistForm({ plan = 'general', idPrefix = 'waitlist' }: WaitlistFormProps) {
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();

    if (!EMAIL_PATTERN.test(trimmed)) {
      setStatus('error');
      setFeedback('Introduce una dirección de correo electrónico válida.');
      return;
    }

    setStatus('loading');
    setFeedback('');

    try {
      const endpoint = process.env.NEXT_PUBLIC_WAITLIST_ENDPOINT?.trim();
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ email: trimmed, plan, _website: honeypot }),
        });
        if (!res.ok) {
          setStatus('error');
          setFeedback('No se pudo completar el registro. Inténtalo de nuevo.');
          return;
        }
      } else if (typeof window !== 'undefined') {
        const key = 'unbound_waitlist_local';
        const existing = JSON.parse(window.localStorage.getItem(key) || '[]') as Array<{
          email: string;
          plan: string;
          createdAt: number;
        }>;
        existing.push({ email: trimmed, plan, createdAt: Date.now() });
        window.localStorage.setItem(key, JSON.stringify(existing.slice(-20)));
      }

      setStatus('success');
      setFeedback(
        'Tu correo quedó registrado en la lista de espera. Te avisaremos al lanzar los planes.'
      );
      setEmail('');
    } catch {
      setStatus('error');
      setFeedback('Error de conexión. Verifica tu red e inténtalo nuevamente.');
    }
  }

  if (status === 'success') {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-4 text-sm text-emerald-100"
      >
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
        <p>{feedback}</p>
      </div>
    );
  }

  const inputId = `${idPrefix}-email`;
  const errorId = `${idPrefix}-error`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      {/* Anti-spam honeypot hidden from assistive tech and users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${idPrefix}-website`}>Sitio web</label>
        <input
          id={`${idPrefix}-website`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="flex-1">
          <label htmlFor={inputId} className="sr-only">
            Correo electrónico
          </label>
          <input
            id={inputId}
            type="email"
            required
            autoComplete="email"
            placeholder="tu@empresa.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === 'error') {
                setStatus('idle');
                setFeedback('');
              }
            }}
            aria-invalid={status === 'error' ? true : undefined}
            aria-describedby={status === 'error' ? errorId : undefined}
            className="min-h-[44px] w-full rounded-xl border border-white/14 bg-[#070709] px-4 py-2.5 text-sm text-[#f5f6f8] placeholder:text-[#7d8496] hover:border-white/24"
          />
        </div>
        <Button type="submit" variant="primary" size="md" loading={status === 'loading'}>
          Avisarme del lanzamiento
        </Button>
      </div>

      {status === 'error' && feedback && (
        <p id={errorId} role="alert" className="text-xs text-red-300">
          {feedback}
        </p>
      )}
      <p className="text-xs text-[#7d8496]">
        Usaremos tu correo únicamente para avisarte sobre los planes de pago. Sin correos
        publicitarios.
      </p>
    </form>
  );
}
