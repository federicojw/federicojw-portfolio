'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { ensureGsapPlugins, gsap, ScrollTrigger } from '@/lib/gsap';

interface AnimatedGpaProps {
  /** Formatted GPA string such as "3.32 / 4.00" or "3.32". */
  value: string;
  className?: string;
  duration?: number;
}

interface ParsedGpa {
  target: number;
  decimals: number;
  prefix: string;
  suffix: string;
}

function parseGpa(raw: string): ParsedGpa | null {
  const match = raw.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const prefix = match[1] ?? '';
  const numStr = match[2] ?? '';
  const suffix = match[3] ?? '';
  const target = Number.parseFloat(numStr);
  if (!Number.isFinite(target)) return null;
  const dotIdx = numStr.indexOf('.');
  const decimals = dotIdx === -1 ? 0 : numStr.length - dotIdx - 1;
  return { target, decimals, prefix, suffix };
}

/**
 * Smooth ScrollTrigger numeric count-up for GPA values:
 * - Renders final value on SSR / initial paint (SEO, screen readers, and E2E safe)
 * - Counts up from 0.00 to target with tabular-nums whenever scrolled into view
 * - Respects prefers-reduced-motion
 */
export function AnimatedGpa({ value, className, duration = 0.72 }: AnimatedGpaProps) {
  const numRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const parsed = parseGpa(value);

  useGSAP(
    () => {
      const el = numRef.current;
      if (!el || !parsed || reducedMotion) return;
      ensureGsapPlugins();

      const counter = { current: 0 };
      let activeTween: gsap.core.Tween | null = null;

      const format = (val: number) => val.toFixed(parsed.decimals);

      const playCount = () => {
        activeTween?.kill();
        counter.current = 0;
        el.textContent = format(0);

        activeTween = gsap.to(counter, {
          current: parsed.target,
          duration,
          ease: 'power3.out',
          onUpdate: () => {
            el.textContent = format(counter.current);
          },
          onComplete: () => {
            el.textContent = format(parsed.target);
          },
        });
      };

      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 92%',
        end: 'bottom 8%',
        onEnter: playCount,
        onEnterBack: playCount,
      });

      return () => {
        activeTween?.kill();
        st.kill();
        el.textContent = format(parsed.target);
      };
    },
    { scope: numRef, dependencies: [value, duration, reducedMotion] },
  );

  if (!parsed) {
    return <span className={cn('tabular-nums', className)}>{value}</span>;
  }

  return (
    <span className={cn('tabular-nums', className)}>
      {parsed.prefix}
      <span ref={numRef} className="tabular-nums">
        {parsed.target.toFixed(parsed.decimals)}
      </span>
      {parsed.suffix}
    </span>
  );
}
