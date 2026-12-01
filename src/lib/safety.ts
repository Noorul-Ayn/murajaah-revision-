/**
 * Keeping on-device progress safe. Without an account, answers live only in
 * this browser's storage, which a browser may clear: when the device runs low
 * on space, or, in Safari on iPhone and iPad, when a website hasn't been
 * opened for seven days (apps added to the Home Screen are exempt).
 *
 * So the app asks the browser to keep its storage, says plainly what the
 * browser decided, and, at most once a month, suggests a backup file to
 * people who aren't signed in.
 */
import { exportBackup, getKv, setKv } from '../storage/db'

const DAY = 864e5
/** Days between backup suggestions. */
export const BACKUP_DAYS = 30
/** Too few answers to be worth a reminder yet. */
export const BACKUP_MIN_ANSWERS = 50

/** Whether the browser has agreed to keep this site's storage; null if it can't say. */
export async function isPersisted(): Promise<boolean | null> {
  try {
    return typeof navigator !== 'undefined' && navigator.storage?.persisted ? await navigator.storage.persisted() : null
  } catch {
    return null
  }
}

/** Asks the browser to keep this site's storage. Some browsers decide silently; Firefox asks the person. */
export async function askToKeep(): Promise<boolean | null> {
  try {
    return typeof navigator !== 'undefined' && navigator.storage?.persist ? await navigator.storage.persist() : null
  } catch {
    return null
  }
}

/** Asks once, after the first finished session, when there is something worth keeping. */
export async function askToKeepOnce(): Promise<void> {
  if (await getKv('persistAsked')) return
  await setKv('persistAsked', Date.now())
  if ((await isPersisted()) === false) await askToKeep()
}

export interface BackupState {
  lastBackup: number | null
  snoozedUntil: number | null
}

export async function getBackupState(): Promise<BackupState> {
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
  return { lastBackup: n(await getKv('lastBackup')), snoozedUntil: n(await getKv('backupSnoozedUntil')) }
}

/** "Not now": no suggestion for another month. */
export async function snoozeBackup(now = Date.now()): Promise<void> {
  await setKv('backupSnoozedUntil', now + BACKUP_DAYS * DAY)
}

/** Whether Home should suggest a backup today. */
export function backupDue(o: {
  signedIn: boolean
  answers: number
  firstAnswerAt: number | null
  lastBackup: number | null
  snoozedUntil: number | null
  now: number
}): boolean {
  if (o.signedIn || o.answers < BACKUP_MIN_ANSWERS || o.firstAnswerAt === null) return false
  if (o.snoozedUntil !== null && o.now < o.snoozedUntil) return false
  return o.now - (o.lastBackup ?? o.firstAnswerAt) >= BACKUP_DAYS * DAY
}

/** Saves a backup file of everything on this device and remembers when. */
export async function downloadBackup(): Promise<void> {
  const backup = await exportBackup()
  const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `murajaah-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  await setKv('lastBackup', Date.now())
}
