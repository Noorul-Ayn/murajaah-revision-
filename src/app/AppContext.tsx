import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadQuran, type Quran } from '../lib/quran'
import { loadLayout, PageLayout, type LayoutData } from '../lib/layout'
import type { ItemId, Mode } from '../lib/items'
import type { Grade3, ItemState } from '../lib/srs'
import type { Settings } from '../lib/settings'
import { addReview, getAllStates, getSettings, putSettings } from '../storage/db'
import { I18nProvider } from '../i18n/I18n'
import { applyPalette } from '../lib/palettes'
import { answerId } from '../lib/answerPack'

export interface App {
  /** The Qur'an, with the page breaks of the user's mushaf print. */
  quran: Quran
  /** Where each ayah sits on the page in the user's mushaf print. */
  layout: PageLayout
  settings: Settings
  states: ReadonlyMap<ItemId, ItemState>
  /** Changes settings and stamps them so the newest copy wins when syncing. */
  updateSettings: (patch: Partial<Omit<Settings, 'updatedAt'>>) => void
  /** Applies settings that came from sync or a backup without re-stamping them. */
  replaceSettings: (settings: Settings) => void
  recordAnswer: (itemId: ItemId, grade: Grade3, mode: Mode) => Promise<ItemState>
  reloadProgress: () => Promise<void>
  /** Increments on every local change; the sync layer watches it. */
  changes: number
  /** Increments when runs or recordings change (locally or from sync). */
  recitations: number
  touchRecitations: (local?: boolean) => void
}

const AppContext = createContext<App | null>(null)

export function useApp(): App {
  const app = useContext(AppContext)
  if (!app) throw new Error('useApp outside AppProvider')
  return app
}

type Boot =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; quran: Quran; layout: LayoutData; settings: Settings; states: Map<ItemId, ItemState> }

function applyDocumentSettings(s: Settings) {
  const root = document.documentElement
  root.lang = s.lang
  root.dir = s.lang === 'ar' ? 'rtl' : 'ltr'
  root.dataset.theme = s.theme
  applyPalette(s.palette)
  root.dataset.textSize = s.textSize
  document.title = s.lang === 'ar' ? 'مراجعة' : 'Murajaah'
}

export function AppProvider({
  children,
  splash,
}: {
  children: ReactNode
  splash: (state: 'loading' | 'error') => ReactNode
}) {
  const [boot, setBoot] = useState<Boot>({ status: 'loading' })
  const [settings, setSettings] = useState<Settings | null>(null)
  const [states, setStates] = useState<Map<ItemId, ItemState>>(new Map())
  const [changes, setChanges] = useState(0)
  const [recitations, setRecitations] = useState(0)
  const touchRecitations = useCallback((local = false) => {
    setRecitations((n) => n + 1)
    if (local) setChanges((c) => c + 1)
  }, [])

  useEffect(() => {
    let cancelled = false
    getSettings()
      .then((s) => {
        if (cancelled) return
        applyDocumentSettings(s)
        setSettings(s)
        return Promise.all([loadQuran(), loadLayout(), getAllStates()]).then(([quran, layout, st]) => {
          if (cancelled) return
          setStates(st)
          setBoot({ status: 'ready', quran, layout, settings: s, states: st })
        })
      })
      .catch((err: unknown) => {
        console.error(err)
        if (!cancelled) setBoot({ status: 'error' })
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (settings) applyDocumentSettings(settings)
  }, [settings])

  const updateSettings = useCallback((patch: Partial<Omit<Settings, 'updatedAt'>>) => {
    setSettings((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...patch, updatedAt: Math.max(Date.now(), prev.updatedAt + 1) }
      void putSettings(next)
      return next
    })
    setChanges((c) => c + 1)
  }, [])

  const replaceSettings = useCallback((next: Settings) => {
    setSettings(next)
    void putSettings(next)
  }, [])

  const recordAnswer = useCallback(async (itemId: ItemId, grade: Grade3, mode: Mode) => {
    const at = Date.now()
    const state = await addReview({ id: answerId(itemId, at), itemId, grade, mode, at, synced: 0 })
    setStates((prev) => new Map(prev).set(itemId, state))
    setChanges((c) => c + 1)
    return state
  }, [])

  const reloadProgress = useCallback(async () => {
    setStates(await getAllStates())
  }, [])

  const print = settings?.mushaf ?? '1405'
  const layout = useMemo(
    () => (boot.status === 'ready' ? new PageLayout(boot.layout, print, boot.quran) : null),
    [boot, print],
  )

  const value = useMemo<App | null>(
    () =>
      boot.status === 'ready' && settings && layout
        ? {
            quran: layout.quran,
            layout,
            settings,
            states,
            updateSettings,
            replaceSettings,
            recordAnswer,
            reloadProgress,
            changes,
            recitations,
            touchRecitations,
          }
        : null,
    [
      boot,
      layout,
      settings,
      states,
      updateSettings,
      replaceSettings,
      recordAnswer,
      reloadProgress,
      changes,
      recitations,
      touchRecitations,
    ],
  )

  const lang = settings?.lang ?? (navigator.language.startsWith('ar') ? 'ar' : 'en')
  return (
    <I18nProvider lang={lang}>
      {value ? (
        <AppContext.Provider value={value}>{children}</AppContext.Provider>
      ) : (
        splash(boot.status === 'error' ? 'error' : 'loading')
      )}
    </I18nProvider>
  )
}
