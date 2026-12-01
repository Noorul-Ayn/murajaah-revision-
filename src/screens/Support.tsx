import { Link } from 'react-router'
import { useI18n } from '../i18n/I18n'
import { HeartIcon } from '../components/Icons'
import { reportUrl } from '../lib/report'
import { LEDGER, monthlyTotal, SUPPORT_URL, type Cost } from '../lib/support'

/**
 * Voluntary support, said plainly: what Murajaah promises, what support pays
 * for, and what running it costs. Reached only from Settings → About; the app
 * never asks for support anywhere else.
 */
export function Support() {
  const i18n = useI18n()
  const { t, lang } = i18n
  const locale = lang === 'ar' ? 'ar-EG' : 'en'
  const money = (n: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: LEDGER.currency,
      maximumFractionDigits: Number.isInteger(n) ? 0 : 2,
    }).format(n)
  const month = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${LEDGER.updated}-01T00:00:00Z`),
  )
  const name = (c: Cost) => (lang === 'ar' ? c.ar : c.en)
  const report = reportUrl('Problem: ')

  return (
    <article className="stack prose">
      <header className="support-head">
        <span className="support-head__icon">
          <HeartIcon />
        </span>
        <h1>{t.support.title}</h1>
        <p className="support-head__tagline">{t.support.tagline}</p>
        {SUPPORT_URL ? (
          <a className="btn btn--primary btn--large" href={SUPPORT_URL} target="_blank" rel="noreferrer">
            {t.support.button}
          </a>
        ) : (
          <p className="muted small">{t.support.notOpen}</p>
        )}
      </header>

      <section className="section" aria-labelledby="promises-h">
        <h2 id="promises-h">{t.support.promisesTitle}</h2>
        <ul className="promises">
          {t.support.promises.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="uses-h">
        <h2 id="uses-h">{t.support.usesTitle}</h2>
        <ul className="features">
          {t.support.uses.map((u) => (
            <li key={u.h}>
              <h3>{u.h}</h3>
              <p className="muted small">{u.p}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="costs-h">
        <h2 id="costs-h">{t.support.costsTitle}</h2>
        <p className="muted small">{t.support.costsIntro(month)}</p>
        <table className="ledger">
          <tbody>
            {LEDGER.costs.map((c) => (
              <tr key={c.en}>
                <th scope="row">{name(c)}</th>
                <td>{c.monthly === 0 ? t.support.free : money(c.monthly)}</td>
              </tr>
            ))}
            <tr className="ledger__total">
              <th scope="row">{t.support.total}</th>
              <td>{money(monthlyTotal(LEDGER.costs))}</td>
            </tr>
            <tr>
              <th scope="row">{t.support.received}</th>
              <td>{LEDGER.received === null ? t.support.notOpenShort : money(LEDGER.received)}</td>
            </tr>
          </tbody>
        </table>
        {LEDGER.upcoming.length > 0 && (
          <>
            <h3>{t.support.upcomingTitle}</h3>
            <table className="ledger">
              <tbody>
                {LEDGER.upcoming.map((c) => (
                  <tr key={c.en}>
                    <th scope="row">{name(c)}</th>
                    <td>{t.support.perMonth(money(c.monthly))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
        <p className="muted small">{t.support.legal}</p>
      </section>

      <section className="section" aria-labelledby="other-h">
        <h2 id="other-h">{t.support.otherTitle}</h2>
        <ul className="promises">
          {t.support.other.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        {report && (
          <p>
            <a href={report} target="_blank" rel="noreferrer">
              {t.settings.report}
            </a>
          </p>
        )}
      </section>

      <Link to="/settings#about" className="btn btn--block">
        {t.support.back}
      </Link>
    </article>
  )
}
