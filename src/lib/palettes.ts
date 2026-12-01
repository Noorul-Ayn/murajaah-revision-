/**
 * Colour themes. Each palette changes only colours, never layout, and each
 * has a light and a dark version (the Light/Dark/System choice picks which).
 *
 * Meanings stay the same in every palette:
 * - accent: buttons, links, selection and correct answers (always with a tick);
 * - wrong and s-weak: mistakes and weak memory, always in the rose-red family,
 *   and never a palette's decoration;
 * - clay: the board behind the Qur'an text, only faintly tinted, with ink text.
 *
 * Amethyst is the default and must match the :root colours in global.css,
 * which paint the page before any script runs (a test checks this).
 */

export const PALETTE_IDS = ['amethyst', 'sunrise', 'fig', 'olive'] as const
export type PaletteId = (typeof PALETTE_IDS)[number]
export const DEFAULT_PALETTE: PaletteId = 'amethyst'

export const COLOR_VARS = [
  'paper',
  'surface',
  'clay',
  'clay-edge',
  'ink',
  'ink-2',
  'ink-3',
  'line',
  'accent',
  'accent-ink',
  'accent-soft',
  'wrong',
  'midway',
  's-weak',
  's-shaky',
  's-good',
  's-strong',
  'lilac',
  'lilac-ink',
  'iris',
  'iris-ink',
  'orchid',
  'orchid-ink',
  'rose',
  'rose-ink',
] as const
export type ColorVar = (typeof COLOR_VARS)[number]

/** [light, dark], as #rrggbb. */
export type Pair = readonly [string, string]

export interface Palette {
  id: PaletteId
  colors: Record<ColorVar, Pair>
  /** Behind dialogs. */
  scrim: string
}

