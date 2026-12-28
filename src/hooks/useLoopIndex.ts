'use client';

import { useCallback, useState } from 'react';
import { getNeighborIndices, wrapIndex, type NeighborIndices } from '@/lib/loop';

export { getNeighborIndices, wrapIndex, type NeighborIndices };

export function useLoopIndex(total: number, initial = 0) {
  const [index, setIndex] = useState(() => wrapIndex(initial, total));
  const [direction, setDirection] = useState<1 | -1>(1);

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setDirection(1);
    setIndex((curr) => wrapIndex(curr + 1, total));
  }, [total]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setDirection(-1);
    setIndex((curr) => wrapIndex(curr - 1, total));
  }, [total]);

  const goTo = useCallback(
    (target: number) => {
      if (total <= 1) return;
      const wrapped = wrapIndex(target, total);
      setIndex((curr) => {
        if (wrapped === curr) return curr;
        const forwardDist = wrapIndex(wrapped - curr, total);
        const backwardDist = wrapIndex(curr - wrapped, total);
        setDirection(forwardDist <= backwardDist ? 1 : -1);
        return wrapped;
      });
    },
    [total],
  );

  const neighbors = getNeighborIndices(index, total);

  return {
    ...neighbors,
    direction,
    goNext,
    goPrev,
    goTo,
  };
}
