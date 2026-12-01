import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { COLOR_VARS, PALETTE_IDS, PALETTES, contrast, type ColorVar } from '../src/lib/palettes'

/*
 * Every palette is checked in light and dark: eight combinations. The rules
 * protect reading the Qur'an first, then make sure every state (a slip, a
 * difference between similar ayahs, the ayah being recited) can still be told
 * apart from plain text.
 */

const MODES = [
  ['light', 0],
  ['dark', 1],
] as const

const rgb = (hex: string) => {
  const n = Number.parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const
}
const hex = (c: readonly number[]) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')

/** color-mix(in srgb, fg pct%, transparent) laid over bg. */
const over = (fg: string, pct: number, bg: string) => {
  const f = rgb(fg)
  const b = rgb(bg)
  return hex(f.map((v, i) => v * pct + b[i]! * (1 - pct)))
}

function lab(h: string) {
  const lin = rgb(h).map((v) => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  const [r, g, b] = lin as [number, number, number]
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b
  const z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))] as const
}

/** How different two colours look (CIE76); about 2 is barely visible, 20+ is clearly different. */
const deltaE = (a: string, b: string) => {
  const p = lab(a)
  const q = lab(b)
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
}

function hue(h: string) {
  const [r, g, b] = rgb(h).map((v) => v / 255) as [number, number, number]
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  if (max === min) return 0
  const d = max - min
  const raw = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return (raw * 60 + 360) % 360
}
const isRoseRed = (h: string) => {
  const x = hue(h)
  return x >= 320 || x <= 12
}

const combos = PALETTE_IDS.flatMap((id) => MODES.map(([mode, m]) => ({ id, mode, c: colorsOf(id, m) })))
function colorsOf(id: (typeof PALETTE_IDS)[number], m: 0 | 1) {
  const out = {} as Record<ColorVar, string>
  for (const k of COLOR_VARS) out[k] = PALETTES[id].colors[k][m]
  return out
}

describe('palettes', () => {
  it('define every colour, light and dark, as #rrggbb', () => {
    for (const id of PALETTE_IDS) {
      for (const k of COLOR_VARS) {
        for (const v of PALETTES[id].colors[k]) expect(v, `${id} ${k}`).toMatch(/^#[0-9a-f]{6}$/)
      }
    }
  })

  it('Amethyst matches the colours global.css paints before any script runs', () => {
    const css = readFileSync('src/styles/global.css', 'utf8')
    for (const k of COLOR_VARS) {
      const m = css.match(new RegExp(`\\n  --${k}: light-dark\\((#[0-9a-f]{6}), (#[0-9a-f]{6})\\);`))
      expect(m, `--${k} in :root`).not.toBeNull()
      expect([m![1], m![2]], `--${k}`).toEqual([...PALETTES.amethyst.colors[k]])
    }
    expect(css).toContain(`--scrim: ${PALETTES.amethyst.scrim};`)
  })

  describe.each(combos)('$id, $mode', ({ c }) => {
    const atLeast = (fg: string, bg: string, min: number, what: string) =>
      expect(Number(contrast(fg, bg).toFixed(2)), what).toBeGreaterThanOrEqual(min)

    it('keeps the Qur’an and all text readable', () => {
      for (const bg of ['paper', 'surface', 'clay'] as const) {
        atLeast(c.ink, c[bg], 7, `ink on ${bg}`)
        atLeast(c['ink-2'], c[bg], 4.5, `ink-2 on ${bg}`)
        atLeast(c['ink-3'], c[bg], 4.5, `ink-3 on ${bg}`)
      }
      for (const t of ['lilac', 'iris', 'orchid', 'rose'] as const) {
        atLeast(c[`${t}-ink`], c[t], 4.5, `${t}-ink on ${t}`)
      }
    })

    it('keeps buttons, links and mistakes readable', () => {
      for (const bg of ['paper', 'surface', 'accent-soft', 'lilac'] as const)
        atLeast(c.accent, c[bg], 4.5, `accent on ${bg}`)
      atLeast(c['accent-ink'], c.accent, 4.5, 'text on a button')
      for (const bg of ['paper', 'surface', 'clay', 'rose'] as const) atLeast(c.wrong, c[bg], 4.5, `wrong on ${bg}`)
      atLeast(c.midway, c.paper, 3, 'hesitated count')
      atLeast(c['s-strong'], c.paper, 3, 'strong memory')
      atLeast(c['clay-edge'], c.clay, 3, 'ayah-end marks on the board')
    })

    it('keeps every state on the Qur’an text readable and distinct', () => {
      // A slip while reciting: rose-red words, and the current wrong word on a rose wash.
      atLeast(c.wrong, over(c.wrong, 0.12, c.clay), 4.5, 'wrong word on its wash')
      expect(deltaE(c.wrong, c.ink), 'a slipped word looks unlike plain text').toBeGreaterThanOrEqual(25)
      // Similar ayahs: the differing words.
      atLeast(c['orchid-ink'], over(c['orchid-ink'], 0.16, c.clay), 4.5, 'differing word on its stroke')
      expect(deltaE(c['orchid-ink'], c.ink), 'a differing word looks unlike plain text').toBeGreaterThanOrEqual(15)
      // The ayah being recited in the mushaf.
      const active = over(c.accent, 0.16, c.surface)
      atLeast(c.ink, active, 7, 'Qur’an text on the playing highlight')
      expect(deltaE(active, c.surface), 'the playing highlight is visible').toBeGreaterThanOrEqual(5)
    })

    it('keeps mistakes rose-red and never the main colour', () => {
      for (const k of ['wrong', 's-weak', 'rose-ink'] as const)
        expect(isRoseRed(c[k]), `${k} ${c[k]} hue ${hue(c[k])}`).toBe(true)
      expect(isRoseRed(c.accent), `accent ${c.accent}`).toBe(false)
      expect(deltaE(c.wrong, c.accent), 'mistakes look unlike correct answers').toBeGreaterThanOrEqual(25)
    })
  })
})
