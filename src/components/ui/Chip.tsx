'use client';

import type { PointerEvent, ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface ChipProps {
  children: ReactNode;
  active?: boolean;
  className?: string;
}

function updateSplashOrigin(e: PointerEvent<HTMLSpanElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--splash-x', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--splash-y', `${e.clientY - rect.top}px`);
}

/**
 * Cursor-Origin Splash Chip:
 * - Expands a smooth circular crimson splash outward from the exact pointer hover coordinate
 * - `scale-0 opacity-0` at rest guarantees zero sub-pixel hairline leakage at any DPR scaling
 */
export function Chip({ children, active = false, className }: ChipProps) {
  return (
    <span
      onPointerEnter={!active ? updateSplashOrigin : undefined}
      onPointerMove={!active ? updateSplashOrigin : undefined}
      className={cn(
        'group/chip relative inline-flex items-center overflow-hidden rounded-sm border px-3 py-1.5 text-xs font-medium tracking-tight',
        'transition-[border-color,color,transform,box-shadow] duration-300 ease-[var(--ease-ios)]',
        'hover:-translate-y-0.5 hover:border-accent hover:text-accent-foreground hover:shadow-[0_8px_20px_-8px_var(--accent-glow)]',
        active
          ? 'border-accent bg-accent text-accent-foreground'
          : 'border-hairline bg-surface text-text-muted',
        className,
      )}
    >
      {!active ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-[260%] w-[260%] -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-accent opacity-0 transition-[transform,opacity] duration-450 ease-[var(--ease-out)] group-hover/chip:scale-100 group-hover/chip:opacity-100"
          style={{
            left: 'var(--splash-x, 50%)',
            top: 'var(--splash-y, 50%)',
            aspectRatio: '1 / 1',
          }}
        />
      ) : null}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </span>
  );
}
