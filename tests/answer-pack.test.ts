import { describe, expect, it } from 'vitest'
import { answerId, packAnswers, packId, unpackAnswers, PACK_SIZE } from '../src/lib/answerPack'
import type { Review } from '../src/lib/srs'

const r = (itemId: string, grade: Review['grade'], at: number): Review => ({
  id: answerId(itemId, at),
  itemId,
  grade,
  mode: itemId.split(':')[0] as Review['mode'],
  at,
  synced: 1,
})

describe('packed answers', () => {
  it('round-trip every mode and grade exactly', () => {
    const list = [
      r('ayah:2:255', 'perfect', Date.UTC(2026, 11, 1, 5, 30, 12, 345)),
      r('open:107', 'missed', Date.UTC(2026, 11, 1, 5, 31)),
      r('name:1', 'hesitated', 1),
      r('link:240', 'perfect', Date.UTC(2099, 0, 1)),
      r('place:114:6', 'missed', 1_700_000_000_000),
      r('meaning:112:1', 'hesitated', 1_700_000_000_001),
      r('pair:26:123:26:141', 'perfect', 1_700_000_000_002),
    ]
    const packed = packAnswers(list)
    expect(packed.split('\n')[0]).toBe('1')
    expect(unpackAnswers(packed)).toEqual(list)
  })

  it('give an answer the same id on every device', () => {
    const id = answerId('ayah:2:255', 1_700_000_000_000)
    expect(id).toBe(answerId('ayah:2:255', 1_700_000_000_000))
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    expect(answerId('ayah:2:255', 1_700_000_000_001)).not.toBe(id)
    expect(answerId('ayah:2:256', 1_700_000_000_000)).not.toBe(id)
    expect(packId('1\nopen:1 p 1')).not.toBe(packId('1\nopen:1 p 2'))
  })

  it('never give two answers in a year of heavy use the same id', () => {
    const ids = new Set<string>()
    const start = Date.UTC(2026, 0, 1)
    for (let i = 0; i < 50_000; i++) ids.add(answerId(`ayah:${1 + (i % 114)}:${1 + (i % 286)}`, start + i * 37_000))
    expect(ids.size).toBe(50_000)
  })

  it('skip lines they cannot read, and unknown versions entirely', () => {
    const good = 'ayah:2:255 p rs'
    expect(
      unpackAnswers(
        `1\n${good}\nayah:2:999999 p rs\ntafsir:2:255 p rs\nayah:2:255 x rs\nayah:2:255 p\n\nayah:2:255 p rs extra`,
      ),
    ).toHaveLength(1)
    expect(unpackAnswers(`2\n${good}`)).toEqual([])
    expect(unpackAnswers('')).toEqual([])
  })

  it('fit a full row well under the server’s limit', () => {
    const full = Array.from({ length: PACK_SIZE }, (_, i) =>
      r('pair:26:123:26:141', 'hesitated', Date.UTC(2099, 0, 1) + i),
    )
    expect(packAnswers(full).length).toBeLessThan(60_000 / 3)
  })
})
