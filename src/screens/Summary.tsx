import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useApp } from '../app/AppContext'
import { useI18n } from '../i18n/I18n'
import { verseLabel } from '../i18n/labels'
import { parseItem, itemAyahIndex, type ItemId } from '../lib/items'
import type { Grade3 } from '../lib/srs'
import { openingText } from '../lib/text'
import { StarIcon } from '../components/Art'
import { askToKeepOnce } from '../lib/safety'
import type { QuizRequest } from './Quiz'

export interface Result {
  itemId: ItemId
  grade: Grade3
}

export function Summary({ results }: { results: Result[] }) {
  const { quran } = useApp()
  const i18n = useI18n()
  const { t, num } = i18n
  const navigate = useNavigate()

  // After the first finished session there is something worth keeping: ask the browser to keep it.
  useEffect(() => {
    void askToKeepOnce()
  }, [])

  // An item needs review if any answer to it this session wasn't perfect.
  const worst = new Map<ItemId, Grade3>()
  const rank = { missed: 0, hesitated: 1, perfect: 2 }
  for (const r of results) {
    const w = worst.get(r.itemId)
    if (!w || rank[r.grade] < rank[w]) worst.set(r.itemId, r.grade)
  }
  const count = (g: Grade3) => results.filter((r) => r.grade === g).length
  const toReview = [...worst.entries()].filter(([, g]) => g !== 'perfect').map(([id]) => id)

  const describe = (id: ItemId) => {
    const p = parseItem(id)
    if (!p) return { label: id, index: 0 }
    if (!('quarter' in p)) {
      const index = itemAyahIndex(quran, id)!
      const label = verseLabel(i18n, quran, index)
      return { label: p.mode === 'ayah' ? label : `${label}${t.sep}${t.modes[p.mode].title}`, index }
    }
    const index = quran.quarterStart(p.quarter)
    return { label: `${i18n.quarterLabel(p.quarter)}${t.sep}${t.modes[p.mode].title}`, index }
  }

  const again = () => {
    const first = parseItem(toReview[0]!)
    const request: QuizRequest = { mode: first?.mode ?? 'ayah', itemIds: toReview }
    navigate('/quiz', { state: request })
  }

  // Up to three stars, from the share of perfect answers.
  const share = results.length ? count('perfect') / results.length : 0
  const stars = !results.length ? 0 : share >= 0.9 ? 3 : share >= 0.6 ? 2 : 1

  return (
    <div className="stack">
      <div className="section" style={{ textAlign: 'center', alignItems: 'center' }}>
        {stars > 0 && (
          <div className="stars" role="img" aria-label={t.summary.starsLabel(num(stars))}>
            {[1, 2, 3].map((k) => (
              <span key={k} className={k <= stars ? 'star--on' : 'star--off'}>
                <StarIcon filled={k <= stars} />
              </span>
            ))}
          </div>
        )}
        <h1 tabIndex={-1} ref={(el) => el?.focus()} style={{ outline: 'none' }}>
          {stars ? t.summary.cheer[stars as 1 | 2 | 3] : t.summary.title}
        </h1>
        {stars > 0 && <p className="muted">{t.summary.title}</p>}
        <p className="visually-hidden">
          {t.summary.counts(num(count('perfect')), num(count('hesitated')), num(count('missed')))}
        </p>
      </div>

      <div className="tally" aria-hidden="true">
        <div className="t-perfect">
          <strong>{num(count('perfect'))}</strong>
          {t.quiz.grades.perfect}
        </div>
        <div className="t-hesitated">
          <strong>{num(count('hesitated'))}</strong>
          {t.quiz.grades.hesitated}
        </div>
        <div className="t-missed">
          <strong>{num(count('missed'))}</strong>
          {t.quiz.grades.missed}
        </div>
      </div>

      {toReview.length > 0 ? (
        <section className="section" aria-labelledby="review-h">
          <h2 id="review-h">{t.summary.toReview}</h2>
          <ul className="review-list">
            {toReview.map((id) => {
              const { label, index } = describe(id)
              return (
                <li key={id}>
                  <span className="quran" lang="ar" dir="rtl" translate="no">
                    {openingText(quran.text(index), 5)}
                  </span>
                  <span className="muted small">{label}</span>
                </li>
              )
            })}
          </ul>
          <button type="button" className="btn btn--primary btn--large btn--block" onClick={again}>
            {t.summary.again}
          </button>
        </section>
      ) : (
        <p>{t.summary.clean}</p>
      )}

      <button type="button" className="btn btn--block" onClick={() => navigate('/practice')}>
        {t.summary.back}
      </button>
    </div>
  )
}
