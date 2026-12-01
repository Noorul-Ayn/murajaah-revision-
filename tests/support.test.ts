import { describe, expect, it } from 'vitest'
import data from '../src/data/support.json'
import { ledgerProblems, monthlyTotal, safeHttpsUrl } from '../src/lib/support'

describe('support link', () => {
  it('accepts only well-formed https addresses', () => {
    expect(safeHttpsUrl('https://example.org/give')).toBe('https://example.org/give')
    expect(safeHttpsUrl('  https://example.org/give  ')).toBe('https://example.org/give')
    expect(safeHttpsUrl('http://example.org/give')).toBeNull()
    expect(safeHttpsUrl('javascript:alert(1)')).toBeNull()
    expect(safeHttpsUrl('not a url')).toBeNull()
    expect(safeHttpsUrl('')).toBeNull()
    expect(safeHttpsUrl(undefined)).toBeNull()
  })
})

describe('running costs file', () => {
  it('is valid, so the Support page can show it', () => {
    expect(ledgerProblems(data)).toEqual([])
  })

  it('has a currency the browser can format', () => {
    expect(() => new Intl.NumberFormat('en', { style: 'currency', currency: data.currency }).format(1)).not.toThrow()
  })

  it('reports mistakes in plain words', () => {
    expect(
      ledgerProblems({
        updated: '2026-13',
        currency: 'usd',
        costs: [{ en: 'Hosting', ar: '', monthly: -1 }],
        received: 'lots',
        upcoming: [],
      }),
    ).toEqual([
      'updated must be YYYY-MM',
      'currency must be a code like USD',
      'costs[0].ar is missing',
      'costs[0].monthly must be 0 or more',
      'received must be null or 0 or more',
    ])
    expect(ledgerProblems(null)).toEqual(['not an object'])
  })

  it('adds up the monthly costs', () => {
    expect(monthlyTotal([])).toBe(0)
    expect(
      monthlyTotal([
        { en: 'a', ar: 'أ', monthly: 25 },
        { en: 'b', ar: 'ب', monthly: 1.5 },
      ]),
    ).toBe(26.5)
  })
})
