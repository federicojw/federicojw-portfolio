'use client';

import { useEffect, useRef } from 'react';
import { usePalette } from '@/hooks/usePalette';
import { usePointerFine } from '@/hooks/usePointerFine';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/cn';
import { gsap } from '@/lib/gsap';

export type InteractiveCanvasVariant = 'game-of-life' | 'gravity-swarm';

interface InteractiveCanvasBackgroundsProps {
  variant: InteractiveCanvasVariant;
  className?: string;
}

interface PaletteColors {
  bg: string;
  accentRgb: string;
  accentBrightRgb: string;
  textRgb: string;
  isLight: boolean;
}

function readDomColors(isLight: boolean): PaletteColors {
  if (typeof window === 'undefined') {
    return {
      bg: isLight ? '#f5f2ed' : '#0b0b0b',
      accentRgb: '139, 13, 26',
      accentBrightRgb: '217, 38, 56',
      textRgb: isLight ? '11, 11, 11' : '245, 242, 237',
      isLight,
    };
  }
  const style = getComputedStyle(document.documentElement);
  const bg = style.getPropertyValue('--bg').trim() || (isLight ? '#f5f2ed' : '#0b0b0b');
  const accentRgb = style.getPropertyValue('--accent-rgb').trim() || '139, 13, 26';
  const accentBrightRgb = style.getPropertyValue('--accent-bright-rgb').trim() || '217, 38, 56';
  const textRgb = isLight ? '18, 22, 32' : '242, 240, 236';
  return { bg, accentRgb, accentBrightRgb, textRgb, isLight };
}

/**
 * Stateful 60fps 2D Canvas Interactive Backgrounds (100% synced to Dark/Light + all 9 palettes):
 * - `game-of-life`: Playable Conway's Game of Life — hover paints live cells, click bursts gliders!
 * - `gravity-swarm`: 130 orbital flow-field particles curving around cursor & bursting on click!
 */
