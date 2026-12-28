'use client';

import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

let registered = false;

export function ensureGsapPlugins(): typeof gsap {
  if (typeof window !== 'undefined' && !registered) {
    gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
    registered = true;
  }
  return gsap;
}

export const MOTION = {
  easeOut: 'expo.out',
  easeInOut: 'power3.inOut',
  easeIos: 'cubic-bezier(0.32, 0.72, 0, 1)',
  durFast: 0.25,
  durBase: 0.6,
  durSlow: 0.9,
  durXSlow: 1.4,
  staggerChar: 0.03,
  staggerWord: 0.05,
  staggerLine: 0.08,
  slashAngleDeg: 12,
} as const;

export { gsap, ScrollTrigger, SplitText, CustomEase };
