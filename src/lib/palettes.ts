export type PaletteId =
  | 'default'
  | 'zir-blue'
  | 'velvet-scarlet'
  | 'berry-rose'
  | 'ocean-frost'
  | 'monochrome'
  | 'burgundy'
  | 'elan-crimson'
  | 'nordic-slate';

type RGB = [number, number, number];

export interface SilkRgbSet {
  bg: RGB;
  horizon: RGB;
  wave: RGB;
  crest: RGB;
}

export interface PaletteDefinition {
  id: PaletteId;
  name: string;
  subtitle: string;
  swatches: [string, string, string];
  silk: {
    dark: SilkRgbSet;
    light: SilkRgbSet;
  };
  constellation: {
    dark: RGB;
    light: RGB;
  };
}

export const PALETTES: PaletteDefinition[] = [
  {
    id: 'default',
    name: 'Crimson Obsidian',
    subtitle: 'Obsidian & Deep Crimson',
    swatches: ['#0B0B0B', '#8B0D1A', '#F5F2ED'],
    silk: {
      dark: {
        bg: [0.043, 0.043, 0.043],
        horizon: [0.16, 0.16, 0.175],
        wave: [0.64, 0.635, 0.67],
        crest: [0.96, 0.95, 0.93],
      },
      light: {
        bg: [0.961, 0.949, 0.929],
        horizon: [0.14, 0.145, 0.165],
        wave: [0.045, 0.048, 0.06],
        crest: [0.27, 0.28, 0.31],
      },
    },
    constellation: {
      dark: [0.92, 0.92, 0.95],
      light: [0.09, 0.09, 0.12],
    },
  },
  {
    id: 'zir-blue',
    name: 'Zir Electric Blue',
    subtitle: 'Cobalt & Ice Glow',
    swatches: ['#03195B', '#1951FC', '#CBE9FD'],
    silk: {
      dark: {
        bg: [0.016, 0.035, 0.102],
        horizon: [0.045, 0.13, 0.36],
        wave: [0.22, 0.51, 0.99],
        crest: [0.8, 0.91, 0.99],
      },
      light: {
        bg: [0.945, 0.969, 0.996],
        horizon: [0.043, 0.173, 0.694],
        wave: [0.012, 0.098, 0.357],
        crest: [0.216, 0.506, 0.988],
      },
    },
    constellation: {
      dark: [0.72, 0.87, 0.99],
      light: [0.04, 0.16, 0.55],
    },
  },
  {
    id: 'velvet-scarlet',
    name: 'Velvet Scarlet',
    subtitle: 'Luminous Glass Red',
    swatches: ['#140407', '#C8102E', '#FF4D6D'],
    silk: {
      dark: {
        bg: [0.051, 0.012, 0.02],
        horizon: [0.28, 0.04, 0.08],
        wave: [0.74, 0.28, 0.35],
        crest: [0.98, 0.88, 0.9],
      },
      light: {
        bg: [0.992, 0.957, 0.961],
        horizon: [0.26, 0.06, 0.1],
        wave: [0.11, 0.024, 0.039],
        crest: [0.48, 0.14, 0.2],
      },
    },
    constellation: {
      dark: [0.98, 0.85, 0.88],
      light: [0.25, 0.06, 0.1],
    },
  },
  {
    id: 'berry-rose',
    name: 'Berry Rose',
    subtitle: 'Wine & Blush Cream',
    swatches: ['#800021', '#C24366', '#FFE4D8'],
    silk: {
      dark: {
        bg: [0.067, 0.016, 0.039],
        horizon: [0.3, 0.06, 0.16],
        wave: [0.76, 0.36, 0.5],
        crest: [1.0, 0.89, 0.85],
      },
      light: {
        bg: [1.0, 0.961, 0.969],
        horizon: [0.34, 0.08, 0.2],
        wave: [0.165, 0.016, 0.078],
        crest: [0.55, 0.2, 0.33],
      },
    },
    constellation: {
      dark: [1.0, 0.86, 0.9],
      light: [0.36, 0.06, 0.2],
    },
  },
  {
    id: 'ocean-frost',
    name: 'Ocean Frost',
    subtitle: 'Deep Navy & Glacier',
    swatches: ['#0A1931', '#4A7FA7', '#F6FAFD'],
    silk: {
      dark: {
        bg: [0.027, 0.071, 0.141],
        horizon: [0.102, 0.239, 0.388],
        wave: [0.42, 0.62, 0.78],
        crest: [0.91, 0.96, 0.99],
      },
      light: {
        bg: [0.965, 0.98, 0.992],
        horizon: [0.102, 0.239, 0.388],
        wave: [0.039, 0.098, 0.192],
        crest: [0.29, 0.498, 0.655],
      },
    },
    constellation: {
      dark: [0.78, 0.89, 0.97],
      light: [0.08, 0.2, 0.35],
    },
  },
  {
    id: 'monochrome',
    name: 'Monochrome Stealth',
    subtitle: 'Matte Black & Titanium',
    swatches: ['#080808', '#52525B', '#FAFAFA'],
    silk: {
      dark: {
        bg: [0.031, 0.031, 0.031],
        horizon: [0.16, 0.16, 0.165],
        wave: [0.66, 0.66, 0.68],
        crest: [0.98, 0.98, 0.98],
      },
      light: {
        bg: [0.969, 0.969, 0.969],
        horizon: [0.14, 0.14, 0.15],
        wave: [0.04, 0.04, 0.045],
        crest: [0.3, 0.3, 0.32],
      },
    },
    constellation: {
      dark: [0.94, 0.94, 0.95],
      light: [0.08, 0.08, 0.09],
    },
  },
  {
    id: 'burgundy',
    name: 'Caesar Burgundy',
    subtitle: 'Pitch Black & Imperial',
    swatches: ['#000000', '#6D001A', '#FFFFFF'],
    silk: {
      dark: {
        bg: [0.0, 0.0, 0.0],
        horizon: [0.2, 0.03, 0.07],
        wave: [0.68, 0.64, 0.66],
        crest: [1.0, 1.0, 1.0],
      },
      light: {
        bg: [1.0, 1.0, 1.0],
        horizon: [0.24, 0.03, 0.08],
        wave: [0.05, 0.015, 0.025],
        crest: [0.36, 0.1, 0.16],
      },
    },
    constellation: {
      dark: [0.96, 0.94, 0.95],
      light: [0.16, 0.02, 0.06],
    },
  },
  {
    id: 'elan-crimson',
    name: 'Elan Crimson',
    subtitle: 'Oxblood & Platinum',
    swatches: ['#2C0107', '#C42759', '#D8D6D7'],
    silk: {
      dark: {
        bg: [0.059, 0.016, 0.027],
        horizon: [0.24, 0.04, 0.1],
        wave: [0.72, 0.56, 0.62],
        crest: [0.89, 0.87, 0.88],
      },
      light: {
        bg: [0.961, 0.953, 0.957],
        horizon: [0.26, 0.04, 0.11],
        wave: [0.13, 0.015, 0.04],
        crest: [0.46, 0.16, 0.26],
      },
    },
    constellation: {
      dark: [0.9, 0.85, 0.87],
      light: [0.26, 0.04, 0.11],
    },
  },
  {
    id: 'nordic-slate',
    name: 'Nordic Slate',
    subtitle: 'Abyssal Steel & Mist',
    swatches: ['#06141B', '#253745', '#CCD0CF'],
    silk: {
      dark: {
        bg: [0.024, 0.078, 0.106],
        horizon: [0.12, 0.2, 0.25],
        wave: [0.46, 0.56, 0.61],
        crest: [0.84, 0.87, 0.87],
      },
      light: {
        bg: [0.937, 0.953, 0.957],
        horizon: [0.145, 0.216, 0.271],
        wave: [0.024, 0.078, 0.106],
        crest: [0.29, 0.361, 0.416],
      },
    },
    constellation: {
      dark: [0.8, 0.85, 0.86],
      light: [0.08, 0.16, 0.22],
    },
  },
];