export function InteractiveCanvasBackgrounds({
  variant,
  className,
}: InteractiveCanvasBackgroundsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const palette = usePalette();
  const colorsRef = useRef<PaletteColors>(readDomColors(theme === 'light'));
  const reducedMotion = useReducedMotion();
  const pointerFine = usePointerFine();

  useEffect(() => {
    colorsRef.current = readDomColors(theme === 'light');
  }, [theme, palette]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let hidden = document.hidden;
    let inView = true;
    let tickerActive = false;

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    // =========================================================================
    // MODE A: INTERACTIVE CONWAY'S GAME OF LIFE
    // =========================================================================
    const CELL_SIZE = 20;
    let cols = Math.ceil(width / CELL_SIZE);
    let rows = Math.ceil(height / CELL_SIZE);
    let grid = new Uint8Array(cols * rows);
    let nextGrid = new Uint8Array(cols * rows);
    let heat = new Float32Array(cols * rows);
    let lifeAccum = 0;

    const seedLife = (density = 0.14) => {
      cols = Math.max(12, Math.ceil(width / CELL_SIZE));
      rows = Math.max(8, Math.ceil(height / CELL_SIZE));
      grid = new Uint8Array(cols * rows);
      nextGrid = new Uint8Array(cols * rows);
      heat = new Float32Array(cols * rows);
      for (let i = 0; i < grid.length; i++) {
        if (Math.random() < density) {
          grid[i] = 1;
          heat[i] = 0.7;
        }
      }
    };

    const paintCellCluster = (clientX: number, clientY: number, burst: boolean) => {
      const cx = Math.floor(clientX / CELL_SIZE);
      const cy = Math.floor(clientY / CELL_SIZE);
      const pattern: Array<[number, number]> = burst
        ? [
            [0, -2],
            [1, -2],
            [-2, -1],
            [0, -1],
            [2, -1],
            [-1, 0],
            [0, 0],
            [1, 0],
            [-2, 1],
            [2, 1],
            [-1, 2],
            [1, 2],
          ]
        : [
            [0, 0],
            [1, 0],
            [0, 1],
            [-1, 0],
          ];
      for (const [ox, oy] of pattern) {
        const x = (cx + ox + cols) % cols;
        const y = (cy + oy + rows) % rows;
        const idx = y * cols + x;
        grid[idx] = 1;
        heat[idx] = 1.0;
      }
    };

    const stepLife = () => {
      let aliveCount = 0;
      for (let y = 0; y < rows; y++) {
        const yUp = ((y - 1 + rows) % rows) * cols;
        const yMid = y * cols;
        const yDn = ((y + 1) % rows) * cols;
        for (let x = 0; x < cols; x++) {
          const xL = (x - 1 + cols) % cols;
          const xR = (x + 1) % cols;
          const neighbors =
            grid[yUp + xL]! +
            grid[yUp + x]! +
            grid[yUp + xR]! +
            grid[yMid + xL]! +
            grid[yMid + xR]! +
            grid[yDn + xL]! +
            grid[yDn + x]! +
            grid[yDn + xR]!;
          const idx = yMid + x;
          const alive = grid[idx] === 1;
          const nextAlive = alive ? neighbors === 2 || neighbors === 3 : neighbors === 3;
          nextGrid[idx] = nextAlive ? 1 : 0;
          if (nextAlive) aliveCount++;
        }
      }
      const tmp = grid;
      grid = nextGrid;
      nextGrid = tmp;

      // Gently re-seed sparse colonies so the living tapestry never dies out
      if (aliveCount < cols * rows * 0.03) {
        for (let i = 0; i < 18; i++) {
          paintCellCluster(Math.random() * width, Math.random() * height, true);
        }
      }
    };

    // =========================================================================
    // MODE B: INTERACTIVE GRAVITY SWARM (ORBITAL FLOW PARTICLES)
    // =========================================================================
    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      accentBias: number;
    }

    const PARTICLE_COUNT = pointerFine ? 135 : 75;
    const particles: Particle[] = [];

    const seedParticles = () => {
      particles.length = 0;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 1.2,
          vy: (Math.random() - 0.5) * 1.2,
          size: 1.4 + Math.random() * 2.2,
          accentBias: Math.random(),
        });
      }
    };

    if (variant === 'game-of-life') seedLife(0.14);
    else seedParticles();

    let mouseX = width * 0.5;
    let mouseY = height * 0.5;
    let mouseActive = false;
    let lastTs = performance.now();
    let simTime = 0;

    const onResize = () => {
      resizeCanvas();
      if (variant === 'game-of-life') seedLife(0.14);
      else seedParticles();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerFine || reducedMotion) return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      mouseActive = true;
      if (variant === 'game-of-life') {
        paintCellCluster(e.clientX, e.clientY, false);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      mouseActive = true;
      if (variant === 'game-of-life') {
        paintCellCluster(e.clientX, e.clientY, true);
      } else {
        // Supernova radial impulse on click
        for (const pt of particles) {
          const dx = pt.x - e.clientX;
          const dy = pt.y - e.clientY;
          const d = Math.hypot(dx, dy) + 12;
          if (d < 360) {
            const force = (1 - d / 360) * 11;
            pt.vx += (dx / d) * force;
            pt.vy += (dy / d) * force;
          }
        }
      }
    };

    const drawGameOfLife = (dt: number) => {
      const c = colorsRef.current;
      if (!reducedMotion) {
        lifeAccum += dt;
        if (lifeAccum >= 0.125) {
          lifeAccum = 0;
          stepLife();
        }
      }

      ctx.fillStyle = c.bg;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural cell grid
      ctx.strokeStyle = c.isLight
        ? `rgba(${c.textRgb}, 0.045)`
        : `rgba(${c.textRgb}, 0.04)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += CELL_SIZE) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += CELL_SIZE) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      const pad = 3;
      const box = CELL_SIZE - pad * 2;
      const decay = dt * 2.1;

      for (let y = 0; y < rows; y++) {
        const rowOff = y * cols;
        const py = y * CELL_SIZE + pad;
        for (let x = 0; x < cols; x++) {
          const idx = rowOff + x;
          if (grid[idx] === 1) {
            heat[idx] = Math.min(1, heat[idx]! + dt * 6.0);
          } else if (heat[idx]! > 0.01) {
            heat[idx] = Math.max(0, heat[idx]! - decay);
          }

          const h = heat[idx]!;
          if (h < 0.02) continue;

          const px = x * CELL_SIZE + pad;
          const alive = grid[idx] === 1;

          if (c.isLight) {
            ctx.fillStyle = alive
              ? `rgba(${c.accentRgb}, ${(0.24 + h * 0.34).toFixed(3)})`
              : `rgba(${c.accentBrightRgb}, ${(h * 0.16).toFixed(3)})`;
          } else {
            ctx.fillStyle = alive
              ? `rgba(${c.accentBrightRgb}, ${(0.28 + h * 0.48).toFixed(3)})`
              : `rgba(${c.accentRgb}, ${(h * 0.24).toFixed(3)})`;
          }

          ctx.beginPath();
          ctx.roundRect(px, py, box, box, 4);
          ctx.fill();
        }
      }
    };

    const drawGravitySwarm = (dt: number) => {
      const c = colorsRef.current;
      simTime += dt;

      // Soft translucent veil for silky motion trails
      ctx.fillStyle = c.bg;
      ctx.globalAlpha = reducedMotion ? 1 : 0.22;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;

      const step = dt * 60;

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i]!;
        if (!reducedMotion) {
          // Gentle curl-like flow field
          const angle =
            Math.sin(pt.x * 0.0042 + simTime * 0.45) * Math.PI +
            Math.cos(pt.y * 0.0042 - simTime * 0.38) * Math.PI;
          pt.vx += Math.cos(angle) * 0.055 * step;
          pt.vy += Math.sin(angle) * 0.055 * step;

          // Cursor orbital attraction + tangential swirl
          if (mouseActive) {
            const dx = mouseX - pt.x;
            const dy = mouseY - pt.y;
            const dist = Math.hypot(dx, dy) + 18;
            if (dist < 320) {
              const pull = (1 - dist / 320) * 0.22 * step;
              pt.vx += (dx / dist) * pull - (dy / dist) * pull * 0.85;
              pt.vy += (dy / dist) * pull + (dx / dist) * pull * 0.85;
            }
          }

          pt.vx *= Math.pow(0.96, step);
          pt.vy *= Math.pow(0.96, step);

          const prevX = pt.x;
          const prevY = pt.y;
          pt.x += pt.vx * step;
          pt.y += pt.vy * step;

          // Wrap edges cleanly without long streak jumps
          let wrapped = false;
          if (pt.x < -10) {
            pt.x = width + 10;
            wrapped = true;
          } else if (pt.x > width + 10) {
            pt.x = -10;
            wrapped = true;
          }
          if (pt.y < -10) {
            pt.y = height + 10;
            wrapped = true;
          } else if (pt.y > height + 10) {
            pt.y = -10;
            wrapped = true;
          }

          const useAccent = pt.accentBias > 0.35;
          const rgb = useAccent
            ? c.isLight
              ? c.accentRgb
              : c.accentBrightRgb
            : c.textRgb;
          const alpha = c.isLight ? (useAccent ? 0.48 : 0.22) : useAccent ? 0.72 : 0.42;

          if (!wrapped) {
            ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
            ctx.lineWidth = pt.size;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(pt.x, pt.y);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = `rgba(${c.isLight ? c.accentRgb : c.accentBrightRgb}, 0.45)`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      if (variant === 'game-of-life') drawGameOfLife(dt);
      else drawGravitySwarm(dt);
    };

    const onTick = () => {
      if (hidden || !inView || reducedMotion) return;
      drawFrame(performance.now());
    };

    const startLoop = () => {
      if (!tickerActive && !hidden && inView && !reducedMotion) {
        lastTs = performance.now();
        tickerActive = true;
        gsap.ticker.add(onTick);
      }
    };

    const stopLoop = () => {
      if (tickerActive) {
        tickerActive = false;
        gsap.ticker.remove(onTick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) startLoop();
      else stopLoop();
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    // Paint clean initial frame
    ctx.fillStyle = colorsRef.current.bg;
    ctx.fillRect(0, 0, width, height);
    drawFrame(performance.now());
    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [variant, pointerFine, reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none fixed inset-0 z-0 overflow-hidden bg-bg', className)}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 95% 88% at 50% 45%, transparent 38%, var(--bg) 100%)',
          opacity: 0.48,
        }}
      />
    </div>
  );
}
