/**
 * Answers packed many to a row, so the free database plan holds far more.
 *
 * One answer was one database row of about 200 bytes with its indexes; packed,
 * it is one line of about 25 characters:
 *
 *     1
 *     ayah:2:255 p lqx3k9a1
 *     open:107 m lqx3kb2f
 *
 * The first line is the format version. Each answer line is the item, its
 * grade (m missed, h hesitated, p perfect) and the time in milliseconds,
 * base 36. The mode is the item's prefix, and the answer's id is worked out
 * from the item and the time, so every device gives the same answer the same
 * id and merging stays a plain set union.
 */
import { isItemId, MODES, type Mode } from './items'
import type { Grade3, Review } from './srs'

export const PACK_VERSION = '1'
/** Answers per row. A full row is about 13 kB, well under the server's limit. */
export const PACK_SIZE = 500

const LETTER: Record<Grade3, string> = { missed: 'm', hesitated: 'h', perfect: 'p' }
const GRADE: Record<string, Grade3> = { m: 'missed', h: 'hesitated', p: 'perfect' }

/** A 128-bit hash (cyrb128), enough to tell answers apart. */
function hash128(text: string): [number, number, number, number] {
  let h1 = 1779033703
  let h2 = 3144134277
  let h3 = 1013904242
  let h4 = 2773480762
  for (let i = 0; i < text.length; i++) {
    const k = text.charCodeAt(i)
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067)
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233)
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213)
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179)
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067)
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233)
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213)
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179)
  h1 ^= h2 ^ h3 ^ h4
  h2 ^= h1
  h3 ^= h1
  h4 ^= h1
  return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0]
}

/** A UUID-shaped id (version 8, "custom") made from text, the same on every device. */
export function idFrom(text: string): string {
  const hex = hash128(text)
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('')
  const variant = ((Number.parseInt(hex[16]!, 16) & 0x3) | 0x8).toString(16)
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-8${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20, 32)}`
}

/** The id of an answer: the same item answered at the same moment is the same answer. */
export function answerId(itemId: string, at: number): string {
  return idFrom(`${itemId}@${at}`)
}

export function packAnswers(reviews: readonly Review[]): string {
  const lines = reviews.map((r) => `${r.itemId} ${LETTER[r.grade]} ${r.at.toString(36)}`)
  return [PACK_VERSION, ...lines].join('\n')
}

/** The answers in a packed row; lines it can't read are skipped. */
export function unpackAnswers(text: string): Review[] {
  const lines = text.split('\n')
  if (lines[0] !== PACK_VERSION) return []
  const out: Review[] = []
  for (const line of lines.slice(1)) {
    const [itemId, letter, time, extra] = line.split(' ')
    if (extra !== undefined || !itemId || !letter || !time) continue
    const grade = GRADE[letter]
    const at = Number.parseInt(time, 36)
    const mode = itemId.split(':')[0] as Mode
    if (!grade || !isItemId(itemId) || !MODES.includes(mode) || !(at > 0) || !/^[0-9a-z]{1,11}$/.test(time)) continue
    out.push({ id: answerId(itemId, at), itemId, grade, mode, at, synced: 1 })
  }
  return out
}

/** The row's id, from its contents, so sending the same answers twice stores them once. */
export function packId(packed: string): string {
  return idFrom(`pack@${packed}`)
}