export const PALETTE_IDS: PaletteId[] = PALETTES.map((p) => p.id);

export function isValidPaletteId(value: string | null | undefined): value is PaletteId {
  return typeof value === 'string' && PALETTE_IDS.includes(value as PaletteId);
}

export function getPaletteById(id: PaletteId): PaletteDefinition {
  return PALETTES.find((p) => p.id === id) ?? PALETTES[0]!;
}

/**
 * Picks a random palette guaranteed to differ from `excludeId` so every
 * refresh, route transition, or manual shuffle reveals a fresh color mood.
 */
export function pickRandomPalette(excludeId?: PaletteId | null): PaletteId {
  const pool = excludeId ? PALETTE_IDS.filter((id) => id !== excludeId) : PALETTE_IDS;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] ?? 'default';
}

/**
 * Atomically applies a palette to <html> and records it in sessionStorage
 * for anti-repeat shuffling across refreshes and navigations.
 */
export function applyPaletteToDom(id: PaletteId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-palette', id);
  try {
    window.sessionStorage.setItem('fjw-last-palette', id);
  } catch {
    // Storage disabled
  }
}

export function shufflePaletteOnDom(): PaletteId {
  if (typeof document === 'undefined') return 'default';
  const current = document.documentElement.getAttribute('data-palette');
  const next = pickRandomPalette(isValidPaletteId(current) ? current : undefined);
  applyPaletteToDom(next);
  return next;
}
