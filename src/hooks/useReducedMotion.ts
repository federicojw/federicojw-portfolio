'use client';

import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'fjw-motion';

function subscribe(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-motion'],
  });
  return () => observer.disconnect();
}

function getSnapshot(): boolean {
  return document.documentElement.getAttribute('data-motion') === 'reduced';
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Controlled motion preference:
 * - Defaults to full motion so Windows "MinAnimate: 0" performance settings don't silently
 *   disable the portfolio's core animations, Lenis smooth scroll, and katana loader.
 * - Visitors can toggle Reduced Motion anytime via the accessible control in the footer
 *   (sets data-motion="reduced" on <html> and persists in localStorage).
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function setReducedMotionPreference(reduced: boolean): void {
  const next = reduced ? 'reduced' : 'full';
  document.documentElement.setAttribute('data-motion', next);
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage disabled
  }
}
