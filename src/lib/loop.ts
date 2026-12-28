export function wrapIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

export interface NeighborIndices {
  prev: number | null;
  active: number;
  next: number | null;
  canLoop: boolean;
}

/**
 * Computes carousel neighbor slots cleanly for all counts:
 * - total <= 0: empty
 * - total === 1: center only (no arrows/loop)
 * - total === 2: center + 1 next neighbor (avoids showing the same card on both left & right)
 * - total >= 3: prev (left), active (center), next (right) with full wrap-around
 */
export function getNeighborIndices(activeIndex: number, total: number): NeighborIndices {
  if (total <= 0) {
    return { prev: null, active: 0, next: null, canLoop: false };
  }

  const active = wrapIndex(activeIndex, total);

  if (total === 1) {
    return { prev: null, active: 0, next: null, canLoop: false };
  }

  if (total === 2) {
    return {
      prev: null,
      active,
      next: wrapIndex(active + 1, total),
      canLoop: true,
    };
  }

  return {
    prev: wrapIndex(active - 1, total),
    active,
    next: wrapIndex(active + 1, total),
    canLoop: true,
  };
}
