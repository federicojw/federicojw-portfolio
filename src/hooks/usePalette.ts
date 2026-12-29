'use client';

import { useSyncExternalStore } from 'react';
import { isValidPaletteId, type PaletteId } from '@/lib/palettes';

function subscribe(onStoreChange: () => void): () => void {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-palette'],
  });
  return () => observer.disconnect();
}

function getSnapshot(): PaletteId {
  const raw = document.documentElement.getAttribute('data-palette');
  return isValidPaletteId(raw) ? raw : 'default';
}

function getServerSnapshot(): PaletteId {
  return 'default';
}

export function usePalette(): PaletteId {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
