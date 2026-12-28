import { cn } from '@/lib/cn';

interface HoverSwapTextProps {
  text: string;
  className?: string;
  hoverClassName?: string;
}

/**
 * Dual-layer vertical text swap on group/link hover (inspired by hover.dev & lenis.dev).
 * Supports custom hoverClassName so buttons with crimson fill keep crisp white text on hover.
 */
export function HoverSwapText({
  text,
  className,
  hoverClassName = 'text-accent-text',
}: HoverSwapTextProps) {
  return (
    <span className={cn('group/swap relative inline-flex overflow-hidden leading-tight', className)}>
      <span className="inline-block transition-transform duration-300 ease-[var(--ease-ios)] group-hover/swap:-translate-y-full group-hover:-translate-y-full">
        {text}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-0 inline-block translate-y-[115%] transition-transform duration-300 ease-[var(--ease-ios)] group-hover/swap:translate-y-0 group-hover:translate-y-0',
          hoverClassName,
        )}
      >
        {text}
      </span>
    </span>
  );
}
