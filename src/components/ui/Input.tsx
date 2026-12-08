import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface FieldBaseProps {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
}

export function TextField({
  id,
  label,
  error,
  helperText,
  className = '',
  ...props
}: FieldBaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const errorId = error ? `${id}-error` : undefined;
  const helperId = helperText ? `${id}-helper` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#d1d5de]">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`min-h-[44px] w-full rounded-xl border bg-[#0c0d11] px-3.5 py-2.5 text-sm text-[#f5f6f8] placeholder:text-[#7d8496] transition-colors ${
          error
            ? 'border-red-400/60 focus-visible:outline-red-400'
            : 'border-white/12 hover:border-white/20'
        } ${className}`.trim()}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-xs text-red-300">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={helperId} className="text-xs text-[#7d8496]">
          {helperText}
        </p>
      )}
    </div>
  );
}

export function TextAreaField({
  id,
  label,
  error,
  helperText,
  className = '',
  ...props
}: FieldBaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const errorId = error ? `${id}-error` : undefined;
  const helperId = helperText ? `${id}-helper` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#d1d5de]">
        {label}
      </label>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-xl border bg-[#0c0d11] px-3.5 py-2.5 text-sm text-[#f5f6f8] placeholder:text-[#7d8496] transition-colors ${
          error
            ? 'border-red-400/60 focus-visible:outline-red-400'
            : 'border-white/12 hover:border-white/20'
        } ${className}`.trim()}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-xs text-red-300">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={helperId} className="text-xs text-[#7d8496]">
          {helperText}
        </p>
      )}
    </div>
  );
}
