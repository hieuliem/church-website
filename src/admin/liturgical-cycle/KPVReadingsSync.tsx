'use client'

import { useAuth } from '@payloadcms/ui'
import { useState } from 'react'

type Result = {
  daysCreated: number
  failures: string[]
  from: string
  message: string
  referencesCreated: number
  referencesUpdated: number
  to: string
}

export function KPVReadingsSync() {
  const { token } = useAuth()
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState('')

  async function sync() {
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/liturgical-days/sync-kpv-readings', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `JWT ${token}` } : {}),
        },
        method: 'POST',
        body: JSON.stringify({}),
      })
      const body = await response.json()
      if (!response.ok) throw new Error(body.message || 'Không thể đồng bộ KPV.')
      setResult(body)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Không thể đồng bộ KPV.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section
      style={{
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: 8,
        marginBottom: 24,
        padding: 20,
      }}
    >
      <h3 style={{ margin: 0 }}>Đồng bộ Bài đọc KPV</h3>
      <p>
        Nhập mọi ngày trong thời hạn KPV đang cho phép. Có thể bấm lại định kỳ; dữ liệu cũ sẽ được
        cập nhật, không tạo bản trùng.
      </p>
      <button disabled={busy} onClick={sync} type="button">
        {busy ? 'Đang đồng bộ…' : 'Đồng bộ thời hạn hiện có'}
      </button>
      {error ? <p style={{ color: 'var(--theme-error-500)' }}>{error}</p> : null}
      {result ? (
        <div>
          <p>
            <strong>{result.message}</strong>
          </p>
          <p>
            {result.daysCreated} ngày mới · {result.referencesCreated} trích dẫn mới ·{' '}
            {result.referencesUpdated} trích dẫn cập nhật · {result.failures.length} lỗi
          </p>
          {result.failures.length ? (
            <details>
              <summary>Xem lỗi</summary>
              <ul>
                {result.failures.map((failure) => (
                  <li key={failure}>{failure}</li>
                ))}
              </ul>
            </details>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
