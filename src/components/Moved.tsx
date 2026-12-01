import { useI18n } from '../i18n/I18n'
import { downloadBackup } from '../lib/safety'
import { MOVED_TO } from '../lib/url'

/**
 * Shown only on an old address after the app has moved. Browsers keep each
 * address's data apart, so progress doesn't follow on its own: this says how
 * to take it along.
 */
export function Moved() {
  const { t } = useI18n()
  if (!MOVED_TO) return null
  const host = new URL(MOVED_TO).host
  return (
    <aside className="moved panel" role="status">
      <p>
        <strong>{t.moved.title}</strong> <a href={MOVED_TO}>{host}</a>
      </p>
      <p className="muted small">{t.moved.body}</p>
      <div className="row" style={{ justifyContent: 'flex-start' }}>
        <button type="button" className="btn btn--primary" onClick={() => void downloadBackup()}>
          {t.settings.exportBtn}
        </button>
        <a className="btn" href={MOVED_TO}>
          {t.moved.open}
        </a>
      </div>
    </aside>
  )
}
