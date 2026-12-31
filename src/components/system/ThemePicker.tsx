'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Layers, Palette } from 'lucide-react';
import {
  applyBackgroundToDom,
  BACKGROUND_OPTIONS,
  getBackgroundById,
  useBackground,
  type BackgroundVariant,
} from '@/hooks/useBackground';
import { usePalette } from '@/hooks/usePalette';
import { cn } from '@/lib/cn';
import { applyPaletteToDom, getPaletteById, PALETTES, type PaletteId } from '@/lib/palettes';

type PickerTab = 'colors' | 'canvas';

interface ThemePickerProps {
  className?: string;
}

/**
 * Unified Theme & Canvas Staggered Dropdown (9 Colors x 9 Canvases):
 * - Clean segmented tabs without noisy tags: `Colors (9)` & `Canvas (9)`
 * - Both palettes and backgrounds auto-shuffle on visit, refresh, and route change
 * - Manual selection triggers a katana slash mid-cut swap
 */
export function ThemePicker({ className }: ThemePickerProps) {
  const activePaletteId = usePalette();
  const activePalette = getPaletteById(activePaletteId);
  const activeBgId = useBackground();
  const activeBg = getBackgroundById(activeBgId);

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<PickerTab>('colors');
  const [tabAnimDir, setTabAnimDir] = useState<'none' | 'left' | 'right'>('none');
  const containerRef = useRef<HTMLDivElement>(null);
  const swapTimerRef = useRef<number | undefined>(undefined);

  const handleSwitchTab = (nextTab: PickerTab) => {
    if (nextTab === tab) return;
    setTabAnimDir(nextTab === 'canvas' ? 'right' : 'left');
    setTab(nextTab);
  };

  useEffect(() => {
    return () => window.clearTimeout(swapTimerRef.current);
  }, []);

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

  const runKatanaSwap = (applyFn: () => void) => {
    const root = document.documentElement;
    // Follow explicit in-app motion toggle (`data-motion`), matching useReducedMotion.ts
    // so Windows "MinAnimate: 0" performance options don't silently suppress the katana slash.
    const isReduced = root.getAttribute('data-motion') === 'reduced';

    window.clearTimeout(swapTimerRef.current);

    if (isReduced) {
      applyFn();
      return;
    }

    window.dispatchEvent(new CustomEvent('fjw:theme-slash'));
    swapTimerRef.current = window.setTimeout(applyFn, 95);
  };

  const applyPaletteWithKatana = (nextId: PaletteId) => {
    setOpen(false);
    if (nextId === activePaletteId) return;
    runKatanaSwap(() => applyPaletteToDom(nextId));
  };

  const applyBackgroundWithKatana = (nextBg: BackgroundVariant) => {
    setOpen(false);
    if (nextBg === activeBgId) return;
    runKatanaSwap(() => applyBackgroundToDom(nextBg));
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => {
          setTabAnimDir('none');
          setOpen((prev) => !prev);
        }}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Customize theme and background (current: ${activePalette.name}, ${activeBg.label})`}
        title={`Theme: ${activePalette.name} · Canvas: ${activeBg.label}`}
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
          'absolute right-0 top-[calc(100%+18px)] z-[80] w-[280px] origin-top-right will-change-transform sm:w-[296px]',
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100 transition-[opacity,transform] duration-260 ease-[var(--ease-out)]'
            : 'pointer-events-none -translate-y-2.5 scale-[0.95] opacity-0 transition-[opacity,transform] duration-180 ease-[var(--ease-ios)]',
        )}
      >
        <div
          role="dialog"
          aria-label="Theme and background selector"
          data-lenis-prevent
          className="navbar-surface max-h-[min(82svh,580px)] overflow-y-auto rounded-[16px] p-2.5 shadow-[0_28px_70px_-14px_rgba(0,0,0,0.75)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {/* Sliding Elastic Segmented Tab Switcher: Colors (9) | Canvas (9) */}
          <div
            role="tablist"
            aria-label="Appearance category"
            className="relative mb-2 grid grid-cols-2 rounded-[11px] border border-hairline bg-surface p-1"
          >
            {/* GPU sliding active pill with accent glow */}
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-[8px] bg-accent shadow-[0_0_16px_var(--accent-glow)] will-change-transform',
                'transition-transform duration-300 ease-[var(--ease-ios)]',
                tab === 'canvas' ? 'translate-x-full' : 'translate-x-0',
              )}
            />

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'colors'}
              tabIndex={open ? 0 : -1}
              onClick={() => handleSwitchTab('colors')}
              className={cn(
                'relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[11px] font-semibold transition-[color,transform] duration-250 ease-[var(--ease-ios)] active:scale-[0.96]',
                tab === 'colors'
                  ? 'text-accent-foreground'
                  : 'text-text-muted hover:text-text',
              )}
            >
              <Palette
                size={12}
                strokeWidth={2}
                aria-hidden="true"
                className={cn(
                  'transition-transform duration-300 ease-[var(--ease-ios)]',
                  tab === 'colors' ? 'scale-110 rotate-0' : 'scale-95 -rotate-12',
                )}
              />
              <span>Colors</span>
              <span className="opacity-75">({PALETTES.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'canvas'}
              tabIndex={open ? 0 : -1}
              onClick={() => handleSwitchTab('canvas')}
              className={cn(
                'relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[11px] font-semibold transition-[color,transform] duration-250 ease-[var(--ease-ios)] active:scale-[0.96]',
                tab === 'canvas'
                  ? 'text-accent-foreground'
                  : 'text-text-muted hover:text-text',
              )}
            >
              <Layers
                size={12}
                strokeWidth={2}
                aria-hidden="true"
                className={cn(
                  'transition-transform duration-300 ease-[var(--ease-ios)]',
                  tab === 'canvas' ? 'scale-110 rotate-0' : 'scale-95 rotate-12',
                )}
              />
              <span>Canvas</span>
              <span className="opacity-75">({BACKGROUND_OPTIONS.length})</span>
            </button>
          </div>

          <div className="overflow-hidden">
            {tab === 'colors' ? (
              <ul
                key="tab-colors"
                role="listbox"
                aria-label="Color palettes"
                className="flex flex-col gap-1"
              >
                {PALETTES.map((item, idx) => {
                  const isSelected = item.id === activePaletteId;
                  const useTabAnim = open && tabAnimDir === 'left';

                  return (
                    <li
                      key={item.id}
                      style={{
                        transitionDelay: open && !useTabAnim ? `${idx * 18}ms` : '0ms',
                        animationDelay: useTabAnim ? `${idx * 18}ms` : undefined,
                      }}
                      className={cn(
                        useTabAnim
                          ? 'animate-tab-in-left'
                          : open
                            ? 'translate-y-0 opacity-100 transition-[transform,opacity] duration-220 ease-[var(--ease-out)]'
                            : '-translate-y-1 opacity-0 transition-[transform,opacity] duration-140 ease-[var(--ease-ios)]',
                      )}
                    >
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        tabIndex={open ? 0 : -1}
                        onClick={() => applyPaletteWithKatana(item.id)}
                        className={cn(
                          'group/opt relative flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left',
                          'transition-[background-color,color,box-shadow,transform] duration-200 ease-[var(--ease-ios)] active:scale-[0.98]',
                          isSelected
                            ? 'bg-accent-soft text-text shadow-[inset_0_0_0_1px_var(--accent)]'
                            : 'text-text-muted hover:bg-surface-hover hover:text-text',
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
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
            ) : (
              <ul
                key="tab-canvas"
                role="listbox"
                aria-label="Interactive backgrounds"
                className="flex flex-col gap-1"
              >
                {BACKGROUND_OPTIONS.map((bg, idx) => {
                  const isSelected = bg.id === activeBgId;
                  const useTabAnim = open && tabAnimDir === 'right';

                  return (
                    <li
                      key={bg.id}
                      style={{
                        transitionDelay: open && !useTabAnim ? `${idx * 18}ms` : '0ms',
                        animationDelay: useTabAnim ? `${idx * 18}ms` : undefined,
                      }}
                      className={cn(
                        useTabAnim
                          ? 'animate-tab-in-right'
                          : open
                            ? 'translate-y-0 opacity-100 transition-[transform,opacity] duration-220 ease-[var(--ease-out)]'
                            : '-translate-y-1 opacity-0 transition-[transform,opacity] duration-140 ease-[var(--ease-ios)]',
                      )}
                    >
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        tabIndex={open ? 0 : -1}
                        onClick={() => applyBackgroundWithKatana(bg.id)}
                        className={cn(
                          'group/opt relative flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left',
                          'transition-[background-color,color,box-shadow,transform] duration-200 ease-[var(--ease-ios)] active:scale-[0.98]',
                          isSelected
                            ? 'bg-accent-soft text-text shadow-[inset_0_0_0_1px_var(--accent)]'
                            : 'text-text-muted hover:bg-surface-hover hover:text-text',
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold leading-tight text-text">
                            {bg.label}
                          </p>
                          <p className="mt-0.5 truncate text-[10.5px] leading-tight text-text-faint">
                            {bg.subtitle}
                          </p>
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
