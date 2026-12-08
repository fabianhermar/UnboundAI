import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#D6B47C] text-[#050507] hover:bg-[#DEC08A] active:bg-[#B89154] font-semibold',
  secondary:
    'border border-white/[0.18] bg-transparent text-[#F5F2EB] hover:border-white/30 hover:bg-white/[0.04] active:bg-white/[0.07] font-medium',
  ghost:
    'text-[#B4B4BC] hover:text-[#F5F2EB] hover:bg-white/[0.05] active:bg-white/[0.08] font-medium',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-4 py-2 text-sm rounded-[12px] gap-1.5',
  md: 'min-h-[44px] px-5 py-2.5 text-sm rounded-[12px] gap-2',
  lg: 'min-h-[48px] px-6 py-3.5 text-base rounded-[14px] gap-2.5',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e3c898] disabled:pointer-events-none disabled:opacity-45';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
    href: string;
    external?: boolean;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    loading = false,
    className = '',
    children,
  } = props;

  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim();

  if (typeof props.href === 'string') {
    const { href, external, variant: _v, size: _s, loading: _l, className: _c, children: _ch, ...rest } = props;
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
          {...rest}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  const {
    type = 'button',
    disabled,
    variant: _v,
    size: _s,
    loading: _l,
    className: _c,
    children: _ch,
    ...rest
  } = props;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={classes}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
