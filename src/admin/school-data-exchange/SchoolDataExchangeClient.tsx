'use client'

import { toast } from '@payloadcms/ui'
import { useMemo, useState } from 'react'

type Preview = {
  applied?: { updated: number }
  canApply: boolean
  items: Array<{
    action: 'error' | 'skip' | 'update'
    label: string
    message: string
    row: number
    sheet: string
  }>
  summary: { error: number; skip: number; update: number }
  workbook: { schoolYear: string; version: number }
}

async function submit(file: File, action: 'apply' | 'preview'): Promise<Preview> {
  const form = new FormData()
  form.set('action', action)
  form.set('workbook', file)
  const response = await fetch('/api/vsl-school-import', {
    body: form,
    credentials: 'include',
    method: 'POST',
  })
  const result = (await response.json()) as Preview & { message?: string }
  if (!response.ok) throw new Error(result.message || 'The workbook could not be read.')
  return result
}

export function SchoolDataExchangeClient() {
  const [schoolYear, setSchoolYear] = useState('2026–2027')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<Preview | null>(null)
  const [loading, setLoading] = useState<'apply' | 'preview' | null>(null)
  const visible = useMemo(
    () => preview?.items.filter((item) => item.action !== 'skip').slice(0, 100) || [],
    [preview],
  )
  const download = (scope: string) =>
    `/api/vsl-school-export?${new URLSearchParams({ schoolYear, scope })}`

  function emergency(event: React.MouseEvent<HTMLAnchorElement>) {
    if (
      !window.confirm(
        'This report contains medical and emergency contact details. Download only for a current safety need and keep it in a restricted location. Continue?',
      )
    )
      event.preventDefault()
  }
  async function run(action: 'apply' | 'preview') {
    if (!file) return
    if (
      action === 'apply' &&
      (!preview?.canApply ||
        !window.confirm(
          `Update ${preview.summary.update} existing school record${preview.summary.update === 1 ? '' : 's'}? This action is recorded in the audit history.`,
        ))
    )
      return
    setLoading(action)
    try {
      const result = await submit(file, action)
      setPreview(result)
      toast.success(
        action === 'apply'
          ? `${result.applied?.updated || 0} records updated.`
          : 'Workbook preview is ready.',
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Workbook operation failed.')
    } finally {
      setLoading(null)
    }
  }

  return (
    <>
      <section className="school-data__exports">
        <div className="school-data__year">
          <label htmlFor="vsl-school-year">School year</label>
          <input
            id="vsl-school-year"
            onChange={(event) => setSchoolYear(event.target.value)}
            pattern="20[0-9]{2}[-–]20[0-9]{2}"
            value={schoolYear}
          />
        </div>
        <article>
          <span>EVERYDAY</span>
          <h2>Minimal Class Roster</h2>
          <p>
            Names, classes, program, and registration status—without household, contact, birth, or
            medical details.
          </p>
          <a href={download('minimal-roster')}>Download roster</a>
        </article>
        <article>
          <span>RESTRICTED</span>
          <h2>Emergency Roster</h2>
          <p>
            Only for safety needs: medical notes, emergency contacts, and parent/guardian phone
            numbers.
          </p>
          <a href={download('emergency-roster')} onClick={emergency}>
            Download with confirmation
          </a>
        </article>
        <article>
          <span>ROUND TRIP</span>
          <h2>Full Data Exchange</h2>
          <p>
            Authorized family, student, and enrollment sheets. Existing records only; every import
            is previewed first.
          </p>
          <a href={download('data-exchange')}>Export editable workbook</a>
        </article>
      </section>
      <section className="school-data__import">
        <div>
          <p className="school-data__eyebrow">CONTROLLED IMPORT</p>
          <h2>Review before anything changes</h2>
          <p>
            Upload a Full Data Exchange workbook. Formulas, unknown records, and school-year
            mismatches are rejected.
          </p>
        </div>
        <div className="school-data__controls">
          <input
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            aria-label="VSL Data Exchange workbook"
            onChange={(event) => {
              setFile(event.target.files?.[0] || null)
              setPreview(null)
            }}
            type="file"
          />
          <button disabled={!file || Boolean(loading)} onClick={() => run('preview')} type="button">
            {loading === 'preview' ? 'Checking…' : 'Preview import'}
          </button>
        </div>
        {preview ? (
          <div className="school-data__preview" aria-live="polite">
            <div className="school-data__summary">
              <span>
                <strong>{preview.summary.update}</strong> Updates
              </span>
              <span>
                <strong>{preview.summary.skip}</strong> Unchanged
              </span>
              <span className={preview.summary.error ? 'has-errors' : ''}>
                <strong>{preview.summary.error}</strong> Errors
              </span>
            </div>
            {visible.length ? (
              <ul>
                {visible.map((item) => (
                  <li className={`is-${item.action}`} key={`${item.sheet}-${item.row}`}>
                    <strong>{item.label}</strong>
                    <small>
                      {item.sheet}, row {item.row} — {item.message}
                    </small>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No changes were found.</p>
            )}
            <button
              disabled={!preview.canApply || Boolean(loading)}
              onClick={() => run('apply')}
              type="button"
            >
              {loading === 'apply' ? 'Applying…' : 'Confirm protected import'}
            </button>
          </div>
        ) : null}
      </section>
    </>
  )
}
