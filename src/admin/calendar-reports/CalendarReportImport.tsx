'use client'

import { toast } from '@payloadcms/ui'
import { useMemo, useState } from 'react'

type ImportAction = 'create' | 'error' | 'skip' | 'update'
type ImportPreview = {
  applied?: { created: number; updated: number }
  canApply: boolean
  items: Array<{
    action: ImportAction
    label: string
    message: string
    row: number
    sheet: string
  }>
  summary: Record<ImportAction, number>
  workbook: { from: string; to: string; version: number }
}

async function submitWorkbook(file: File, action: 'apply' | 'preview'): Promise<ImportPreview> {
  const form = new FormData()
  form.set('action', action)
  form.set('workbook', file)
  const response = await fetch('/api/calendar-report-import', {
    body: form,
    credentials: 'include',
    method: 'POST',
  })
  const result = (await response.json()) as ImportPreview & { message?: string }
  if (!response.ok) throw new Error(result.message || 'The workbook could not be read.')
  return result
}

export function CalendarReportImport() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<ImportPreview | null>(null)
  const [loading, setLoading] = useState<'apply' | 'preview' | null>(null)
  const visibleItems = useMemo(
    () => preview?.items.filter((item) => item.action !== 'skip').slice(0, 100) ?? [],
    [preview],
  )

  async function previewWorkbook() {
    if (!file) return
    setLoading('preview')
    try {
      const result = await submitWorkbook(file, 'preview')
      setPreview(result)
      toast.success(
        result.canApply ? 'Workbook preview is ready.' : 'Workbook checked. Review the results.',
      )
    } catch (error) {
      setPreview(null)
      toast.error(error instanceof Error ? error.message : 'Preview failed.')
    } finally {
      setLoading(null)
    }
  }

  async function applyWorkbook() {
    if (!file || !preview?.canApply) return
    const count = preview.summary.create + preview.summary.update
    if (
      !window.confirm(
        `Create or update ${count} draft record${count === 1 ? '' : 's'}? Nothing will be published or deleted.`,
      )
    )
      return

    setLoading('apply')
    try {
      const result = await submitWorkbook(file, 'apply')
      setPreview(result)
      toast.success(
        `${result.applied?.created ?? 0} draft${result.applied?.created === 1 ? '' : 's'} created and ${result.applied?.updated ?? 0} updated.`,
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Import failed.')
    } finally {
      setLoading(null)
    }
  }

  return (
    <section className="calendar-report-import" aria-labelledby="calendar-report-import-title">
      <div className="calendar-report-import__intro">
        <p className="calendar-report-form__section-label">ROUND-TRIP PLANNING</p>
        <h2 id="calendar-report-import-title">Bring the completed workbook home</h2>
        <p>
          Upload an exported Calendar Report after editing its Song Sets, Parish Activities, or
          Liturgical Resources sheets. You will review every change before drafts are created.
        </p>
      </div>

      <div className="calendar-report-import__controls">
        <label htmlFor="calendar-report-workbook">
          Calendar Report workbook
          <input
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            id="calendar-report-workbook"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null)
              setPreview(null)
            }}
            type="file"
          />
        </label>
        <button disabled={!file || Boolean(loading)} onClick={previewWorkbook} type="button">
          {loading === 'preview' ? 'Checking workbook…' : 'Preview import'}
        </button>
      </div>

      {preview ? (
        <div className="calendar-report-import__preview" aria-live="polite">
          <div className="calendar-report-import__summary">
            <div>
              <strong>{preview.summary.create}</strong>
              <span>New drafts</span>
            </div>
            <div>
              <strong>{preview.summary.update}</strong>
              <span>Updates</span>
            </div>
            <div>
              <strong>{preview.summary.skip}</strong>
              <span>Unchanged</span>
            </div>
            <div className={preview.summary.error ? 'has-errors' : ''}>
              <strong>{preview.summary.error}</strong>
              <span>Errors</span>
            </div>
          </div>

          {visibleItems.length ? (
            <ul className="calendar-report-import__items">
              {visibleItems.map((item) => (
                <li className={`is-${item.action}`} key={`${item.sheet}-${item.row}-${item.label}`}>
                  <span>{item.action}</span>
                  <div>
                    <strong>{item.label}</strong>
                    <small>
                      {item.sheet}, row {item.row} — {item.message}
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="calendar-report-import__unchanged">
              No changes were found in this workbook.
            </p>
          )}

          <div className="calendar-report-import__confirm">
            <p>
              Imported records always remain drafts. Existing published content stays live until an
              editor reviews and publishes each change in Admin.
            </p>
            <button
              disabled={!preview.canApply || Boolean(loading)}
              onClick={applyWorkbook}
              type="button"
            >
              {loading === 'apply' ? 'Creating drafts…' : 'Confirm draft import'}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  )
}
