'use client';

import { useEffect, useRef } from 'react';
import { usePalette } from '@/hooks/usePalette';
import { usePointerFine } from '@/hooks/usePointerFine';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/cn';
import { getPaletteById } from '@/lib/palettes';

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

/**
 * Reconstructed WebGL2 Constellation Background (based on shadcn.io/background/constellation):
 * - Hexagonal/triangular lattice with organic wandering nodes
 * - Two depth layers (foreground sharp + background softened)
 * - Triangular facet fill (uFill = 0.25), monochrome foreground accent, uSignals = 0.0
 * - Interactive pointer web-grasp lines + click pulse rings
 */
const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform float uPixelRatio;
uniform float uDark;
uniform float uIntro;
uniform vec3 uPointer;
uniform vec4 uPulses[4];
uniform vec3 uColor;
uniform vec3 uAccentColor;
uniform float uCount;
uniform float uDepth;
uniform float uDirection;
uniform float uDistance;
uniform float uDrift;
uniform float uFill;
uniform float uIntensity;
uniform float uLineWidth;
uniform float uSignals;
uniform float uSize;

out vec4 outColor;

const float PI = 3.14159265359;

vec3 hash32(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yzz) * p3.zyx);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

mat2 rotate(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

vec2 toLattice(vec2 p) {
  return vec2(p.x - p.y * 0.5773503, p.y * 1.1547005);
}

vec2 toPlace(vec2 id) {
  return vec2(id.x + 0.5 * id.y, 0.8660254 * id.y);
}

vec2 homeOf(vec2 p) {
  vec2 c = toLattice(p);
  vec3 cube = vec3(c, -c.x - c.y);
  vec3 r = floor(cube + 0.5);
  vec3 off = abs(r - cube);
  if (off.x > off.y && off.x > off.z) r.x = -r.y - r.z;
  else if (off.y > off.z) r.y = -r.x - r.z;
  return r.xy;
}

const vec2 RING[6] = vec2[6](
  vec2(1.0, 0.0),
  vec2(0.0, 1.0),
  vec2(-1.0, 1.0),
  vec2(-1.0, 0.0),
  vec2(0.0, -1.0),
  vec2(1.0, -1.0)
);

vec3 pointOf(vec2 id, float seed) {
  vec3 h = hash32(id + seed);
  vec2 w = fract(uTime * (0.019 + 0.025 * h.z) * vec2(1.0, 0.87) + h.xy);
  vec2 path = w * (1.0 - w) * (0.5 - w) * 20.78;
  float kept = step(fract(h.z * 17.3 + h.y * 5.1), 0.84);
  return vec3(toPlace(id) + 0.17 * path, kept * (0.65 + 0.7 * fract(h.z * 41.7 + h.x * 3.3)));
}

float tie(float span, float reach) {
  return 1.0 - smoothstep(reach * reach * 0.7, reach * reach, span);
}

vec4 over(vec4 top, vec4 bottom) {
  return top + bottom * (1.0 - top.a);
}

vec4 web(vec2 p, vec3 pointer, float px, float seed, float far) {
  float reach = clamp(uDistance, 0.0, 1.0) * 1.233 * mix(0.6, 1.0, uIntro);
  float thin = 1.0 - 0.6 * far;
  float hw = 0.5 * uLineWidth * uPixelRatio * thin;
  float soft = 0.75 + 2.5 * far * uPixelRatio;

  vec2 home = homeOf(p);
  vec3 own = pointOf(home, seed);
  vec3 ring[6];
  float ties[6];
  for (int k = 0; k < 6; k++) {
    ring[k] = pointOf(home + RING[k], seed);
    vec2 ba = ring[k].xy - own.xy;
    ties[k] = tie(dot(ba, ba), reach) * step(0.001, own.z * ring[k].z);
  }

  vec2 pa = p - own.xy;
  vec3 spot = vec3(dot(pa, pa), own.z, 0.0);
  vec4 best = vec4(1e6, 0.0, 0.0, 0.0);
  float lines = 0.0;
  float tint = 0.0;

  for (int k = 0; k < 6; k++) {
    vec3 b = ring[k];
    vec3 c = ring[(k + 1) % 6];
    vec2 ba = b.xy - own.xy;
    vec2 pb = p - b.xy;
    float t = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    float d = length(pa - ba * t) * px;
    lines += smoothstep(hw + soft, hw - soft, d) * ties[k];
    if (d < best.x && ties[k] > 0.0) best = vec4(d, t, float(k), ties[k]);
    float away = dot(pb, pb);
    if (away < spot.x && b.z > 0.0) spot = vec3(away, b.z, 0.0);

    if (far == 0.0 && uFill > 0.0) {
      vec2 ca = c.xy - own.xy;
      vec2 cb = c.xy - b.xy;
      float turn = ba.x * ca.y - ba.y * ca.x < 0.0 ? -1.0 : 1.0;
      vec3 e = turn * vec3(
        ba.x * pa.y - ba.y * pa.x,
        cb.x * pb.y - cb.y * pb.x,
        pa.x * ca.y - pa.y * ca.x
      );
      if (min(e.x, min(e.y, e.z)) > -1.0 / px) {
        vec3 side = e * inversesqrt(max(vec3(dot(ba, ba), dot(cb, cb), dot(ca, ca)), 1e-6));
        float held = ties[k] * ties[(k + 1) % 6] * tie(dot(cb, cb), reach);
        tint += uFill * held * clamp(min(side.x, min(side.y, side.z)) * px + 0.5, 0.0, 1.0);
      }
    }
  }

  float r = 0.5 * uSize * uPixelRatio * thin * spot.y;
  float d = sqrt(spot.x) * px;
  float dots = smoothstep(r + soft, r - soft, d) * step(0.001, spot.y);
  float halo = r * 3.0 + 2.0 * uPixelRatio;
  tint += exp(-d * d / (halo * halo)) * 0.45 * uDark * step(0.001, spot.y);

  float signal = 0.0;
  if (far == 0.0 && uSignals > 0.0 && best.w > 0.0) {
    vec2 other = home + RING[int(best.z)];
    bool turned = other.x < home.x || (other.x == home.x && other.y < home.y);
    float h = hash21((turned ? other : home) * 3.17 + (turned ? home : other) * 7.31 + seed);
    float run = fract(uTime * (0.09 + 0.07 * h) + h * 9.0);
    float span = length(ring[int(best.z)].xy - own.xy) * px;
    float along = ((turned ? 1.0 - best.y : best.y) - run) * span / (5.0 * uPixelRatio);
    float wide = hw + 0.9 * uPixelRatio;
    signal = step(fract(h * 13.7), uSignals) * sin(PI * run) * exp(-along * along - best.x * best.x / (wide * wide)) * best.w;
  }

  vec2 off = p - pointer.xy;
  float grasp = min(reach, 0.9);
  if (pointer.z > 0.001 && dot(off, off) < (grasp + 0.1) * (grasp + 0.1)) {
    vec2 at = homeOf(pointer.xy);
    for (int k = 0; k < 7; k++) {
      vec3 b = pointOf(k < 6 ? at + RING[k] : at, seed);
      vec2 ba = b.xy - pointer.xy;
      float t = clamp(dot(off, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
      lines += smoothstep(hw + soft, hw - soft, length(off - ba * t) * px) * tie(dot(ba, ba), grasp) * step(0.001, b.z) * pointer.z;
    }
  }

  return vec4(lines, signal, dots, tint);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 c = (frag - 0.5 * uResolution) / uPixelRatio;
  vec2 way = vec2(cos(uDirection), sin(uDirection));
  float cell = sqrt(893900.0 / max(uCount, 1.0));

  float ring = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 pulse = uPulses[i];
    if (pulse.w < 0.5) continue;
    float d = (length(frag - pulse.xy) / uPixelRatio - pulse.z * 240.0) / 36.0;
    ring += exp(-d * d - pulse.z * 1.3);
  }

  vec4 sum = vec4(0.0);
  for (int l = 0; l < 2; l++) {
    float fl = float(l);
    float zoom = l == 0 ? 1.0 : 0.58;
    float strength = l == 0 ? 1.0 : uDepth * 0.75;
    if (strength <= 0.0) break;
    float size = cell * zoom;
    mat2 spin = rotate(0.4 + fl * 1.1);
    vec2 slide = fl * 23.7 - spin * way * uTime * uDrift * 5.0 * zoom / size;
    vec3 pointer = vec3(
      spin * (uPointer.xy - 0.5 * uResolution) / (uPixelRatio * size) + slide,
      l == 0 ? uPointer.z : 0.0
    );
    sum += web(spin * c / size + slide, pointer, size * uPixelRatio, fl * 31.0, 1.0 - zoom) * strength;
  }

  float amount = uIntensity * uIntro * (1.0 + 1.5 * ring);
  float tintA = clamp(sum.w * mix(0.1, 0.22, uDark) * amount, 0.0, 1.0);
  float lineA = clamp((1.0 - exp(-sum.x * 1.6)) * mix(0.48, 0.42, uDark) * amount, 0.0, 1.0);
  float sigA = clamp(sum.y * amount, 0.0, 1.0);
  float dotA = clamp(min(sum.z, 1.0) * amount, 0.0, 1.0);

  vec4 tintCol = vec4(uAccentColor * tintA, tintA);
  vec4 lineCol = vec4(uColor * lineA, lineA);
  vec4 sigCol = vec4(uAccentColor * sigA, sigA);
  vec4 dotCol = vec4(uColor * dotA, dotA);

  outColor = over(dotCol, over(sigCol, over(lineCol, tintCol)));
}`;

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

interface ConstellationBackgroundProps {
  className?: string;
  fill?: number;
  signals?: number;
}

export function ConstellationBackground({
  className,
  fill = 0.25,
  signals = 0,
}: ConstellationBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const palette = usePalette();
  const themeRef = useRef(theme);
  const paletteRef = useRef(palette);
  const reducedMotion = useReducedMotion();
  const pointerFine = usePointerFine();

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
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
      uPixelRatio: gl.getUniformLocation(program, 'uPixelRatio'),
      uDark: gl.getUniformLocation(program, 'uDark'),
      uIntro: gl.getUniformLocation(program, 'uIntro'),
      uPointer: gl.getUniformLocation(program, 'uPointer'),
      uPulses: gl.getUniformLocation(program, 'uPulses'),
      uColor: gl.getUniformLocation(program, 'uColor'),
      uAccentColor: gl.getUniformLocation(program, 'uAccentColor'),
      uCount: gl.getUniformLocation(program, 'uCount'),
      uDepth: gl.getUniformLocation(program, 'uDepth'),
      uDirection: gl.getUniformLocation(program, 'uDirection'),
      uDistance: gl.getUniformLocation(program, 'uDistance'),
      uDrift: gl.getUniformLocation(program, 'uDrift'),
      uFill: gl.getUniformLocation(program, 'uFill'),
      uIntensity: gl.getUniformLocation(program, 'uIntensity'),
      uLineWidth: gl.getUniformLocation(program, 'uLineWidth'),
      uSignals: gl.getUniformLocation(program, 'uSignals'),
      uSize: gl.getUniformLocation(program, 'uSize'),
    };

    const maxDpr = 1.0;
    let dpr = 1;
    let width = 1;
    let height = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      width = Math.max(1, Math.floor(rect.width * dpr));
      height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let px = 0;
    let py = 0;
    let pStrength = 0;
    let targetPStrength = 0;
    let simTime = 10;
    let lastTs = performance.now();
    let hidden = document.hidden;
    let activeNearBottom = false;
    let rafId = 0;

    const pulses: Array<{ x: number; y: number; age: number; active: number }> = [
      { x: 0, y: 0, age: 0, active: 0 },
      { x: 0, y: 0, age: 0, active: 0 },
      { x: 0, y: 0, age: 0, active: 0 },
      { x: 0, y: 0, age: 0, active: 0 },
    ];
    let nextPulse = 0;
    const pulseBuffer = new Float32Array(16);

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerFine || reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        px = (e.clientX - rect.left) * dpr;
        py = (rect.height - (e.clientY - rect.top)) * dpr;
        targetPStrength = 1;
      } else {
        targetPStrength = 0;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        return;
      }
      pulses[nextPulse] = {
        x: (e.clientX - rect.left) * dpr,
        y: (rect.height - (e.clientY - rect.top)) * dpr,
        age: 0,
        active: 1,
      };
      nextPulse = (nextPulse + 1) % 4;
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (!reducedMotion) {
        simTime += dt * 1.45;
        const alpha = 1 - Math.pow(1 - 0.14, dt * 60);
        pStrength += (targetPStrength - pStrength) * alpha;
        for (const p of pulses) {
          if (p.active > 0.5) {
            p.age += dt;
            if (p.age > 2.6) p.active = 0;
          }
        }
      }

      for (let i = 0; i < 4; i++) {
        const p = pulses[i]!;
        pulseBuffer[i * 4] = p.x;
        pulseBuffer[i * 4 + 1] = p.y;
        pulseBuffer[i * 4 + 2] = p.age;
        pulseBuffer[i * 4 + 3] = p.active;
      }

      const currentTheme = themeRef.current;
      const isDark = currentTheme === 'dark';
      const fg = getPaletteById(paletteRef.current).constellation[currentTheme];

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.uniform2f(loc.uResolution, width, height);
      gl.uniform1f(loc.uTime, simTime);
      gl.uniform1f(loc.uPixelRatio, dpr);
      gl.uniform1f(loc.uDark, isDark ? 1.0 : 0.0);
      gl.uniform1f(loc.uIntro, 1.0);
      gl.uniform3f(loc.uPointer, px, py, pStrength);
      gl.uniform4fv(loc.uPulses, pulseBuffer);
      gl.uniform3fv(loc.uColor, fg);
      gl.uniform3fv(loc.uAccentColor, fg);
      gl.uniform1f(loc.uCount, 54.0);
      gl.uniform1f(loc.uDepth, 0.55);
      gl.uniform1f(loc.uDirection, (20 * Math.PI) / 180);
      gl.uniform1f(loc.uDistance, 0.9);
      gl.uniform1f(loc.uDrift, 1.35);
      gl.uniform1f(loc.uFill, fill);
      gl.uniform1f(loc.uIntensity, isDark ? 0.68 : 0.55);
      gl.uniform1f(loc.uLineWidth, 1.0);
      gl.uniform1f(loc.uSignals, signals);
      gl.uniform1f(loc.uSize, 3.4);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const loop = (now: number) => {
      if (hidden || !activeNearBottom || reducedMotion) {
        rafId = 0;
        return;
      }
      draw(now);
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!rafId && !hidden && activeNearBottom && !reducedMotion) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // Only run Constellation WebGL2 when scrolled near Contact (0% GPU overhead on upper sections!)
    const checkNearBottom = () => {
      const distFromBottom =
        document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
      const nextActive = distFromBottom < window.innerHeight * 1.25;
      if (nextActive !== activeNearBottom) {
        activeNearBottom = nextActive;
        if (activeNearBottom) startLoop();
        else stopLoop();
      }
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) startLoop();
      else stopLoop();
    };

    window.addEventListener('scroll', checkNearBottom, { passive: true });
    window.addEventListener('resize', checkNearBottom, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    draw(performance.now());
    checkNearBottom();

    return () => {
      stopLoop();
      ro.disconnect();
      window.removeEventListener('scroll', checkNearBottom);
      window.removeEventListener('resize', checkNearBottom);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [fill, pointerFine, reducedMotion, signals]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    />
  );
}
