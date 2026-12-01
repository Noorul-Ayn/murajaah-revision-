/**
 * Voluntary support. Murajaah is free, with no ads and nothing locked; people
 * who want to can help pay for running it. The support link comes from the
 * build (VITE_SUPPORT_URL); the costs shown on the Support page come from
 * src/data/support.json, which is updated by hand, so its history is public
 * in the repository.
 */
import data from '../data/support.json'

export const SUPPORT_PATH = '/support'

/** The link only if it is a well-formed https address; anything else is ignored. */
export function safeHttpsUrl(value: string | undefined): string | null {
  if (!value) return null
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

/** Where the Support button leads, or null while contributions aren't open. */
export const SUPPORT_URL = safeHttpsUrl(import.meta.env.VITE_SUPPORT_URL as string | undefined)

export interface Cost {
  en: string
  ar: string
  /** In the ledger's currency, per month. 0 means free. */
  monthly: number
}

export interface Ledger {
  /** The month the figures were last checked, as YYYY-MM. */
  updated: string
  /** ISO 4217 code, e.g. USD. */
  currency: string
  costs: Cost[]
  /** Contributions received last month, or null while contributions aren't open. */
  received: number | null
  upcoming: Cost[]
}

/** Problems with a ledger, in plain words; empty when it's fine to show. */
export function ledgerProblems(value: unknown): string[] {
  const out: string[] = []
  const l = value as Partial<Ledger> | null
  if (!l || typeof l !== 'object') return ['not an object']
  if (typeof l.updated !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(l.updated)) out.push('updated must be YYYY-MM')
  if (typeof l.currency !== 'string' || !/^[A-Z]{3}$/.test(l.currency)) out.push('currency must be a code like USD')
  const checkList = (name: string, list: unknown) => {
    if (!Array.isArray(list)) return out.push(`${name} must be a list`)
    list.forEach((c: Partial<Cost>, i) => {
      if (typeof c?.en !== 'string' || !c.en.trim()) out.push(`${name}[${i}].en is missing`)
      if (typeof c?.ar !== 'string' || !c.ar.trim()) out.push(`${name}[${i}].ar is missing`)
      if (typeof c?.monthly !== 'number' || !(c.monthly >= 0)) out.push(`${name}[${i}].monthly must be 0 or more`)
    })
  }
  checkList('costs', l.costs)
  checkList('upcoming', l.upcoming)
  if (l.received !== null && !(typeof l.received === 'number' && l.received >= 0)) {
    out.push('received must be null or 0 or more')
  }
  return out
}

export const LEDGER = data as Ledger

export function monthlyTotal(costs: readonly Cost[]): number {
  return costs.reduce((sum, c) => sum + c.monthly, 0)
}
