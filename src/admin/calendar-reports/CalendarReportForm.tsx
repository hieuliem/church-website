'use client'

import { useMemo, useState } from 'react'

type DatePreset = 'custom' | 'month' | 'next-twelve-months' | 'year'

function getDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getPresetRange(preset: DatePreset): { from: string; to: string } {
  const today = new Date()

  if (preset === 'month') {
    return {
      from: getDateKey(new Date(today.getFullYear(), today.getMonth(), 1)),
      to: getDateKey(new Date(today.getFullYear(), today.getMonth() + 1, 0)),
    }
  }

  if (preset === 'next-twelve-months') {
    const end = new Date(today)
    end.setFullYear(end.getFullYear() + 1)
    return { from: getDateKey(today), to: getDateKey(end) }
  }

  return {
    from: `${today.getFullYear()}-01-01`,
    to: `${today.getFullYear()}-12-31`,
  }
}

export function CalendarReportForm() {
  const initialRange = getPresetRange('year')
  const [preset, setPreset] = useState<DatePreset>('year')
  const [from, setFrom] = useState(initialRange.from)
  const [to, setTo] = useState(initialRange.to)
  const [includeDrafts, setIncludeDrafts] = useState(false)

  const validationMessage = useMemo(() => {
    if (!from || !to) return 'Choose both a start and end date.'
    if (from > to) return 'The end date must follow the start date.'

    const rangeDays = Math.round(
      (new Date(`${to}T12:00:00Z`).getTime() - new Date(`${from}T12:00:00Z`).getTime()) /
        86_400_000,
    )
    if (rangeDays > 1_096) return 'Choose a reporting period of three years or less.'
    return null
  }, [from, to])

  function choosePreset(nextPreset: DatePreset) {
    setPreset(nextPreset)
    if (nextPreset === 'custom') return

    const range = getPresetRange(nextPreset)
    setFrom(range.from)
    setTo(range.to)
  }

  function getDownloadURL(format: 'pdf' | 'xlsx') {
    const query = new URLSearchParams({ format, from, to })
    if (includeDrafts) query.set('includeDrafts', 'true')
    return `/api/calendar-report?${query.toString()}`
  }

  return (
    <section className="calendar-report-form" aria-labelledby="calendar-report-form-title">
      <div className="calendar-report-form__period">
        <div>
          <p className="calendar-report-form__section-label">REPORTING PERIOD</p>
          <h2 id="calendar-report-form-title">Choose the season you want to share</h2>
          <p>
            Start with a familiar period or set exact dates for a council meeting, ministry plan, or
            annual review.
          </p>
        </div>

        <fieldset className="calendar-report-form__presets">
          <legend>Quick period</legend>
          {[
            ['month', 'This month'],
            ['year', 'This calendar year'],
            ['next-twelve-months', 'Next 12 months'],
            ['custom', 'Custom period'],
          ].map(([value, label]) => (
            <label key={value}>
              <input
                checked={preset === value}
                name="calendar-report-period"
                onChange={() => choosePreset(value as DatePreset)}
                type="radio"
              />
              {label}
            </label>
          ))}
        </fieldset>

        <div className="calendar-report-form__dates">
          <label htmlFor="calendar-report-from">
            Start date
            <input
              id="calendar-report-from"
              onChange={(event) => {
                setFrom(event.target.value)
                setPreset('custom')
              }}
              type="date"
              value={from}
            />
          </label>
          <label htmlFor="calendar-report-to">
            End date
            <input
              id="calendar-report-to"
              onChange={(event) => {
                setTo(event.target.value)
                setPreset('custom')
              }}
              type="date"
              value={to}
            />
          </label>
        </div>

        <label className="calendar-report-form__drafts">
          <input
            checked={includeDrafts}
            onChange={(event) => setIncludeDrafts(event.target.checked)}
            type="checkbox"
          />
          <span>
            <strong>Include planning drafts</strong>
            <small>Leave this off for a Pastor or Pastoral Council report.</small>
          </span>
        </label>

        {validationMessage ? (
          <p className="calendar-report-form__validation" role="alert">
            {validationMessage}
          </p>
        ) : null}
      </div>

      <aside className="calendar-report-form__outputs" aria-label="Available report formats">
        <p className="calendar-report-form__section-label">ONE REPORT, TWO PURPOSES</p>
        <h2>Ready for planning and conversation</h2>

        <article>
          <div>
            <span aria-hidden="true">XLSX</span>
            <div>
              <h3>Excel Planning Workbook</h3>
              <p>
                Overview, song sets, parish activities, and liturgical resources in four sheets.
              </p>
            </div>
          </div>
          <a
            aria-disabled={Boolean(validationMessage)}
            className={validationMessage ? 'is-disabled' : ''}
            href={validationMessage ? undefined : getDownloadURL('xlsx')}
          >
            Download Excel
          </a>
        </article>

        <article>
          <div>
            <span aria-hidden="true">PDF</span>
            <div>
              <h3>Pastoral Council Report</h3>
              <p>A concise, printable date-by-date presentation with Vietnamese typography.</p>
            </div>
          </div>
          <a
            aria-disabled={Boolean(validationMessage)}
            className={validationMessage ? 'is-disabled' : ''}
            href={validationMessage ? undefined : getDownloadURL('pdf')}
          >
            Download PDF
          </a>
        </article>

        <div className="calendar-report-form__contents">
          <h3>Included in both formats</h3>
          <ul>
            <li>Vietnamese and English celebration titles</li>
            <li>Our five-song parish sequence and PDF</li>
            <li>Parish activities, times, ministries, and locations</li>
            <li>Readings, suggested songs, and preparation notes</li>
            <li>Missing song-set count for follow-up</li>
          </ul>
        </div>
      </aside>
    </section>
  )
}
