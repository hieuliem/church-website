'use client'

import { useAuth } from '@payloadcms/ui'
import { useState } from 'react'

type KPVResult = {
  daysCreated: number
  failures: string[]
  from: string
  message: string
  referencesCreated: number
  referencesUpdated: number
  to: string
}

type ICatholicResult = {
  daysUpdated: number
  failures: string[]
  from: string
  message: string
  referencesCreated: number
  referencesUpdated: number
  skippedMissingDays: number
  to: string
}

function getCurrentMonthString(): string {
  const now = new Date()
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`
}

export function KPVReadingsSync() {
  const { token } = useAuth()
  const [kpvBusy, setKpvBusy] = useState(false)
  const [kpvResult, setKpvResult] = useState<KPVResult | null>(null)
  const [kpvError, setKpvError] = useState('')

  const [icatholicYear, setIcatholicYear] = useState(() => new Date().getUTCFullYear())
  const [icatholicMonth, setIcatholicMonth] = useState(getCurrentMonthString)
  const [icatholicBusy, setIcatholicBusy] = useState(false)
  const [icatholicProgress, setIcatholicProgress] = useState('')
  const [icatholicResult, setIcatholicResult] = useState<ICatholicResult | null>(null)
  const [icatholicError, setIcatholicError] = useState('')

  const authHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `JWT ${token}` } : {}),
  }

  async function syncKPV() {
    setKpvBusy(true)
    setKpvError('')
    try {
      const response = await fetch('/api/liturgical-days/sync-kpv-readings', {
        credentials: 'include',
        headers: authHeaders,
        method: 'POST',
        body: JSON.stringify({}),
      })
      const body = await response.json()
      if (!response.ok) throw new Error(body.message || 'Không thể đồng bộ KPV.')
      setKpvResult(body)
    } catch (reason) {
      setKpvError(reason instanceof Error ? reason.message : 'Không thể đồng bộ KPV.')
    } finally {
      setKpvBusy(false)
    }
  }

  async function syncICatholicSingleMonth(month: string): Promise<ICatholicResult> {
    const response = await fetch('/api/liturgical-days/sync-icatholic-readings', {
      credentials: 'include',
      headers: authHeaders,
      method: 'POST',
      body: JSON.stringify({ month }),
    })
    const body = (await response.json()) as ICatholicResult & { message?: string }
    if (!response.ok) throw new Error(body.message || `Không thể đồng bộ tháng ${month}.`)
    return body
  }

  async function syncICatholicMonth() {
    setIcatholicBusy(true)
    setIcatholicError('')
    setIcatholicProgress(`Đang đồng bộ tháng ${icatholicMonth}…`)
    try {
      const body = await syncICatholicSingleMonth(icatholicMonth)
      setIcatholicResult(body)
    } catch (reason) {
      setIcatholicError(reason instanceof Error ? reason.message : 'Không thể đồng bộ i-Catholic.')
    } finally {
      setIcatholicBusy(false)
      setIcatholicProgress('')
    }
  }

  async function syncICatholicFullYear() {
    if (!Number.isInteger(icatholicYear) || icatholicYear < 2020 || icatholicYear > 2100) {
      setIcatholicError('Vui lòng nhập năm hợp lệ (ví dụ: 2027).')
      return
    }

    setIcatholicBusy(true)
    setIcatholicError('')
    const aggregate: ICatholicResult = {
      daysUpdated: 0,
      failures: [],
      from: `${icatholicYear}-01-01`,
      message: '',
      referencesCreated: 0,
      referencesUpdated: 0,
      skippedMissingDays: 0,
      to: `${icatholicYear}-12-31`,
    }

    try {
      for (let monthIndex = 1; monthIndex <= 12; monthIndex += 1) {
        const month = `${icatholicYear}-${String(monthIndex).padStart(2, '0')}`
        setIcatholicProgress(`Đang đồng bộ tháng ${monthIndex}/12 (${month})…`)
        const part = await syncICatholicSingleMonth(month)
        aggregate.daysUpdated += part.daysUpdated
        aggregate.referencesCreated += part.referencesCreated
        aggregate.referencesUpdated += part.referencesUpdated
        aggregate.skippedMissingDays += part.skippedMissingDays
        aggregate.failures.push(...part.failures)
        setIcatholicResult({
          ...aggregate,
          to: part.to,
          message: `Đang đồng bộ năm ${icatholicYear} (xong ${monthIndex}/12 tháng)…`,
        })
      }

      setIcatholicResult({
        ...aggregate,
        message: `Đã đồng bộ bài đọc i-Catholic cho cả năm ${icatholicYear}.`,
      })
    } catch (reason) {
      setIcatholicError(reason instanceof Error ? reason.message : 'Không thể đồng bộ i-Catholic.')
    } finally {
      setIcatholicBusy(false)
      setIcatholicProgress('')
    }
  }

  return (
    <div style={{ display: 'grid', gap: 16, marginBottom: 24 }}>
      <section
        style={{
          border: '1px solid var(--theme-elevation-150)',
          borderRadius: 8,
          padding: 20,
        }}
      >
        <h3 style={{ margin: 0 }}>Đồng bộ Bài đọc i-Catholic (cả năm / theo tháng)</h3>
        <p style={{ marginTop: 8 }}>
          Lấy trích dẫn Bài đọc I, Đáp ca, Bài đọc II, Tin Mừng từ{' '}
          <strong>i-catholic.org</strong> (TGP Sài Gòn — bản dịch KPV) cho các ngày phụng vụ đã tạo
          sẵn và lưu vĩnh viễn theo chu kỳ A/B/C và I/II.
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            alignItems: 'center',
            marginTop: 12,
          }}
        >
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <label htmlFor="icatholic-sync-year" style={{ fontSize: 13, fontWeight: 600 }}>
              Cả năm:
            </label>
            <input
              disabled={icatholicBusy}
              id="icatholic-sync-year"
              max={2100}
              min={2020}
              onChange={(event) => setIcatholicYear(Number(event.target.value))}
              style={{
                width: 90,
                padding: '6px 8px',
                border: '1px solid var(--theme-elevation-250)',
                borderRadius: 6,
                background: 'var(--theme-input-bg)',
                color: 'var(--theme-text)',
              }}
              type="number"
              value={icatholicYear}
            />
            <button disabled={icatholicBusy} onClick={syncICatholicFullYear} type="button">
              {icatholicBusy ? 'Đang đồng bộ…' : `Đồng bộ năm ${icatholicYear}`}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <label htmlFor="icatholic-sync-month" style={{ fontSize: 13, fontWeight: 600 }}>
              Hoặc 1 tháng:
            </label>
            <input
              disabled={icatholicBusy}
              id="icatholic-sync-month"
              onChange={(event) => setIcatholicMonth(event.target.value)}
              style={{
                padding: '6px 8px',
                border: '1px solid var(--theme-elevation-250)',
                borderRadius: 6,
                background: 'var(--theme-input-bg)',
                color: 'var(--theme-text)',
              }}
              type="month"
              value={icatholicMonth}
            />
            <button disabled={icatholicBusy} onClick={syncICatholicMonth} type="button">
              Đồng bộ tháng này
            </button>
          </div>
        </div>

        {icatholicProgress ? (
          <p style={{ marginTop: 10, fontWeight: 600 }}>{icatholicProgress}</p>
        ) : null}
        {icatholicError ? (
          <p style={{ color: 'var(--theme-error-500)', marginTop: 10 }}>{icatholicError}</p>
        ) : null}
        {icatholicResult ? (
          <div style={{ marginTop: 10 }}>
            <p>
              <strong>{icatholicResult.message}</strong>
            </p>
            <p>
              {icatholicResult.referencesCreated} trích dẫn mới ·{' '}
              {icatholicResult.referencesUpdated} trích dẫn cập nhật ·{' '}
              {icatholicResult.daysUpdated} liên kết ngày cập nhật ·{' '}
              {icatholicResult.skippedMissingDays} ngày chưa tạo lịch ·{' '}
              {icatholicResult.failures.length} lỗi
            </p>
            {icatholicResult.failures.length ? (
              <details>
                <summary>Xem lỗi ({icatholicResult.failures.length})</summary>
                <ul>
                  {icatholicResult.failures.map((failure) => (
                    <li key={failure}>{failure}</li>
                  ))}
                </ul>
              </details>
            ) : null}
          </div>
        ) : null}
      </section>

      <section
        style={{
          border: '1px solid var(--theme-elevation-150)',
          borderRadius: 8,
          padding: 20,
        }}
      >
        <h3 style={{ margin: 0 }}>Đồng bộ Bài đọc KPV (tự động hằng tuần / dự phòng)</h3>
        <p style={{ marginTop: 8 }}>
          Tự động chạy mỗi sáng Thứ Hai lúc 4:00 AM (giờ miền Đông) qua Vercel Cron, hoặc bấm thủ
          công bất cứ lúc nào để nhập mọi ngày trong thời hạn KPV đang cho phép (~2–4 tuần quanh
          hôm nay).
        </p>
        <button disabled={kpvBusy} onClick={syncKPV} type="button">
          {kpvBusy ? 'Đang đồng bộ…' : 'Đồng bộ thời hạn KPV hiện có'}
        </button>
        {kpvError ? <p style={{ color: 'var(--theme-error-500)' }}>{kpvError}</p> : null}
        {kpvResult ? (
          <div>
            <p>
              <strong>{kpvResult.message}</strong>
            </p>
            <p>
              {kpvResult.daysCreated} ngày mới · {kpvResult.referencesCreated} trích dẫn mới ·{' '}
              {kpvResult.referencesUpdated} trích dẫn cập nhật · {kpvResult.failures.length} lỗi
            </p>
            {kpvResult.failures.length ? (
              <details>
                <summary>Xem lỗi</summary>
                <ul>
                  {kpvResult.failures.map((failure) => (
                    <li key={failure}>{failure}</li>
                  ))}
                </ul>
              </details>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  )
}
