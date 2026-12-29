'use client';

import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  PointerEvent,
  ReactNode,
} from 'react';
import { cn } from '@/lib/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';
type HoverEffect = 'katana' | 'splash';

interface SharedProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  hoverEffect?: HoverEffect;
  children: ReactNode;
  className?: string;
}

type ButtonAsButton = SharedProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsAnchor = SharedProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    external?: boolean;
  };

export type ButtonProps = ButtonAsButton | ButtonAsAnchor;

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-4 text-xs',
  md: 'min-h-11 px-6 text-sm',
  lg: 'min-h-12 px-7 text-sm',
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'group/btn relative overflow-hidden bg-text text-bg hover:border-accent hover:text-accent-foreground border border-transparent hover:-translate-y-1 hover:shadow-[0_18px_38px_-10px_var(--accent-glow)]',
  secondary:
    'group/btn relative overflow-hidden material-glass text-text hover:border-accent hover:text-accent-foreground hover:-translate-y-1 hover:shadow-[0_16px_36px_-10px_var(--accent-glow)]',
  ghost:
    'group/btn relative overflow-hidden bg-transparent text-text-muted hover:text-text hover:bg-surface',
};

function isExternalHref(href: string): boolean {
  return href.startsWith('https://') || href.startsWith('http://');
}

function updateSplashOrigin(e: PointerEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--splash-x', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--splash-y', `${e.clientY - rect.top}px`);
}

function getButtonClasses(variant: ButtonVariant, size: ButtonSize, className?: string): string {
  return cn(
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill font-medium tracking-tight',
    'transition-[transform,color,border-color,background-color,box-shadow] duration-350 ease-[var(--ease-ios)]',
    'active:scale-[0.96] disabled:pointer-events-none disabled:opacity-45',
    sizeClasses[size],
    variantClasses[variant],
    className,
  );
}

/**
 * Dual-stage executive hover system on `group/btn` (scoped away from parent cards):
 * - `katana`: two-layer staggered crimson blade sweep + metallic light sheen + kinetic vertical label swap
 * - `splash`: double-wave cursor-origin crimson ink splash + outer ruby shockwave + kinetic vertical label swap
 */
function ButtonInner({
  variant,
  hoverEffect,
  children,
}: {
  variant: ButtonVariant;
  hoverEffect: HoverEffect;
  children: ReactNode;
}) {
  const hasFill = variant === 'primary' || variant === 'secondary';
  return (
    <>
      {hasFill && hoverEffect === 'katana' ? (
        <>
          {/* Leading bright accent afterimage layer */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 inset-y-0 -translate-x-[120%] skew-x-[-16deg] bg-[rgba(var(--accent-bright-rgb),0.55)] opacity-0 transition-[transform,opacity] duration-300 ease-[var(--ease-out)] group-hover/btn:translate-x-0 group-hover/btn:opacity-100"
          />
          {/* Solid luxury crimson blade fill */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 inset-y-0 -translate-x-[125%] skew-x-[-16deg] bg-accent opacity-0 transition-[transform,opacity] delay-75 duration-400 ease-[var(--ease-out)] group-hover/btn:translate-x-0 group-hover/btn:opacity-100"
          />
          {/* Specular steel edge glint */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-2 left-0 w-12 -translate-x-[280%] skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/45 to-transparent opacity-0 transition-[transform,opacity] delay-100 duration-600 ease-[var(--ease-out)] group-hover/btn:translate-x-[700%] group-hover/btn:opacity-100"
          />
        </>
      ) : null}

      {hasFill && hoverEffect === 'splash' ? (
        <>
          {/* Outer translucent accent shockwave ring expanding from cursor entry point */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute h-[280%] w-[280%] -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-[rgba(var(--accent-bright-rgb),0.40)] opacity-0 transition-[transform,opacity] duration-400 ease-[var(--ease-out)] group-hover/btn:scale-100 group-hover/btn:opacity-100"
            style={{
              left: 'var(--splash-x, 50%)',
              top: 'var(--splash-y, 50%)',
              aspectRatio: '1 / 1',
            }}
          />
          {/* Solid crimson ink drop blooming smoothly from exact cursor coordinate */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute h-[250%] w-[250%] -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-accent opacity-0 transition-[transform,opacity] delay-50 duration-500 ease-[var(--ease-out)] group-hover/btn:scale-100 group-hover/btn:opacity-100"
            style={{
              left: 'var(--splash-x, 50%)',
              top: 'var(--splash-y, 50%)',
              aspectRatio: '1 / 1',
            }}
          />
        </>
      ) : null}

      {/* Dual-layer vertical kinetic slot-swap for crisp tactile feedback */}
      {hasFill ? (
        <span className="relative z-10 inline-flex overflow-hidden py-0.5 leading-tight">
          <span className="inline-flex items-center gap-2 transition-transform duration-350 ease-[var(--ease-ios)] group-hover/btn:-translate-y-[140%]">
            {children}
          </span>
          <span
            aria-hidden="true"
            className="absolute inset-0 inline-flex translate-y-[140%] items-center justify-center gap-2 text-accent-foreground transition-transform duration-350 ease-[var(--ease-ios)] group-hover/btn:translate-y-0"
          >
            {children}
          </span>
        </span>
      ) : (
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      )}
    </>
  );
}

export function Button(props: ButtonProps) {
  if (typeof props.href === 'string') {
    const {
      href,
      external,
      variant = 'primary',
      size = 'md',
      hoverEffect = 'katana',
      children,
      className,
      target,
      rel,
      onPointerEnter,
      onPointerMove,
      ...anchorProps
    } = props;
    const isExt = external ?? isExternalHref(href);
    return (
      <a
        href={href}
        target={isExt ? '_blank' : target}
        rel={isExt ? 'noopener noreferrer' : rel}
        onPointerEnter={(e) => {
          if (hoverEffect === 'splash') updateSplashOrigin(e);
          onPointerEnter?.(e);
        }}
        onPointerMove={(e) => {
          if (hoverEffect === 'splash') updateSplashOrigin(e);
          onPointerMove?.(e);
        }}
        className={getButtonClasses(variant, size, className)}
        {...anchorProps}
      >
        <ButtonInner variant={variant} hoverEffect={hoverEffect}>
          {children}
        </ButtonInner>
      </a>
    );
  }

  const {
    type = 'button',
    variant = 'primary',
    size = 'md',
    hoverEffect = 'katana',
    children,
    className,
    onPointerEnter,
    onPointerMove,
    ...buttonProps
  } = props;

  return (
    <button
      type={type}
      onPointerEnter={(e) => {
        if (hoverEffect === 'splash') updateSplashOrigin(e);
        onPointerEnter?.(e);
      }}
      onPointerMove={(e) => {
        if (hoverEffect === 'splash') updateSplashOrigin(e);
        onPointerMove?.(e);
      }}
      className={getButtonClasses(variant, size, className)}
      {...buttonProps}
    >
      <ButtonInner variant={variant} hoverEffect={hoverEffect}>
        {children}
      </ButtonInner>
    </button>
  );
}
