import { describe, expect, it } from 'vitest';
import { getNeighborIndices, wrapIndex } from '@/hooks/useLoopIndex';

describe('useLoopIndex math helpers', () => {
  it('wraps positive, negative, and zero indices safely', () => {
    expect(wrapIndex(0, 5)).toBe(0);
    expect(wrapIndex(5, 5)).toBe(0);
    expect(wrapIndex(6, 5)).toBe(1);
    expect(wrapIndex(-1, 5)).toBe(4);
    expect(wrapIndex(-6, 5)).toBe(4);
    expect(wrapIndex(3, 0)).toBe(0);
  });

  it('handles n=0 and n=1 without loop', () => {
    expect(getNeighborIndices(0, 0)).toEqual({
      prev: null,
      active: 0,
      next: null,
      canLoop: false,
    });
    expect(getNeighborIndices(0, 1)).toEqual({
      prev: null,
      active: 0,
      next: null,
      canLoop: false,
    });
  });

  it('handles n=2 without duplicating the same card on both sides', () => {
    expect(getNeighborIndices(0, 2)).toEqual({
      prev: null,
      active: 0,
      next: 1,
      canLoop: true,
    });
    expect(getNeighborIndices(1, 2)).toEqual({
      prev: null,
      active: 1,
      next: 0,
      canLoop: true,
    });
  });

  it('loops seamlessly for n=3 and n=5 (n->1 and 1->n)', () => {
    expect(getNeighborIndices(0, 3)).toEqual({
      prev: 2,
      active: 0,
      next: 1,
      canLoop: true,
    });
    expect(getNeighborIndices(2, 3)).toEqual({
      prev: 1,
      active: 2,
      next: 0,
      canLoop: true,
    });
    expect(getNeighborIndices(4, 5)).toEqual({
      prev: 3,
      active: 4,
      next: 0,
      canLoop: true,
    });
    expect(getNeighborIndices(0, 5)).toEqual({
      prev: 4,
      active: 0,
      next: 1,
      canLoop: true,
    });
  });
});
