'use client';

import { useEffect, useRef } from 'react';
import { usePointerFine } from '@/hooks/usePointerFine';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/cn';
import { gsap } from '@/lib/gsap';

type RGB = [number, number, number];

interface SwellPoint {
  x: number;
  y: number;
  at: number;
}

const MAX_SWELLS = 4;
const SWELL_SECONDS = 3.2;
const SWELL_GAIN = 2.9;
const SWELL_WIDTH = 8.0;
const CAMERA_HEIGHT = 30.0;

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform float uClock;
uniform float uAmplitude;
uniform float uWaveScale;
uniform float uWaveRatio;
uniform float uSwell;
uniform float uTurbulence;
uniform float uHeight;
uniform float uTilt;
uniform float uZoom;
uniform vec2 uLook;
uniform float uFogDepth;
uniform float uBrightness;
uniform float uOpacity;
uniform float uGrain;
uniform vec3 uHorizon;
uniform vec3 uWave;
uniform vec3 uCrest;
uniform vec3 uBackground;
uniform float uLight;
uniform vec3 uSun;
uniform float uRelief;
uniform float uSheen;
uniform float uSteps;
uniform float uStride;
uniform vec3 uSwells[${MAX_SWELLS}];
uniform float uSwellWidth;

out vec4 outColor;

const float FAR = 4000.0;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 surface(vec2 xy) {
  vec2 freq = vec2(uWaveScale / 7.0, (uWaveScale * uWaveRatio) / 3.0);
  vec4 tc = vec4(uTime / 0.130, uTime / 0.810, uTime / 0.200, uTime / 0.710);
  float a = xy.x + tc.x;
  float swellPhase = (xy.y + a) / 20.0 + tc.y;
  float bend = uSwell * cos(swellPhase) / 20.0;
  float mx = a + uSwell * sin(swellPhase);
  float crossPhase = xy.x / 23.0 + tc.w;
  float my = xy.y - tc.z + uTurbulence * cos(crossPhase);
  float twist = -uTurbulence * sin(crossPhase) / 23.0;
  float cx = cos(mx * freq.x);
  float cy = cos(my * freq.y);

  float amp = uAmplitude;
  float h = (sin(mx * freq.x) + sin(my * freq.y)) * amp + uHeight;
  float dx = amp * (freq.x * cx * (1.0 + bend) + freq.y * cy * twist);
  float dy = amp * (freq.x * cx * bend + freq.y * cy);

  for (int k = 0; k < ${MAX_SWELLS}; k++) {
    vec3 sw = uSwells[k];
    if (sw.z <= 0.0) continue;
    float u = (xy.x - sw.x) / uSwellWidth;
    float v = (xy.y - sw.y) / (uSwellWidth * 3.5);
    float bump = sw.z * exp(-u * u - v * v);
    h += bump;
    dx += bump * (-2.0 * u / uSwellWidth);
    dy += bump * (-2.0 * v / (uSwellWidth * 3.5));
  }
  return vec3(h, dx, dy);
}

float march(vec3 origin, vec3 dir) {
  float dist = 0.0;
  for (int i = 0; i < 96; i++) {
    if (float(i) >= uSteps) break;
    float gap = origin.z + dist * dir.z - surface(origin.xy + dist * dir.xy).x;
    if (abs(gap) < 0.0025 * dist + 0.012) break;
    dist += uStride * gap;
    if (!(abs(dist) < FAR)) return FAR;
  }
  return dist;
}

