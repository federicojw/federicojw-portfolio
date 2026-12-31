'use client';

import { useEffect, useRef } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme, type ThemeMode } from '@/hooks/useTheme';
import { cn } from '@/lib/cn';

interface ThemeToggleProps {
  className?: string;
}

/**
 * Lightweight 60fps Katana Theme Toggle:
 * - Fires pure-GPU 12° katana slash first, then swaps `data-theme` atomically at 95ms mid-cut
 * - Zero wildcard `* { transition: ... }` DOM repaint storm!
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const theme = useTheme();
  const flipTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(flipTimerRef.current);
  }, []);

  const toggle = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    // Follow explicit in-app motion toggle (`data-motion`), matching useReducedMotion.ts
    // so Windows "MinAnimate: 0" performance options don't silently suppress the katana slash.
    const isReduced = root.getAttribute('data-motion') === 'reduced';

    window.clearTimeout(flipTimerRef.current);

    const applyTheme = () => {
      root.setAttribute('data-theme', next);
      root.style.colorScheme = next;
      try {
        window.localStorage.setItem('fjw-theme', next);
      } catch {
        // Storage disabled
      }
    };

    if (isReduced) {
      applyTheme();
      return;
    }

    window.dispatchEvent(new CustomEvent('fjw:theme-slash', { detail: { next } }));
    // Swap theme tokens cleanly in one frame right as the blade crosses viewport center
    flipTimerRef.current = window.setTimeout(applyTheme, 95);
  };

  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        'material-glass relative inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-pill text-text',
        'transition-[transform,border-color,color,box-shadow] duration-200 ease-[var(--ease-ios)]',
        'hover:border-accent hover:text-accent hover:shadow-[0_0_20px_var(--accent-glow)] active:scale-[0.95]',
        className,
      )}
    >
      <span className="relative h-5 w-5">
        <Sun
          strokeWidth={1.6}
          aria-hidden="true"
          className={cn(
            'absolute inset-0 h-5 w-5 transition-[transform,opacity] duration-400 ease-[var(--ease-ios)]',
            theme === 'light'
              ? 'rotate-0 scale-100 opacity-100'
              : '-rotate-90 scale-50 opacity-0',
          )}
        />
        <Moon
          strokeWidth={1.6}
          aria-hidden="true"
          className={cn(
            'absolute inset-0 h-5 w-5 transition-[transform,opacity] duration-400 ease-[var(--ease-ios)]',
            theme === 'dark'
              ? 'rotate-0 scale-100 opacity-100'
              : 'rotate-90 scale-50 opacity-0',
          )}
        />
      </span>
    </button>
  );
}
