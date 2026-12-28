'use client';

import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ToastVariant = 'success' | 'error' | 'loading';

interface ToastProps {
  message: string | null;
  variant?: ToastVariant;
  className?: string;
}

export function Toast({ message, variant = 'success', className }: ToastProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      className={cn(
        'pointer-events-none fixed bottom-6 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-md -translate-x-1/2',
        'transition-[opacity,transform] duration-300 ease-[var(--ease-ios)]',
        message ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
        className,
      )}
    >
      {message ? (
        <div
          className={cn(
            'navbar-surface mx-auto flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-text shadow-2xl',
            variant === 'success' && 'border-success/55',
            variant === 'error' && 'border-accent',
            variant === 'loading' && 'border-hairline-strong',
          )}
        >
          <span
            className={cn(
              'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-pill',
              variant === 'success' && 'bg-success/18 text-success',
              variant === 'error' && 'bg-accent-soft text-accent-text',
              variant === 'loading' && 'bg-surface text-accent-text',
            )}
          >
            {variant === 'success' ? <Check size={15} strokeWidth={2.2} aria-hidden="true" /> : null}
            {variant === 'error' ? (
              <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
            ) : null}
            {variant === 'loading' ? (
              <Loader2 size={15} strokeWidth={2} className="animate-spin" aria-hidden="true" />
            ) : null}
          </span>
          <span className="leading-snug">{message}</span>
        </div>
      ) : null}
    </div>
  );
}
