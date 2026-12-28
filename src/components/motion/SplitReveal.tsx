'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { ensureGsapPlugins, gsap, MOTION, SplitText } from '@/lib/gsap';

type HeadingTag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';

interface SplitRevealProps {
  text: string;
  as?: HeadingTag;
  mode?: 'lines' | 'words';
  reversible?: boolean;
  immediate?: boolean;
  delay?: number;
  className?: string;
}

/**
 * Masked SplitText reveal inspired by elsalaz.xyz & lenis.dev.
 * Automatically reverts SplitText DOM nodes on cleanup.
 */
export function SplitReveal({
  text,
  as: Tag = 'h2',
  mode = 'words',
  reversible = true,
  immediate = false,
  delay = 0,
  className,
}: SplitRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !containerRef.current) return;
      ensureGsapPlugins();

      const target = containerRef.current.firstElementChild;
      if (!target) return;

      const split = SplitText.create(target, {
        type: mode === 'lines' ? 'lines' : 'lines,words',
        mask: 'lines',
      });

      const items = mode === 'lines' ? split.lines : split.words;

      gsap.fromTo(
        items,
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: MOTION.durSlow,
          delay,
          stagger: mode === 'lines' ? MOTION.staggerLine : MOTION.staggerWord,
          ease: MOTION.easeOut,
          ...(immediate
            ? {}
            : {
                scrollTrigger: {
                  trigger: containerRef.current,
                  start: 'top 88%',
                  end: 'bottom 10%',
                  toggleActions: reversible
                    ? 'play reverse play reverse'
                    : 'play none none none',
                },
              }),
        },
      );

      return () => {
        split.revert();
      };
    },
    { scope: containerRef, dependencies: [text, mode, reversible, immediate, delay, reducedMotion] },
  );

  return (
    <div ref={containerRef}>
      <Tag className={cn(className)}>{text}</Tag>
    </div>
  );
}
