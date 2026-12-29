'use client';

import { useBackground } from '@/hooks/useBackground';
import { InteractiveCanvasBackgrounds } from './InteractiveCanvasBackgrounds';
import { ShaderBackgrounds } from './ShaderBackgrounds';
import { SilkBackground } from './SilkBackground';

interface BackgroundCanvasProps {
  className?: string;
}

/**
 * Unified Dynamic Background Engine (11 Dark & Light synced interactive backgrounds):
 * - `silk`: Default raymarched 3D WebGL2 SilkWaves
 * - `game-of-life` & `gravity-swarm`: Stateful 60fps 2D Canvas simulations
 * - All other 8 variants: Raw WebGL2 GLSL shaders with cursor + click interaction
 */
export function BackgroundCanvas({ className }: BackgroundCanvasProps) {
  const variant = useBackground();

  if (variant === 'silk') {
    return <SilkBackground className={className} />;
  }

  if (variant === 'game-of-life' || variant === 'gravity-swarm') {
    return <InteractiveCanvasBackgrounds variant={variant} className={className} />;
  }

  return <ShaderBackgrounds variant={variant} className={className} />;
}
