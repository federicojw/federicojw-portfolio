'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Palette } from 'lucide-react';
import { usePalette } from '@/hooks/usePalette';
import { cn } from '@/lib/cn';
import { applyPaletteToDom, getPaletteById, PALETTES, type PaletteId } from '@/lib/palettes';

interface ThemePickerProps {
  className?: string;
}

/**
 * Staggered Dropdown Color Theme Picker:
 * - Zero native scrollbar; all 9 curated palettes fit cleanly in one concentric 16px/10px frame
 * - Staggered cascade intro (`20ms` per row) paired with a crisp, unified fold-up outro (0 lag/hang)
 * - Every visit, browser refresh, and route navigation auto-shuffles cleanly (anti-repeat)
 */
export function ThemePicker({ className }: ThemePickerProps) {
  const activePaletteId = usePalette();
  const activePalette = getPaletteById(activePaletteId);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const swapTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(swapTimerRef.current);
  }, []);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const applyWithKatana = (nextId: PaletteId) => {
    setOpen(false);
    if (nextId === activePaletteId) return;

    const root = document.documentElement;
    const isReduced =
      root.getAttribute('data-motion') === 'reduced' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.clearTimeout(swapTimerRef.current);

    if (isReduced) {
      applyPaletteToDom(nextId);
      return;
    }

    window.dispatchEvent(new CustomEvent('fjw:theme-slash', { detail: { palette: nextId } }));
    swapTimerRef.current = window.setTimeout(() => applyPaletteToDom(nextId), 95);
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Select color theme (current: ${activePalette.name})`}
        title={`Theme: ${activePalette.name}`}
        className={cn(
          'material-glass group relative inline-flex h-10 cursor-pointer items-center gap-2 rounded-pill px-3 text-xs font-medium text-text',
          'transition-[transform,border-color,color,box-shadow] duration-250 ease-[var(--ease-ios)]',
          'hover:border-accent hover:shadow-[0_0_20px_var(--accent-glow)] active:scale-[0.96]',
          open && 'border-accent shadow-[0_0_22px_var(--accent-glow)]',
        )}
      >
        <Palette
          size={15}
          strokeWidth={1.7}
          aria-hidden="true"
          className="text-accent-text transition-transform duration-300 ease-[var(--ease-ios)] group-hover:rotate-12"
        />
        <span className="hidden lg:inline">Theme</span>
        <span className="flex items-center -space-x-1" aria-hidden="true">
          {activePalette.swatches.map((hex, i) => (
            <span
              key={i}
              className="h-2.5 w-2.5 rounded-full border border-bg/90 shadow-xs"
              style={{ backgroundColor: hex }}
            />
          ))}
        </span>
        <ChevronDown
          size={13}
          strokeWidth={1.9}
          aria-hidden="true"
          className={cn(
            'text-text-faint transition-transform duration-250 ease-[var(--ease-ios)]',
            open ? 'rotate-180 text-accent-text' : 'rotate-0',
          )}
        />
      </button>

      {/* Staggered Cascade Intro + Clean Unified Fold-Up Outro */}
      <div
        aria-hidden={!open}
        className={cn(
          'absolute right-0 top-[calc(100%+18px)] z-[80] w-[276px] origin-top-right will-change-transform sm:w-[292px]',
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100 transition-[opacity,transform] duration-260 ease-[var(--ease-out)]'
            : 'pointer-events-none -translate-y-2.5 scale-[0.95] opacity-0 transition-[opacity,transform] duration-180 ease-[var(--ease-ios)]',
        )}
      >
        <div
          role="listbox"
          aria-label="Color theme palettes"
          data-lenis-prevent
          className="navbar-surface max-h-[min(82svh,580px)] overflow-y-auto rounded-[16px] p-2.5 shadow-[0_28px_70px_-14px_rgba(0,0,0,0.75)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {/* Minimal Header */}
          <div className="mb-1.5 flex items-center justify-between border-b border-hairline px-2 pb-2 pt-0.5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-text-faint">
              Color Theme
            </span>
            <span className="text-[10.5px] font-medium text-accent-text">{activePalette.name}</span>
          </div>

          <ul className="flex flex-col gap-1">
            {PALETTES.map((item, idx) => {
              const isSelected = item.id === activePaletteId;

              return (
                <li
                  key={item.id}
                  style={{
                    transitionDelay: open ? `${idx * 20}ms` : '0ms',
                  }}
                  className={cn(
                    open
                      ? 'translate-y-0 opacity-100 transition-[transform,opacity] duration-220 ease-[var(--ease-out)]'
                      : '-translate-y-1 opacity-0 transition-[transform,opacity] duration-140 ease-[var(--ease-ios)]',
                  )}
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    tabIndex={open ? 0 : -1}
                    onClick={() => applyWithKatana(item.id)}
                    className={cn(
                      'group/opt relative flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left',
                      'transition-[background-color,color,box-shadow,transform] duration-200 ease-[var(--ease-ios)] active:scale-[0.98]',
                      isSelected
                        ? 'bg-accent-soft text-text shadow-[inset_0_0_0_1px_var(--accent)]'
                        : 'text-text-muted hover:bg-surface-hover hover:text-text',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {/* Crisp 3-Tone Editorial Swatch Chip */}
                      <span
                        aria-hidden="true"
                        className="flex h-6 w-9 shrink-0 overflow-hidden rounded-[6px] border border-hairline-strong shadow-xs transition-transform duration-250 ease-[var(--ease-ios)] group-hover/opt:scale-105"
                      >
                        {item.swatches.map((hex, swatchIdx) => (
                          <span
                            key={swatchIdx}
                            className="h-full flex-1"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold leading-tight text-text">
                          {item.name}
                        </p>
                        <p className="truncate text-[10.5px] leading-tight text-text-faint">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={cn(
                        'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-[transform,opacity,background-color] duration-200',
                        isSelected
                          ? 'scale-100 bg-accent text-accent-foreground opacity-100'
                          : 'scale-75 opacity-0',
                      )}
                    >
                      <Check size={10} strokeWidth={2.7} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