export const PALETTES: Record<PaletteId, Palette> = {
  amethyst: {
    id: 'amethyst',
    scrim: 'rgb(30 21 48 / 0.45)',
    colors: {
      paper: ['#f6f3fa', '#18141f'],
      surface: ['#fdfbff', '#211b2a'],
      clay: ['#ece5f5', '#2b2336'],
      'clay-edge': ['#8c6fb0', '#9c85c4'],
      ink: ['#2b2238', '#ede7f5'],
      'ink-2': ['#5e5470', '#bdb3cc'],
      'ink-3': ['#6d6382', '#9a90ab'],
      line: ['#e2daee', '#3a3147'],
      accent: ['#6b4fa0', '#b9a2e6'],
      'accent-ink': ['#ffffff', '#1e1530'],
      'accent-soft': ['#ede6f7', '#2f2643'],
      wrong: ['#99365f', '#ef98ba'],
      midway: ['#7d6bb8', '#a597d6'],
      's-weak': ['#e391b0', '#a9567a'],
      's-shaky': ['#ddd0f3', '#574878'],
      's-good': ['#a98fdb', '#7f67b8'],
      's-strong': ['#5f41a0', '#cbb8f4'],
      lilac: ['#ece4fb', '#2d2440'],
      'lilac-ink': ['#5b3f94', '#c9b5f2'],
      iris: ['#e5e5fa', '#24253f'],
      'iris-ink': ['#3f4595', '#b4b9f2'],
      orchid: ['#f5e4f3', '#36223a'],
      'orchid-ink': ['#813a7c', '#e8b1e1'],
      rose: ['#fbe6ed', '#3b2130'],
      'rose-ink': ['#9c3b5e', '#f0a8c3'],
    },
  },

  /* Morning blue over warm first light, with a sun-orange edge on the board. */
  sunrise: {
    id: 'sunrise',
    scrim: 'rgb(16 24 38 / 0.45)',
    colors: {
      paper: ['#fbf6f0', '#131922'],
      surface: ['#fffdfa', '#1a212d'],
      clay: ['#f8ebde', '#29241f'],
      'clay-edge': ['#b36530', '#dc9560'],
      ink: ['#1f2738', '#eef1f6'],
      'ink-2': ['#4a5365', '#b9c1cf'],
      'ink-3': ['#5f6779', '#8e97a7'],
      line: ['#ecdfd1', '#2c3444'],
      accent: ['#2c5a96', '#93b9ea'],
      'accent-ink': ['#ffffff', '#0f1a2b'],
      'accent-soft': ['#e3ebf6', '#1e2c41'],
      wrong: ['#a8364f', '#f09cad'],
      midway: ['#4f76ab', '#7fa0cc'],
      's-weak': ['#e899a9', '#a4506a'],
      's-shaky': ['#f3ddc6', '#4a3f35'],
      's-good': ['#93b4dd', '#4f75a8'],
      's-strong': ['#2c5a96', '#abc9f0'],
      lilac: ['#fbe5d2', '#33261c'],
      'lilac-ink': ['#8c4415', '#f2b68c'],
      iris: ['#e2eaf7', '#1d2a3d'],
      'iris-ink': ['#2a5590', '#a9c8f0'],
      orchid: ['#f9ebd0', '#322917'],
      'orchid-ink': ['#77500f', '#ecc77d'],
      rose: ['#fae2e6', '#36202a'],
      'rose-ink': ['#a0334c', '#f3a7b6'],
    },
  },

  /* Fig-leaf green; the fig's red kept for mistakes only. */
  fig: {
    id: 'fig',
    scrim: 'rgb(14 24 17 / 0.45)',
    colors: {
      paper: ['#f5f6f0', '#121713'],
      surface: ['#fcfdf9', '#19201a'],
      clay: ['#e9efe2', '#212a22'],
      'clay-edge': ['#6a8c57', '#8db579'],
      ink: ['#1d2920', '#e8efe7'],
      'ink-2': ['#495a4d', '#b3c1b4'],
      'ink-3': ['#5f6f63', '#8b998c'],
      line: ['#dce4d4', '#2b352c'],
      accent: ['#2d6644', '#8fca9f'],
      'accent-ink': ['#ffffff', '#0e2015'],
      'accent-soft': ['#e0ede2', '#1e3125'],
      wrong: ['#9c2f47', '#f09aac'],
      midway: ['#4e7a5c', '#7fae8c'],
      's-weak': ['#de96a5', '#9e485c'],
      's-shaky': ['#dbe8d1', '#3a4939'],
      's-good': ['#86b393', '#4c895e'],
      's-strong': ['#2d6644', '#a5dab3'],
      lilac: ['#e2eedd', '#1f3022'],
      'lilac-ink': ['#2c6339', '#a5d6a8'],
      iris: ['#e1ebe9', '#1c2b2a'],
      'iris-ink': ['#2f5a55', '#a6d2cb'],
      orchid: ['#efebd9', '#2c2a1c'],
      'orchid-ink': ['#63541f', '#dccf9a'],
      rose: ['#f7e1e5', '#3a1f26'],
      'rose-ink': ['#9a2e46', '#f3a5b5'],
    },
  },

  /* Olive leaves, silver undersides and warm stone. */
  olive: {
    id: 'olive',
    scrim: 'rgb(20 22 14 / 0.45)',
    colors: {
      paper: ['#f5f4ef', '#161712'],
      surface: ['#fdfcf8', '#1e1f18'],
      clay: ['#ecece0', '#27281e'],
      'clay-edge': ['#767c48', '#aeb47c'],
      ink: ['#24281b', '#eeeee6'],
      'ink-2': ['#525747', '#bfc0b1'],
      'ink-3': ['#646958', '#979989'],
      line: ['#e0dfd2', '#33352a'],
      accent: ['#525d27', '#c0ca88'],
      'accent-ink': ['#ffffff', '#1c200f'],
      'accent-soft': ['#e8ead6', '#2b2f1c'],
      wrong: ['#a2364d', '#f19fb0'],
      midway: ['#6a7340', '#a2ab6d'],
      's-weak': ['#e19aa9', '#a24c62'],
      's-shaky': ['#e3e3cd', '#3d3f2c'],
      's-good': ['#a5ac76', '#7a8446'],
      's-strong': ['#525d27', '#d2db9f'],
      lilac: ['#e7ead4', '#2a2f1a'],
      'lilac-ink': ['#4b561f', '#c8d290'],
      iris: ['#e3e9e6', '#222a28'],
      'iris-ink': ['#3c534d', '#b2cbc4'],
      orchid: ['#eee5d4', '#2f2818'],
      'orchid-ink': ['#6f4f27', '#dfc28f'],
      rose: ['#f6e2e5', '#3a2027'],
      'rose-ink': ['#9e3249', '#f2a6b6'],
    },
  },
}

export function isPaletteId(v: unknown): v is PaletteId {
  return typeof v === 'string' && (PALETTE_IDS as readonly string[]).includes(v)
}

/** Where the palette is kept for the first paint, before settings load. */
export const PALETTE_KEY = 'murajaah:palette'

/** Paints the palette on the page: one CSS variable per colour, light and dark. */
export function applyPalette(id: PaletteId, root: HTMLElement = document.documentElement) {
  const p = PALETTES[id]
  for (const name of COLOR_VARS) {
    const [light, dark] = p.colors[name]
    root.style.setProperty(`--${name}`, `light-dark(${light}, ${dark})`)
  }
  root.style.setProperty('--scrim', p.scrim)
  root.dataset.palette = id
  const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
  metas.forEach((m) => {
    const dark = (m.getAttribute('media') ?? '').includes('dark')
    m.content = p.colors.paper[dark ? 1 : 0]
  })
  try {
    localStorage.setItem(PALETTE_KEY, id)
  } catch {
    // Storage can be unavailable (private modes); the palette still applies.
  }
}

/** The palette saved on this device, for the first paint. */
export function savedPalette(): PaletteId {
  try {
    const v = localStorage.getItem(PALETTE_KEY)
    return isPaletteId(v) ? v : DEFAULT_PALETTE
  } catch {
    return DEFAULT_PALETTE
  }
}

/* ---------- Contrast (WCAG 2) ---------- */

function channel(c: number): number {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16)
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
}

export function contrast(a: string, b: string): number {
  const x = luminance(a)
  const y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
