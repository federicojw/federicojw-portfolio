'use client';

import { useSyncExternalStore } from 'react';

export type BackgroundVariant =
  | 'silk'
  | 'mesh-halo'
  | 'topo-contours'
  | 'ripple-grid'
  | 'plasma-ribbon'
  | 'metaballs'
  | 'binary-matrix'
  | 'game-of-life'
  | 'gravity-swarm';

export interface BackgroundOption {
  id: BackgroundVariant;
  label: string;
  subtitle: string;
}

export const BACKGROUND_OPTIONS: BackgroundOption[] = [
  { id: 'silk', label: 'Silk Waves', subtitle: 'Raymarched 3D satin waves' },
  { id: 'mesh-halo', label: 'Mesh Halo', subtitle: 'Drifting orbs & glass ring' },
  { id: 'topo-contours', label: 'Topo Contours', subtitle: 'Magnetic elevation lines' },
  { id: 'ripple-grid', label: 'Ripple Grid', subtitle: 'Click water shockwave grid' },
  { id: 'plasma-ribbon', label: 'Plasma Ribbon', subtitle: 'Harmonic cursor filaments' },
  { id: 'metaballs', label: 'Liquid Orbs', subtitle: 'Cursor-merging glass blobs' },
  { id: 'binary-matrix', label: 'Binary Matrix', subtitle: '0/1 code stream & EMP glitch' },
  { id: 'game-of-life', label: 'Game of Life', subtitle: 'Paint & evolve live cells' },
  { id: 'gravity-swarm', label: 'Gravity Swarm', subtitle: 'Orbital particles & click burst' },
];

export const BACKGROUND_IDS: BackgroundVariant[] = BACKGROUND_OPTIONS.map((opt) => opt.id);
const VALID_IDS = new Set<string>(BACKGROUND_IDS);

export function isValidBackgroundId(value: string | null | undefined): value is BackgroundVariant {
  return typeof value === 'string' && VALID_IDS.has(value);
}

export function getBackgroundById(id: BackgroundVariant): BackgroundOption {
  return BACKGROUND_OPTIONS.find((opt) => opt.id === id) ?? BACKGROUND_OPTIONS[0]!;
}

export function pickRandomBackground(excludeId?: BackgroundVariant | null): BackgroundVariant {
  const pool = excludeId ? BACKGROUND_IDS.filter((id) => id !== excludeId) : BACKGROUND_IDS;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] ?? 'silk';
}

export function applyBackgroundToDom(next: BackgroundVariant): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-bg', next);
  try {
    window.sessionStorage.setItem('fjw-last-bg', next);
  } catch {
    // Storage disabled
  }
}

export function shuffleBackgroundOnDom(): BackgroundVariant {
  if (typeof document === 'undefined') return 'silk';
  const current = document.documentElement.getAttribute('data-bg');
  const next = pickRandomBackground(isValidBackgroundId(current) ? current : undefined);
  applyBackgroundToDom(next);
  return next;
}

function subscribe(onStoreChange: () => void): () => void {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-bg'],
  });
  return () => observer.disconnect();
}

function getSnapshot(): BackgroundVariant {
  const raw = document.documentElement.getAttribute('data-bg');
  return isValidBackgroundId(raw) ? raw : 'silk';
}

function getServerSnapshot(): BackgroundVariant {
  return 'silk';
}

export function useBackground(): BackgroundVariant {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
