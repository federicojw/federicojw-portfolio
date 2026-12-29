'use client';

import { useEffect, useRef } from 'react';
import type { BackgroundVariant } from '@/hooks/useBackground';
import { usePalette } from '@/hooks/usePalette';
import { usePointerFine } from '@/hooks/usePointerFine';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/cn';
import { gsap } from '@/lib/gsap';
import { getPaletteById } from '@/lib/palettes';

export type WebGLShaderVariant = Exclude<
  BackgroundVariant,
  'silk' | 'game-of-life' | 'gravity-swarm'
>;
type RGB = [number, number, number];

const CRISP_GEOMETRY_VARIANTS = new Set<WebGLShaderVariant>([
  'topo-contours',
  'ripple-grid',
  'plasma-ribbon',
  'binary-matrix',
]);

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const SHARED_GLSL_HEADER = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uClick;
uniform float uScroll;
uniform float uLight;
uniform vec3 uBg;
uniform vec3 uHorizon;
uniform vec3 uWave;
uniform vec3 uCrest;
uniform vec3 uAccent;
uniform vec3 uAccentBright;

out vec4 outColor;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    v += a * vnoise(p);
    p = rot * p * 2.04 + vec2(13.7, 7.3);
    a *= 0.5;
  }
  return v;
}

float clickWave(vec2 p, vec2 clickPos, float age) {
  if (age < 0.0 || age > 2.2) return 0.0;
  float d = length(p - clickPos);
  float radius = age * 1.15;
  float ring = exp(-pow((d - radius) * 14.0, 2.0));
  return ring * exp(-age * 1.45);
}
`;

/**
 * 1. Mesh Halo (Stripe / Linear / Unicorn Studio Flowing Mesh + Glass Ring)
 */
const MESH_HALO_FRAGMENT = `${SHARED_GLSL_HEADER}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  float t = uTime * 0.28;

  vec2 mP = vec2((uMouse.x - 0.5) * aspect, uMouse.y - 0.5);
  vec2 c1 = vec2(sin(t * 0.72) * 0.48 - 0.22, cos(t * 0.54) * 0.28 + 0.14 - uScroll * 0.08);
  vec2 c2 = vec2(cos(t * 0.61) * 0.52 + 0.26, sin(t * 0.68) * 0.30 - 0.12 + uScroll * 0.06);
  vec2 c3 = vec2(sin(t * 0.43 + 2.1) * 0.38, cos(t * 0.49 + 1.4) * 0.34);
  vec2 c4 = mix(vec2(0.18, 0.05), mP, 0.78);

  float g1 = exp(-dot(p - c1, p - c1) * 2.2);
  float g2 = exp(-dot(p - c2, p - c2) * 2.5);
  float g3 = exp(-dot(p - c3, p - c3) * 3.1);
  float g4 = exp(-dot(p - c4, p - c4) * 4.2);

  float rDist = length(p - c4);
  float haloRing = exp(-pow((rDist - 0.26) * 14.0, 2.0)) * 0.38;
  float flow = fbm(p * 2.1 + vec2(t * 0.2, -t * 0.15));

  vec3 col;
  if (uLight < 0.5) {
    col = uBg;
    col = mix(col, uHorizon, clamp(g3 * 0.9 + flow * 0.25, 0.0, 1.0));
    col += uAccent * (g1 * 0.62 + g4 * 0.36);
    col += uAccentBright * (g2 * 0.42 + haloRing * 0.55);
    col += uCrest * (g3 * g2 * 0.35 + haloRing * 0.25);
  } else {
    col = uBg;
    col = mix(col, mix(uBg, uAccent, 0.22), clamp(g1 * 0.85, 0.0, 0.75));
    col = mix(col, mix(uBg, uAccentBright, 0.26), clamp(g2 * 0.75 + g4 * 0.4, 0.0, 0.7));
    col = mix(col, mix(uBg, uAccent, 0.34), clamp(haloRing * 0.65, 0.0, 0.45));
  }

  float grain = (hash21(gl_FragCoord.xy + fract(uTime) * 53.0) - 0.5) * 0.032;
  outColor = vec4(clamp(col + grain, 0.0, 1.0), 1.0);
}`;

/**
 * 2. Topo Contours (Codrops Architectural CAD Elevation Map)
 */
const TOPO_CONTOURS_FRAGMENT = `${SHARED_GLSL_HEADER}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  vec2 mP = vec2((uMouse.x - 0.5) * aspect, uMouse.y - 0.5);

  float t = uTime * 0.14;
  vec2 sp = p * 2.05 + vec2(t * 0.28, -uScroll * 0.22 + t * 0.14);

  float h = fbm(sp) * 0.78 + fbm(sp * 1.85 + vec2(3.1, -2.4) - t * 0.2) * 0.26;
  float mouseHill = exp(-dot(p - mP, p - mP) * 5.2) * 0.34;
  float elevation = h + mouseHill;

  float bands = elevation * 15.0;
  float distToLine = abs(fract(bands - 0.5) - 0.5) / max(0.0001, fwidth(bands));
  float thinLine = 1.0 - smoothstep(0.0, 1.35, distToLine);

  float majorBands = elevation * 3.75;
  float distToMajor = abs(fract(majorBands - 0.5) - 0.5) / max(0.0001, fwidth(majorBands));
  float majorLine = 1.0 - smoothstep(0.0, 1.6, distToMajor);

  float mouseProximity = exp(-dot(p - mP, p - mP) * 3.6);

  vec3 col;
  if (uLight < 0.5) {
    vec3 base = mix(uBg, uHorizon, smoothstep(0.25, 0.9, elevation) * 0.55);
    vec3 minorCol = mix(uWave * 0.55, uAccentBright, mouseProximity * 0.85);
    vec3 majorCol = mix(uCrest * 0.72, uAccentBright, 0.38 + mouseProximity * 0.62);
    col = base;
    col = mix(col, minorCol, thinLine * (0.28 + mouseProximity * 0.36));
    col = mix(col, majorCol, majorLine * (0.48 + mouseProximity * 0.42));
    col += uAccent * mouseProximity * 0.16;
  } else {
    vec3 base = mix(uBg, mix(uBg, uAccent, 0.08), smoothstep(0.35, 0.95, elevation));
    vec3 minorCol = mix(uWave, uAccent, 0.28 + mouseProximity * 0.65);
    vec3 majorCol = mix(uWave, uAccent, 0.65 + mouseProximity * 0.35);
    col = base;
    col = mix(col, minorCol, thinLine * (0.22 + mouseProximity * 0.28));
    col = mix(col, majorCol, majorLine * (0.42 + mouseProximity * 0.36));
  }

  float grain = (hash21(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.022;
  outColor = vec4(clamp(col + grain, 0.0, 1.0), 1.0);
}`;

/**
 * 3. Ripple Grid (ReactBits Ripple Grid — interactive coordinate grid + click water shockwaves)
 */
const RIPPLE_GRID_FRAGMENT = `${SHARED_GLSL_HEADER}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  vec2 mP = vec2((uMouse.x - 0.5) * aspect, uMouse.y - 0.5);
  vec2 cP = vec2((uClick.x - 0.5) * aspect, uClick.y - 0.5);

  float mDist = length(p - mP);
  float ambWave = sin(length(p) * 9.0 - uTime * 1.45) * 0.008;
  float cRing = clickWave(p, cP, uClick.z);
  vec2 dirM = mDist > 0.001 ? (p - mP) / mDist : vec2(0.0);
  vec2 dirC = length(p - cP) > 0.001 ? normalize(p - cP) : vec2(0.0);

  vec2 warped = p
    + dirM * (exp(-mDist * 3.8) * 0.055 * sin(mDist * 18.0 - uTime * 3.0))
    - dirM * (exp(-mDist * 4.5) * 0.032)
    + dirC * (cRing * 0.085)
    + p * ambWave;

  vec2 gUv = (warped + vec2(0.0, -uScroll * 0.18)) * 12.0;
  vec2 gDist = abs(fract(gUv - 0.5) - 0.5) / max(vec2(0.0001), fwidth(gUv));
  float line = 1.0 - min(min(gDist.x, gDist.y), 1.0);
  float crossDot = exp(-length(fract(gUv + 0.5) - 0.5) * 9.5);

  float glowZone = exp(-mDist * 2.9) + cRing * 1.35;
  float vignette = exp(-dot(p * vec2(0.75, 0.9), p * vec2(0.75, 0.9)) * 0.85);

  vec3 col;
  if (uLight < 0.5) {
    vec3 base = mix(uBg, uHorizon, vignette * 0.35);
    vec3 gridCol = mix(uWave * 0.45, uAccentBright, clamp(glowZone * 0.85, 0.0, 1.0));
    col = base;
    col = mix(col, gridCol, line * (0.18 + clamp(glowZone, 0.0, 1.0) * 0.62) * (0.45 + 0.55 * vignette));
    col += uAccentBright * crossDot * (0.08 + glowZone * 0.55);
    col += uAccent * glowZone * 0.18;
  } else {
    vec3 gridCol = mix(uWave, uAccent, clamp(glowZone * 0.9, 0.0, 1.0));
    col = uBg;
    col = mix(col, gridCol, line * (0.14 + clamp(glowZone, 0.0, 1.0) * 0.38));
    col = mix(col, uAccent, crossDot * clamp(glowZone * 0.55, 0.0, 0.55));
  }

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

/**
 * 4. Plasma Ribbon (ReactBits Plasma Wave + Paper Shaders Harmonic Energy Filaments)
 */
const PLASMA_RIBBON_FRAGMENT = `${SHARED_GLSL_HEADER}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  vec2 mP = vec2((uMouse.x - 0.5) * aspect, uMouse.y - 0.5);
  vec2 cP = vec2((uClick.x - 0.5) * aspect, uClick.y - 0.5);

  float t = uTime * 0.65;
  float cRing = clickWave(p, cP, uClick.z);
  float cursorPull = exp(-length(p - mP) * 3.1) * (mP.y - p.y) * 0.36;

  float totalGlow = 0.0;
  float coreGlow = 0.0;

  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float freq = 1.6 + fi * 0.42;
    float phase = t * (0.7 + fi * 0.14) + fi * 1.15 - uScroll * 0.6;
    float amp = 0.11 + 0.03 * sin(t * 0.4 + fi);
    float offset = (fi - 2.5) * 0.055;

    float waveY = offset
      + sin(p.x * freq + phase) * amp
      + cos(p.x * (freq * 1.7) - phase * 0.7) * (amp * 0.35)
      + cursorPull * (1.0 - fi * 0.08)
      + cRing * 0.06 * sin(p.x * 10.0 + fi);

    float dist = abs(p.y - waveY);
    totalGlow += 0.011 / (dist + 0.014);
    coreGlow += exp(-dist * 90.0) * 0.55;
  }

  float energy = clamp(totalGlow * 0.16, 0.0, 1.3);
  float core = clamp(coreGlow, 0.0, 1.0);

  vec3 col;
  if (uLight < 0.5) {
    vec3 base = mix(uBg, uHorizon, exp(-abs(p.y) * 2.5) * 0.4);
    vec3 ribbonCol = mix(uAccent, uAccentBright, clamp(energy * 0.85, 0.0, 1.0));
    col = base + ribbonCol * energy * 0.75 + uCrest * core * 0.55;
  } else {
    vec3 ribbonCol = mix(uAccent, uAccentBright, 0.45);
    col = mix(uBg, ribbonCol, clamp(energy * 0.42 + core * 0.32, 0.0, 0.65));
  }

  float grain = (hash21(gl_FragCoord.xy + fract(uTime) * 43.0) - 0.5) * 0.024;
  outColor = vec4(clamp(col + grain, 0.0, 1.0), 1.0);
}`;

/**
 * 5. Liquid Orbs / Metaballs (21st.dev Liquid Glass Metaballs — cursor orb fuses with blobs!)
 */
const METABALLS_FRAGMENT = `${SHARED_GLSL_HEADER}
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  vec2 mP = vec2((uMouse.x - 0.5) * aspect, uMouse.y - 0.5);
  float t = uTime * 0.42;

  vec2 b0 = vec2(sin(t * 0.7) * 0.48, cos(t * 0.55) * 0.24);
  vec2 b1 = vec2(cos(t * 0.58 + 1.4) * 0.54, sin(t * 0.66 + 0.8) * 0.28);
  vec2 b2 = vec2(sin(t * 0.45 + 3.0) * 0.36 - 0.25, cos(t * 0.72 + 2.1) * 0.22 + 0.08);
  vec2 b3 = vec2(cos(t * 0.51 + 4.4) * 0.42 + 0.22, sin(t * 0.48 + 3.5) * 0.25 - 0.06);
  vec2 b4 = vec2(sin(t * 0.63 + 5.2) * 0.26, cos(t * 0.41 + 1.1) * 0.30);

  float d = length(p - b0) - 0.16;
  d = smin(d, length(p - b1) - 0.19, 0.22);
  d = smin(d, length(p - b2) - 0.14, 0.20);
  d = smin(d, length(p - b3) - 0.15, 0.20);
  d = smin(d, length(p - b4) - 0.12, 0.18);
  d = smin(d, length(p - mP) - 0.13, 0.24);

  float inside = 1.0 - smoothstep(-0.015, 0.012, d);
  float rim = exp(-pow(d * 24.0, 2.0));
  float outerAura = exp(-max(d, 0.0) * 6.5);
  float depthShade = clamp(-d * 4.5, 0.0, 1.0);

  vec3 col;
  if (uLight < 0.5) {
    vec3 orbBody = mix(uAccent * 0.55, uHorizon * 0.75, depthShade);
    col = uBg + uAccent * outerAura * 0.34;
    col = mix(col, orbBody, inside * 0.82);
    col += mix(uAccentBright, uCrest, 0.45) * rim * 0.65;
  } else {
    vec3 orbBody = mix(mix(uBg, uAccent, 0.26), mix(uBg, uAccentBright, 0.14), depthShade);
    col = mix(uBg, mix(uBg, uAccent, 0.12), outerAura * 0.6);
    col = mix(col, orbBody, inside * 0.8);
    col = mix(col, uAccent, rim * 0.35);
  }

  float grain = (hash21(gl_FragCoord.xy + fract(uTime) * 59.0) - 0.5) * 0.028;
  outColor = vec4(clamp(col + grain, 0.0, 1.0), 1.0);
}`;

/**
 * 6. Binary Matrix (Opsi 4 Combo: CPU Data-Bus "+" Trace + Manhattan Bit-Flip Diamond)
 * Clicking fires a synchronized two-stage digital choreography (zero smooth circles):
 * - Stage 1 (Instant): High-speed 4-way CPU data-bus packets race along the clicked row & column (+X/-X/+Y/-Y)
 * - Stage 2 (Follow-through): Discrete cell-by-cell Manhattan diamond expands behind the bus,
 *   inverting terminal blocks along the perimeter, flipping 0 <-> 1 bits, and decrypting asynchronously per cell
 */
const BINARY_MATRIX_FRAGMENT = `${SHARED_GLSL_HEADER}
float glyphBit(vec2 localUv, float isOne) {
  vec2 g = floor((localUv - vec2(0.22, 0.14)) / vec2(0.56, 0.72) * vec2(5.0, 7.0));
  if (g.x < 0.0 || g.x >= 5.0 || g.y < 0.0 || g.y >= 7.0) return 0.0;
  int x = int(g.x);
  int y = int(g.y);

  if (isOne > 0.5) {
    if (x == 2) return 1.0;
    if (y == 0 && x >= 1 && x <= 3) return 1.0;
    if (y == 5 && x == 1) return 1.0;
    return 0.0;
  } else {
    bool edgeX = (x == 0 || x == 4) && y >= 1 && y <= 5;
    bool edgeY = (y == 0 || y == 6) && x >= 1 && x <= 3;
    return (edgeX || edgeY) ? 1.0 : 0.0;
  }
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  vec2 mP = vec2((uMouse.x - 0.5) * aspect, uMouse.y - 0.5);

  float cols = 42.0;
  float rows = cols / max(0.5, aspect) * 0.78;
  vec2 gridUv = vec2(uv.x * cols, (1.0 - uv.y) * rows);
  vec2 cellId = floor(gridUv);
  vec2 localUv = fract(gridUv);

  // Discrete grid offsets from clicked cell
  vec2 clickCell = floor(vec2(uClick.x * cols, (1.0 - uClick.y) * rows));
  float dx = abs(cellId.x - clickCell.x);
  float dy = abs(cellId.y - clickCell.y);
  float manhattan = dx + dy;
  float cellJitter = hash21(cellId + vec2(31.7, 9.1));

  float cAge = uClick.z;
  float cActive = (cAge >= 0.0 && cAge < 1.85) ? exp(-cAge * 1.48) : 0.0;

  // Stage 1: Fast "+" CPU Data-Bus packets racing along exact clicked row & column
  float onMainCol = step(dx, 0.5);
  float onMainRow = step(dy, 0.5);
  float onMainBus = max(onMainCol, onMainRow);
  float axisDist = onMainCol > 0.5 ? dy : dx;
  float busDelta = max(0.0, cAge) * 46.0 - axisDist;
  float busReached = onMainBus * step(0.0, busDelta);
  float busHead = busReached * step(busDelta, 2.4) * cActive;
  float busTrail = busReached * exp(-max(0.0, busDelta - 1.2) * (0.16 + cellJitter * 0.08)) * cActive;

  // Stage 2: Discrete Manhattan Bit-Flip Diamond expanding behind the bus trace
  float waveAge = max(0.0, cAge - 0.03);
  float waveDelta = waveAge * 26.0 - manhattan;
  float waveReached = step(0.0, waveDelta) * step(manhattan, 18.0) * step(0.03, cAge);
  float diamondLead = waveReached * step(waveDelta, 1.8 + cellJitter * 0.65) * cActive;
  float diamondWake = waveReached * exp(-max(0.0, waveDelta - 0.8) * (0.28 + cellJitter * 0.24)) * cActive;

  // Instant origin lock pulse on clicked cell
  float originFlash = step(manhattan, 0.5) * exp(-max(0.0, cAge) * 4.0) * step(0.0, cAge);

  float invertMask = clamp(diamondLead * 1.05 + busHead * 1.1 + originFlash * 1.2, 0.0, 1.0);
  float wakeCombined = clamp(diamondWake * 0.92 + busTrail * 0.88, 0.0, 1.15);
  float flipZone = clamp(invertMask + wakeCombined, 0.0, 1.25);

  // Crisp inset terminal cell box + 1px digital hairline border
  float cellBox = step(0.07, localUv.x) * step(localUv.x, 0.93) * step(0.07, localUv.y) * step(localUv.y, 0.93);
  float cellBorder = cellBox * (1.0 - step(0.14, localUv.x) * step(localUv.x, 0.86) * step(0.14, localUv.y) * step(localUv.y, 0.86));

  // Per-column Matrix rain (clicked bus column temporarily surges)
  float colSeed = hash21(vec2(cellId.x, 19.37));
  float speed = 1.6 + colSeed * 3.2;
  float streamLen = 9.0 + hash21(vec2(cellId.x, 73.1)) * 12.0;
  float headY = mod(uTime * speed + colSeed * 40.0 + uScroll * 4.5 + onMainCol * busTrail * 4.0, rows + streamLen);

  float distBehindHead = headY - cellId.y;
  float inStream = step(0.0, distBehindHead) * (1.0 - smoothstep(0.0, streamLen, distBehindHead));
  float isLead = exp(-abs(distBehindHead) * 1.8) * step(-0.5, distBehindHead);

  // Base bit + synchronized discrete bit-flip (0 <-> 1) across bus & diamond
  float mDist = length(p - mP);
  float mGlow = exp(-mDist * 3.2);
  float baseTick = floor(uTime * (1.8 + colSeed * 2.0 + mGlow * 4.0));
  float baseBit = step(0.5, hash21(cellId + vec2(baseTick * 0.13, colSeed * 7.0)));

  float clockTick = floor(max(0.0, cAge) * 20.0 + cellJitter * 5.0);
  float flippedBit = mix(baseBit, 1.0 - baseBit, step(0.38, fract((clockTick + manhattan) * 0.5)));
  float isOne = mix(baseBit, flippedBit, step(0.16, flipZone));

  float glyph = glyphBit(vec2(localUv.x, 1.0 - localUv.y), isOne);
  float visibility = clamp(inStream * 0.72 + mGlow * 0.55 + flipZone * 1.15, 0.0, 1.0);

  vec3 col;
  if (uLight < 0.5) {
    vec3 trailCol = mix(uWave * 0.42, uAccentBright, clamp(mGlow * 0.9 + wakeCombined * 1.15 + isLead * 0.7, 0.0, 1.0));
    vec3 bitCol = mix(trailCol, uCrest, clamp(isLead * 0.85 + mGlow * 0.35 + wakeCombined * 0.72, 0.0, 1.0));

    col = uBg;
    col += uAccent * (mGlow * 0.14 + wakeCombined * 0.24 * cellBox);
    col += uAccentBright * ((busTrail * 0.34 + diamondWake * 0.22) * cellBorder);
    col = mix(col, bitCol, glyph * visibility * 0.88);

    // Inverted terminal block on racing bus heads & expanding diamond perimeter
    vec3 invBg = mix(uAccent, uAccentBright, 0.74);
    vec3 invCell = mix(invBg, uBg, glyph);
    col = mix(col, invCell, invertMask * cellBox * 0.92);
  } else {
    vec3 bitCol = mix(uWave * 0.65, uAccent, clamp(isLead * 0.85 + mGlow + wakeCombined, 0.0, 1.0));
    col = uBg;
    col = mix(col, mix(uBg, uAccent, 0.18), clamp(wakeCombined * 0.52 * cellBox, 0.0, 0.35));
    col = mix(col, mix(uBg, uAccent, 0.4), clamp((busTrail * 0.58 + diamondWake * 0.45) * cellBorder, 0.0, 0.42));
    col = mix(col, bitCol, glyph * visibility * (0.42 + flipZone * 0.45));

    vec3 invCell = mix(uAccent, uBg, glyph);
    col = mix(col, invCell, invertMask * cellBox * 0.78);
  }

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

const FRAGMENT_BY_VARIANT: Record<WebGLShaderVariant, string> = {
  'mesh-halo': MESH_HALO_FRAGMENT,
  'topo-contours': TOPO_CONTOURS_FRAGMENT,
  'ripple-grid': RIPPLE_GRID_FRAGMENT,
  'plasma-ribbon': PLASMA_RIBBON_FRAGMENT,
  metaballs: METABALLS_FRAGMENT,
  'binary-matrix': BINARY_MATRIX_FRAGMENT,
};

function parseCssRgbTriplet(varName: string, fallback: RGB): RGB {
  if (typeof window === 'undefined') return fallback;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  const nums = raw.split(',').map((s) => Number(s.trim()));
  if (nums.length === 3 && nums.every((n) => Number.isFinite(n))) {
    return [nums[0]! / 255, nums[1]! / 255, nums[2]! / 255];
  }
  return fallback;
}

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

interface ShaderBackgroundsProps {
  variant: WebGLShaderVariant;
  className?: string;
}

export function ShaderBackgrounds({ variant, className }: ShaderBackgroundsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const palette = usePalette();
  const themeRef = useRef(theme);
  const paletteRef = useRef(palette);
  const accentRgbRef = useRef<RGB>([0.545, 0.051, 0.102]);
  const accentBrightRgbRef = useRef<RGB>([0.851, 0.149, 0.22]);
  const reducedMotion = useReducedMotion();
  const pointerFine = usePointerFine();

  useEffect(() => {
    themeRef.current = theme;
    paletteRef.current = palette;
    accentRgbRef.current = parseCssRgbTriplet('--accent-rgb', [0.545, 0.051, 0.102]);
    accentBrightRgbRef.current = parseCssRgbTriplet('--accent-bright-rgb', [0.851, 0.149, 0.22]);
  }, [theme, palette]);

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
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_BY_VARIANT[variant]);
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
      uMouse: gl.getUniformLocation(program, 'uMouse'),
      uClick: gl.getUniformLocation(program, 'uClick'),
      uScroll: gl.getUniformLocation(program, 'uScroll'),
      uLight: gl.getUniformLocation(program, 'uLight'),
      uBg: gl.getUniformLocation(program, 'uBg'),
      uHorizon: gl.getUniformLocation(program, 'uHorizon'),
      uWave: gl.getUniformLocation(program, 'uWave'),
      uCrest: gl.getUniformLocation(program, 'uCrest'),
      uAccent: gl.getUniformLocation(program, 'uAccent'),
      uAccentBright: gl.getUniformLocation(program, 'uAccentBright'),
    };

    const resolutionScale = CRISP_GEOMETRY_VARIANTS.has(variant) ? 1.0 : 0.75;
    let width = 1;
    let height = 1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.0) * resolutionScale;
      width = Math.max(1, Math.floor(window.innerWidth * dpr));
      height = Math.max(1, Math.floor(window.innerHeight * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };
    resize();

    let mouseX = 0.5;
    let mouseY = 0.5;
    let targetMouseX = 0.5;
    let targetMouseY = 0.5;
    let clickX = 0.5;
    let clickY = 0.5;
    let clickAge = 99.0;
    let simTime = 2.4;
    let lastTs = performance.now();
    let hidden = document.hidden;
    let inView = true;
    let tickerActive = false;

    const initPal = getPaletteById(paletteRef.current).silk[themeRef.current];
    const curBg: RGB = [...initPal.bg];
    const curHorizon: RGB = [...initPal.horizon];
    const curWave: RGB = [...initPal.wave];
    const curCrest: RGB = [...initPal.crest];
    const curAccent: RGB = [...accentRgbRef.current];
    const curAccentBright: RGB = [...accentBrightRgbRef.current];
    let curLight = themeRef.current === 'light' ? 1.0 : 0.0;

    const lerpRgb = (cur: RGB, target: RGB, f: number) => {
      cur[0] += (target[0] - cur[0]) * f;
      cur[1] += (target[1] - cur[1]) * f;
      cur[2] += (target[2] - cur[2]) * f;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerFine || reducedMotion) return;
      targetMouseX = e.clientX / Math.max(1, window.innerWidth);
      targetMouseY = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      clickX = e.clientX / Math.max(1, window.innerWidth);
      clickY = 1.0 - e.clientY / Math.max(1, window.innerHeight);
      clickAge = 0.0;
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (!reducedMotion) {
        simTime += dt;
        if (clickAge < 5.0) clickAge += dt;
        const mAlpha = 1 - Math.pow(1 - 0.09, dt * 60);
        mouseX += (targetMouseX - mouseX) * mAlpha;
        mouseY += (targetMouseY - mouseY) * mAlpha;
      }

      const currentTheme = themeRef.current;
      const pal = getPaletteById(paletteRef.current).silk[currentTheme];
      const isLight = currentTheme === 'light';
      const tLerp = reducedMotion ? 1 : 1 - Math.pow(1 - 0.1, dt * 60);

      lerpRgb(curBg, pal.bg, tLerp);
      lerpRgb(curHorizon, pal.horizon, tLerp);
      lerpRgb(curWave, pal.wave, tLerp);
      lerpRgb(curCrest, pal.crest, tLerp);
      lerpRgb(curAccent, accentRgbRef.current, tLerp);
      lerpRgb(curAccentBright, accentBrightRgbRef.current, tLerp);
      curLight += ((isLight ? 1.0 : 0.0) - curLight) * tLerp;

      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(loc.uResolution, width, height);
      gl.uniform1f(loc.uTime, simTime);
      gl.uniform2f(loc.uMouse, mouseX, mouseY);
      gl.uniform3f(loc.uClick, clickX, clickY, clickAge);
      gl.uniform1f(loc.uScroll, window.scrollY / Math.max(1, window.innerHeight));
      gl.uniform1f(loc.uLight, curLight);
      gl.uniform3fv(loc.uBg, curBg);
      gl.uniform3fv(loc.uHorizon, curHorizon);
      gl.uniform3fv(loc.uWave, curWave);
      gl.uniform3fv(loc.uCrest, curCrest);
      gl.uniform3fv(loc.uAccent, curAccent);
      gl.uniform3fv(loc.uAccentBright, curAccentBright);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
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

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    drawFrame(performance.now());
    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [variant, pointerFine, reducedMotion]);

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

      {!CRISP_GEOMETRY_VARIANTS.has(variant) ? (
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(to right, var(--text) 1px, transparent 1px), linear-gradient(to bottom, var(--text) 1px, transparent 1px)',
            backgroundSize: '88px 88px',
          }}
        />
      ) : null}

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
