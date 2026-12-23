'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { TextAreaField, TextField } from '@/components/ui/Input';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('general');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [serverFeedback, setServerFeedback] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string; message?: string } = {};

    if (name.trim().length < 2) {
      nextErrors.name = 'Indica tu nombre (mínimo 2 caracteres).';
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = 'Introduce una dirección de correo válida.';
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Escribe un mensaje de al menos 10 caracteres.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus('error');
      return;
    }

    setErrors({});
    setServerFeedback('');
    setStatus('loading');

    try {
      const endpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT?.trim();
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            topic,
            message: message.trim(),
            _website: honeypot,
          }),
        });
        if (!res.ok) {
          setStatus('error');
          setServerFeedback('No se pudo enviar el mensaje. Inténtalo de nuevo.');
          return;
        }
      }

      setStatus('success');
      setServerFeedback(
        endpoint
          ? 'Hemos recibido tu mensaje. Responderemos lo antes posible.'
          : 'Mensaje preparado en modo estático. Configura NEXT_PUBLIC_CONTACT_ENDPOINT (ej. Formspree) para recepción automática.'
      );
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setStatus('error');
      setServerFeedback('Error de conexión. Inténtalo de nuevo en unos momentos.');
    }
  }

  if (status === 'success') {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-400/10 p-6 text-sm text-emerald-100"
      >
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-medium text-emerald-50">Mensaje enviado</p>
          <p className="text-emerald-100/90">{serverFeedback}</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Sitio web</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id="contact-name"
          label="Nombre"
          autoComplete="name"
          placeholder="Tu nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          required
        />
        <TextField
          id="contact-email"
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          placeholder="tu@empresa.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-topic" className="block text-sm font-medium text-[#d1d5de]">
          Motivo de consulta
        </label>
        <select
          id="contact-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#0c0d11] px-3.5 py-2.5 text-sm text-[#f5f6f8] hover:border-white/20"
        >
          <option value="general">Consulta general</option>
          <option value="equipos">Plan Equipos / despliegue corporativo</option>
          <option value="soporte">Soporte técnico</option>
          <option value="seguridad">Seguridad y privacidad</option>
          <option value="legal">Legal y cumplimiento</option>
        </select>
      </div>

      <TextAreaField
        id="contact-message"
        label="Mensaje"
        rows={5}
        placeholder="Describe brevemente en qué podemos ayudarte..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        error={errors.message}
        required
      />

      {serverFeedback && status === 'error' && (
        <p role="alert" className="text-sm text-red-300">
          {serverFeedback}
        </p>
      )}

      <div className="flex items-center justify-between gap-4 pt-1">
        <p className="text-xs text-[#7d8496]">
          Endpoint listo para conectar con [COMPLETAR proveedor de correo].
        </p>
        <Button type="submit" variant="primary" size="md" loading={status === 'loading'}>
          Enviar mensaje
        </Button>
      </div>
    </form>
  );
}
