'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { MediaFrame } from './MediaFrame';

export interface SliderMediaItem {
  src: string;
  caption?: string;
}

interface AutoSliderProps {
  images: Array<string | SliderMediaItem>;
  alt: string;
  aspect?: '16/10' | '16/9' | '4/3';
  intervalMs?: number;
  hoverZoom?: boolean;
  className?: string;
}

function normalizeItems(images: Array<string | SliderMediaItem>): SliderMediaItem[] {
  return images.map((item) => (typeof item === 'string' ? { src: item } : item));
}

/**
 * Horizontal smooth left-to-right AutoSlider:
 * - 1 image: static clean frame + caption title below (no bullets)
 * - >1 images: smooth horizontal slide every `intervalMs`, pauses 6s after manual bullet click,
 *   centered bullets underneath, and per-photo caption title
 * - Hover zoom off by default for clean, steady experience photos
 */
export function AutoSlider({
  images,
  alt,
  aspect = '16/10',
  intervalMs = 4000,
  hoverZoom = false,
  className,
}: AutoSliderProps) {
  const items = normalizeItems(images);
  const [index, setIndex] = useState(0);
  const pausedRef = useRef(false);
  const reducedMotion = useReducedMotion();
  const resumeTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(resumeTimerRef.current);
  }, []);

  useEffect(() => {
    if (items.length <= 1 || reducedMotion) return;

    const timer = window.setInterval(() => {
      if (pausedRef.current || document.hidden) return;
      setIndex((prev) => (prev + 1) % items.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [items.length, intervalMs, reducedMotion]);

  if (items.length === 0) {
    return null;
  }

  const activeItem = items[index] ?? items[0]!;

  if (items.length === 1) {
    return (
      <figure className={cn('space-y-2.5', className)}>
        <MediaFrame src={activeItem.src} alt={activeItem.caption ?? alt} aspect={aspect} hoverZoom={hoverZoom} />
        {activeItem.caption ? (
          <figcaption className="text-center text-xs font-medium text-text-faint">
            {activeItem.caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  const handleSelect = (nextIdx: number) => {
    setIndex(nextIdx);
    pausedRef.current = true;
    window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => {
      pausedRef.current = false;
    }, 6000);
  };

  return (
    <figure className={cn('space-y-2.5', className)}>
      <div className="overflow-hidden rounded-lg">
        <div
          className="flex transition-transform duration-700 ease-[var(--ease-ios)] will-change-transform"
          style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
        >
          {items.map((item, i) => (
            <div key={`${item.src}-${i}`} className="w-full shrink-0">
              <MediaFrame
                src={item.src}
                alt={item.caption ?? `${alt} slide ${i + 1}`}
                aspect={aspect}
                hoverZoom={hoverZoom}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Centered pagination bullets */}
      <div className="flex items-center justify-center gap-1.5 pt-0.5">
        {items.map((item, i) => (
          <button
            key={`${item.src}-${i}`}
            type="button"
            onClick={() => handleSelect(i)}
            aria-label={`Show photo ${i + 1}: ${item.caption ?? alt}`}
            className={cn(
              'h-2 cursor-pointer rounded-pill transition-[width,background-color] duration-300 ease-[var(--ease-ios)]',
              i === index ? 'w-6 bg-accent' : 'w-2 bg-hairline-strong hover:bg-text-muted',
            )}
          />
        ))}
      </div>

      {/* Active photo title */}
      {activeItem.caption ? (
        <figcaption className="text-center text-xs font-medium text-text-faint">
          {activeItem.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
