import { describe, expect, it } from 'vitest'
import { BACKUP_DAYS, BACKUP_MIN_ANSWERS, backupDue } from '../src/lib/safety'

const DAY = 864e5
const now = Date.UTC(2026, 11, 1)
const base = {
  signedIn: false,
  answers: 200,
  firstAnswerAt: now - 40 * DAY,
  lastBackup: null,
  snoozedUntil: null,
  now,
}

describe('backup suggestion', () => {
  it('comes a month after the first answer when there has been no backup', () => {
    expect(backupDue(base)).toBe(true)
    expect(backupDue({ ...base, firstAnswerAt: now - (BACKUP_DAYS - 1) * DAY })).toBe(false)
  })

  it('waits a month after each backup', () => {
    expect(backupDue({ ...base, lastBackup: now - 10 * DAY })).toBe(false)
    expect(backupDue({ ...base, lastBackup: now - BACKUP_DAYS * DAY })).toBe(true)
  })

  it('stays quiet after "Not now" until the snooze ends', () => {
    expect(backupDue({ ...base, snoozedUntil: now + DAY })).toBe(false)
    expect(backupDue({ ...base, snoozedUntil: now - DAY })).toBe(true)
  })

  it('never shows for someone signed in, or with too little to lose', () => {
    expect(backupDue({ ...base, signedIn: true })).toBe(false)
    expect(backupDue({ ...base, answers: BACKUP_MIN_ANSWERS - 1 })).toBe(false)
    expect(backupDue({ ...base, answers: 0, firstAnswerAt: null })).toBe(false)
  })
})
