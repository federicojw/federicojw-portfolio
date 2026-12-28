'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import { BrandMark } from './BrandMark';

interface MediaFrameProps {
  src: string;
  alt: string;
  aspect?: '16/10' | '16/9' | '4/3' | '3/4' | 'square';
  active?: boolean;
  hudCorners?: boolean;
  hoverZoom?: boolean;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

const aspectClasses: Record<NonNullable<MediaFrameProps['aspect']>, string> = {
  '16/10': 'aspect-[16/10]',
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '3/4': 'aspect-[3/4]',
  square: 'aspect-square',
};

export function MediaFrame({
  src,
  alt,
  aspect = '16/10',
  active = false,
  hudCorners = false,
  hoverZoom = true,
  className,
  imgClassName,
  priority = false,
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  const expectedFile = src.split('/').pop() ?? src;

  return (
    <div
      className={cn(
        'group/media relative overflow-hidden rounded-lg border border-hairline bg-bg-elevated',
        'transition-[border-color,box-shadow] duration-500 ease-[var(--ease-out)]',
        hoverZoom && 'hover:border-accent',
        active && 'card-active-glow border-hairline-strong',
        aspectClasses[aspect],
        className,
      )}
    >
      {!failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onError={() => setFailed(true)}
          className={cn(
            'h-full w-full object-cover',
            hoverZoom &&
              'transition-[transform,filter] duration-500 ease-[var(--ease-out)] group-hover/media:scale-[1.04] group-hover/media:brightness-[1.06]',
            imgClassName,
          )}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="relative flex h-full w-full flex-col items-center justify-center gap-3 bg-surface p-6 text-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-px -rotate-[12deg] bg-hairline"
          />
          <BrandMark size={36} className="text-text-faint" />
          <span className="type-label text-text-muted">{alt}</span>
          {process.env.NODE_ENV === 'development' ? (
            <span className="type-caption text-text-faint">Asset slot: {expectedFile}</span>
          ) : null}
        </div>
      )}

      {hudCorners ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-3">
          <span
            className={cn(
              'absolute left-0 top-0 h-3 w-3 border-l border-t transition-colors duration-300',
              active ? 'border-accent' : 'border-hairline-strong',
            )}
          />
          <span
            className={cn(
              'absolute right-0 top-0 h-3 w-3 border-r border-t transition-colors duration-300',
              active ? 'border-accent' : 'border-hairline-strong',
            )}
          />
          <span
            className={cn(
              'absolute bottom-0 left-0 h-3 w-3 border-b border-l transition-colors duration-300',
              active ? 'border-accent' : 'border-hairline-strong',
            )}
          />
          <span
            className={cn(
              'absolute bottom-0 right-0 h-3 w-3 border-b border-r transition-colors duration-300',
              active ? 'border-accent' : 'border-hairline-strong',
            )}
          />
        </div>
      ) : null}
    </div>
  );
}
