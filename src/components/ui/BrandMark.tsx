import type { SVGProps } from 'react';
import { cn } from '@/lib/cn';

interface BrandMarkProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

/**
 * Custom FJ monogram with a 12-degree katana slash cut.
 */
export function BrandMark({ size = 32, className, ...props }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      {...props}
    >
      {/* F + J geometric strokes */}
      <path
        d="M8 9H21V13.5H12.5V18H19.5V22.5H12.5V31H8V9Z"
        fill="currentColor"
      />
      <path
        d="M27.5 9H32V24.5C32 28.5 29.2 31 24.8 31C22.4 31 20.5 30.2 19.2 28.9L22 25.7C22.7 26.4 23.6 26.8 24.7 26.8C26.5 26.8 27.5 25.8 27.5 24V9Z"
        fill="currentColor"
      />
      {/* 12-degree katana slash glint */}
      <path
        d="M4 25.5L36 18.7"
        stroke="var(--accent)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
