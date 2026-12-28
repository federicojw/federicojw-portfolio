'use client';

import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { ensureGsapPlugins, gsap, MOTION } from '@/lib/gsap';

interface RevealProps {
  children: ReactNode;
  y?: number;
  x?: number;
  scale?: number;
  delay?: number;
  duration?: number;
  reversible?: boolean;
  className?: string;
}

/**
 * Pronounced reversible scroll intro/outro reveal (GPU transform + opacity).
 */
export function Reveal({
  children,
  y = 48,
  x = 0,
  scale = 0.97,
  delay = 0,
  duration = MOTION.durSlow,
  reversible = true,
  className,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !ref.current) return;
      ensureGsapPlugins();

      gsap.fromTo(
        ref.current,
        { opacity: 0, y, x, scale },
        {
          opacity: 1,
          y: 0,
          x: 0,
          scale: 1,
          duration,
          delay,
          ease: MOTION.easeOut,
          clearProps: 'willChange',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 90%',
            end: 'bottom 10%',
            toggleActions: reversible ? 'play reverse play reverse' : 'play none none none',
          },
        },
      );
    },
    { scope: ref, dependencies: [reducedMotion, y, x, scale, delay, duration, reversible] },
  );

  return (
    <div ref={ref} className={cn('will-change-transform', className)}>
      {children}
    </div>
  );
}