void main() {
  float c;
  float s;
  float vfov = (3.14159265 / 2.3) / max(uZoom, 0.05);
  vec3 cam = vec3(0.0, 0.0, ${CAMERA_HEIGHT.toFixed(1)});
  vec2 uv = gl_FragCoord.xy / uResolution - 0.5;
  uv.x *= uResolution.x / uResolution.y;
  uv.y *= -1.0;

  vec3 dir = vec3(0.0, 0.0, -1.0);
  float ulen = length(uv);
  float xrot = vfov * ulen;
  c = cos(xrot);
  s = sin(xrot);
  dir = mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c) * dir;
  vec2 nuv = ulen > 1e-5 ? uv / ulen : vec2(1.0, 0.0);
  dir = mat3(nuv.x, -nuv.y, 0.0, nuv.y, nuv.x, 0.0, 0.0, 0.0, 1.0) * dir;
  c = cos(uTilt + uLook.y);
  s = sin(uTilt + uLook.y);
  dir = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c) * dir;
  c = cos(uLook.x);
  s = sin(uLook.x);
  dir = mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0) * dir;

  float dist = march(cam, dir);
  vec3 pos = cam + dist * dir;
  vec3 field = surface(pos.xy);
  vec3 view = -dir;

  float crest = clamp((field.x - uHeight) / max(2.0 * uAmplitude, 0.001) * 0.5 + 0.5, 0.0, 1.0);
  vec3 body = mix(uWave, uCrest, smoothstep(0.45, 1.0, crest) * 0.55);
  vec3 normal = normalize(vec3(-field.yz * (1.0 + 1.5 * uRelief), 1.0));
  float diffuse = clamp(dot(normal, uSun) * 0.5 + 0.5, 0.0, 1.0);
  float lightness = mix(1.0, diffuse * diffuse * (3.0 - 2.0 * diffuse), uRelief);
  float sheen = pow(clamp(dot(normal, normalize(uSun + view)), 0.0, 1.0), 12.0) * uSheen * (0.4 + 0.6 * uRelief);
  float rim = pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 3.0);

  vec3 col;
  float alpha;
  float haze = 1.0 - exp(-dist / (uFogDepth * 5.0));
  float fade = 1.0 - smoothstep(0.35, 1.0, haze);

  if (uLight < 0.5) {
    vec3 lit = mix(uHorizon * 0.22, body, lightness) + uCrest * sheen;
    lit = mix(lit, uHorizon, rim * 0.15 * uRelief);
    col = mix(lit, uHorizon, smoothstep(0.0, 1.0, haze)) * 0.92 * uBrightness;
    alpha = fade;
  } else {
    vec3 hue = mix(uHorizon, body, 0.35 + 0.65 * lightness);
    float density = mix(0.18, 0.78, 1.0 - lightness);
    density *= 1.0 - clamp(sheen, 0.0, 1.0) * 0.85;
    density *= 1.0 - 0.5 * smoothstep(0.0, 1.0, haze);
    col = hue;
    alpha = fade * clamp(density * uBrightness, 0.0, 1.0);
  }

  col = clamp(col, 0.0, 1.0);
  float grain = (hash(gl_FragCoord.xy + fract(uClock) * 64.0) - 0.5) * uGrain;
  alpha = clamp(alpha * (1.0 + grain), 0.0, 1.0) * uOpacity;
  outColor = vec4(mix(uBackground, col, alpha), 1.0);
}`;

const PALETTE: Record<'dark' | 'light', { bg: RGB; horizon: RGB; wave: RGB; crest: RGB }> = {
  dark: {
    bg: [0.043, 0.043, 0.043], // Exact #0B0B0B obsidian canvas
    horizon: [0.16, 0.16, 0.175],
    wave: [0.64, 0.635, 0.67],
    crest: [0.96, 0.95, 0.93],
  },
  light: {
    bg: [0.961, 0.949, 0.929], // Exact #F5F2ED off-white canvas
    horizon: [0.14, 0.145, 0.165], // Deep charcoal-ink silk horizon
    wave: [0.045, 0.048, 0.06], // Rich dark charcoal silk waves in light mode
    crest: [0.27, 0.28, 0.31], // Graphite sheen crest
  },
};

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function projectGround(
  px: number,
  py: number,
  aspect: number,
  tilt: number,
  zoom: number,
  height: number,
  lookX: number,
  lookY: number,
): [number, number] | null {
  const uvx = (px - 0.5) * aspect;
  const uvy = py - 0.5;
  const vfov = Math.PI / 2.3 / Math.max(zoom, 0.05);
  const len = Math.hypot(uvx, uvy);
  const turn = vfov * len;
  let dx = 0;
  let dy = -Math.sin(turn);
  let dz = -Math.cos(turn);

  const nx = len > 1e-5 ? uvx / len : 1;
  const ny = len > 1e-5 ? uvy / len : 0;
  const rx = nx * dx + ny * dy;
  const ry = -ny * dx + nx * dy;
  dx = rx;
  dy = ry;

  const pitch = tilt + lookY;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const px1 = cp * dx - sp * dz;
  const pz1 = sp * dx + cp * dz;
  dx = px1;
  dz = pz1;

  const cy = Math.cos(lookX);
  const sy = Math.sin(lookX);
  const rx2 = cy * dx - sy * dy;
  const ry2 = sy * dx + cy * dy;
  dx = rx2;
  dy = ry2;

  if (dz > -0.02) return null;
  const travel = (CAMERA_HEIGHT - height) / -dz;
  return [dx * travel, dy * travel];
}

interface SilkBackgroundProps {
  className?: string;
}

/**
 * Luminous Global WebGL2 Silk Waves (ReactBits GradientWaves — Silk preset + next-inc POV):
 * - Clearly visible flowing silver-zinc silk sheen in dark mode & pearl-silver in light mode
 * - Responds to mouse POV movement, click ripples, and scroll depth
 * - Subtle architectural hairline grid for editorial spatial framing
 */
export function SilkBackground({ className }: SilkBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const themeRef = useRef(theme);
  const reducedMotion = useReducedMotion();
  const pointerFine = usePointerFine();

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      canvas.style.display = 'none';
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      canvas.style.display = 'none';
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      canvas.style.display = 'none';
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      canvas.style.display = 'none';
      return;
    }

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const posLoc = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const loc = {
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uClock: gl.getUniformLocation(program, 'uClock'),
      uAmplitude: gl.getUniformLocation(program, 'uAmplitude'),
      uWaveScale: gl.getUniformLocation(program, 'uWaveScale'),
      uWaveRatio: gl.getUniformLocation(program, 'uWaveRatio'),
      uSwell: gl.getUniformLocation(program, 'uSwell'),
      uTurbulence: gl.getUniformLocation(program, 'uTurbulence'),
      uHeight: gl.getUniformLocation(program, 'uHeight'),
      uTilt: gl.getUniformLocation(program, 'uTilt'),
      uZoom: gl.getUniformLocation(program, 'uZoom'),
      uLook: gl.getUniformLocation(program, 'uLook'),
      uFogDepth: gl.getUniformLocation(program, 'uFogDepth'),
      uBrightness: gl.getUniformLocation(program, 'uBrightness'),
      uOpacity: gl.getUniformLocation(program, 'uOpacity'),
      uGrain: gl.getUniformLocation(program, 'uGrain'),
      uHorizon: gl.getUniformLocation(program, 'uHorizon'),
      uWave: gl.getUniformLocation(program, 'uWave'),
      uCrest: gl.getUniformLocation(program, 'uCrest'),
      uBackground: gl.getUniformLocation(program, 'uBackground'),
      uLight: gl.getUniformLocation(program, 'uLight'),
      uSun: gl.getUniformLocation(program, 'uSun'),
      uRelief: gl.getUniformLocation(program, 'uRelief'),
      uSheen: gl.getUniformLocation(program, 'uSheen'),
      uSteps: gl.getUniformLocation(program, 'uSteps'),
      uStride: gl.getUniformLocation(program, 'uStride'),
      uSwells: gl.getUniformLocation(program, 'uSwells'),
      uSwellWidth: gl.getUniformLocation(program, 'uSwellWidth'),
    };

    const amplitude = 2.2;
    const swell = 30.0;
    const turbulence = 18.0;
    const waveScale = 0.6;
    const waveRatio = 0.9;
    const tiltRad = (64 * Math.PI) / 180;
    const zoom = 1.0;
    const height = 5.5;
    const speed = 0.28;
    const lightRad = (130 * Math.PI) / 180;
    const sun: RGB = [Math.cos(lightRad) * 0.72, Math.sin(lightRad) * 0.72, 0.68];
    const steps = pointerFine ? 34 : 26;
    const resolutionScale = 0.72; // Upscaled bilinearly by GPU — identical soft silk waves, ~48% less shader work!

    let width = 1;
    let heightPx = 1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.0) * resolutionScale;
      width = Math.max(1, Math.floor(window.innerWidth * dpr));
      heightPx = Math.max(1, Math.floor(window.innerHeight * dpr));
      canvas.width = width;
      canvas.height = heightPx;
      gl.viewport(0, 0, width, heightPx);
    };
    resize();

    let targetMouseX = 0;
    let targetMouseY = 0;
    let lookX = 0;
    let lookY = 0;
    let simTime = 1.8;
    let clockTime = 0;
    let lastTs = performance.now();
    let hidden = document.hidden;
    let inView = true;
    let tickerActive = false;
    const swells: SwellPoint[] = [];
    const swellBuffer = new Float32Array(MAX_SWELLS * 3);

    // Smoothly interpolated color state so Dark <-> Light morphs like liquid silk
    const initPal = PALETTE[themeRef.current];
    const curBg: RGB = [...initPal.bg];
    const curHorizon: RGB = [...initPal.horizon];
    const curWave: RGB = [...initPal.wave];
    const curCrest: RGB = [...initPal.crest];
    let curLight = themeRef.current === 'light' ? 1.0 : 0.0;
    let curBrightness = themeRef.current === 'light' ? 1.15 : 0.88;
    let curOpacity = themeRef.current === 'light' ? 0.74 : 0.82;

    const lerpRgb = (cur: RGB, target: RGB, factor: number) => {
      cur[0] += (target[0] - cur[0]) * factor;
      cur[1] += (target[1] - cur[1]) * factor;
      cur[2] += (target[2] - cur[2]) * factor;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerFine || reducedMotion) return;
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 0.34;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 0.22;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      const aspect = width / Math.max(1, heightPx);
      const hit = projectGround(
        e.clientX / window.innerWidth,
        1 - e.clientY / window.innerHeight,
        aspect,
        tiltRad,
        zoom,
        height,
        lookX,
        lookY,
      );
      if (!hit) return;
      swells.push({ x: hit[0], y: hit[1], at: clockTime });
      if (swells.length > MAX_SWELLS) swells.shift();
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const scrollShift = window.scrollY * 0.00028;

      if (!reducedMotion) {
        simTime += dt * speed * 0.52;
        clockTime += dt;
        const alpha = 1 - Math.pow(1 - 0.06, dt * 60);
        lookX += (targetMouseX - lookX) * alpha;
        lookY += (targetMouseY - lookY) * alpha;
      }

      swellBuffer.fill(0);
      for (let i = 0; i < swells.length && i < MAX_SWELLS; i++) {
        const sw = swells[i]!;
        const age = clockTime - sw.at;
        if (age < SWELL_SECONDS) {
          const env = Math.sin((age / SWELL_SECONDS) * Math.PI);
          swellBuffer[i * 3] = sw.x;
          swellBuffer[i * 3 + 1] = sw.y;
          swellBuffer[i * 3 + 2] = env * env * SWELL_GAIN;
        }
      }

      const currentTheme = themeRef.current;
      const pal = PALETTE[currentTheme];
      const isLight = currentTheme === 'light';
      const themeLerp = reducedMotion ? 1 : 1 - Math.pow(1 - 0.1, dt * 60);

      lerpRgb(curBg, pal.bg, themeLerp);
      lerpRgb(curHorizon, pal.horizon, themeLerp);
      lerpRgb(curWave, pal.wave, themeLerp);
      lerpRgb(curCrest, pal.crest, themeLerp);
      curLight += ((isLight ? 1.0 : 0.0) - curLight) * themeLerp;
      curBrightness += ((isLight ? 1.15 : 0.88) - curBrightness) * themeLerp;
      curOpacity += ((isLight ? 0.74 : 0.82) - curOpacity) * themeLerp;

      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(loc.uResolution, width, heightPx);
      gl.uniform1f(loc.uTime, simTime + scrollShift);
      gl.uniform1f(loc.uClock, clockTime);
      gl.uniform1f(loc.uAmplitude, amplitude);
      gl.uniform1f(loc.uWaveScale, waveScale);
      gl.uniform1f(loc.uWaveRatio, waveRatio);
      gl.uniform1f(loc.uSwell, swell);
      gl.uniform1f(loc.uTurbulence, turbulence);
      gl.uniform1f(loc.uHeight, height);
      gl.uniform1f(loc.uTilt, tiltRad);
      gl.uniform1f(loc.uZoom, zoom);
      gl.uniform2f(loc.uLook, lookX, lookY);
      gl.uniform1f(loc.uFogDepth, 16.0);
      gl.uniform1f(loc.uBrightness, curBrightness);
      gl.uniform1f(loc.uOpacity, curOpacity);
      gl.uniform1f(loc.uGrain, 0.14);
      gl.uniform3fv(loc.uHorizon, curHorizon);
      gl.uniform3fv(loc.uWave, curWave);
      gl.uniform3fv(loc.uCrest, curCrest);
      gl.uniform3fv(loc.uBackground, curBg);
      gl.uniform1f(loc.uLight, curLight);
      gl.uniform3fv(loc.uSun, sun);
      gl.uniform1f(loc.uRelief, 0.96);
      gl.uniform1f(loc.uSheen, 0.62);
      gl.uniform1f(loc.uSteps, steps);
      gl.uniform1f(loc.uStride, 0.68);
      gl.uniform3fv(loc.uSwells, swellBuffer);
      gl.uniform1f(loc.uSwellWidth, SWELL_WIDTH);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    // Lockstep with gsap.ticker so Silk, Lenis, and ScrollTrigger share ONE unified 60fps frame!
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

    // Pause Silk WebGL2 automatically when <main> is scrolled offscreen (e.g. viewing Contact)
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

    const onContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
      canvas.style.display = 'none';
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    canvas.addEventListener('webglcontextlost', onContextLost);

    drawFrame(performance.now());
    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [pointerFine, reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none fixed inset-0 z-0 overflow-hidden', className)}
      style={{
        background:
          'radial-gradient(ellipse 80% 60% at 50% 25%, var(--silk-horizon) 0%, var(--bg) 75%)',
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Subtle architectural grid lines for spatial depth */}
      <div
        className="absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--text) 1px, transparent 1px), linear-gradient(to bottom, var(--text) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
        }}
      />

      {/* Restrained vignette so Silk sheen remains lush while text stays ultra-legible */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 95% 88% at 50% 45%, transparent 35%, var(--bg) 100%)',
          opacity: 0.42,
        }}
      />
    </div>
  );
}
