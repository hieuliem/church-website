'use client'

import { toast, useAuth } from '@payloadcms/ui'
import { useMemo, useState } from 'react'

import './LiturgicalCycleGenerator.css'
import { hasRole } from '@/access/roles'

type PlanStatus = 'conflict' | 'ready' | 'unmatched'

type GeneratorMode = 'daily-year' | 'foundation' | 'renewal'

type PlanItem = {
  sourceDate?: string
  sourceID?: number
  status: PlanStatus
  targetDate: string | null
  title: string
  calendarKey: string | null
  reason: string | null
  liturgicalYear?: number
  kind?: 'custom' | 'standard'
  rank?: string
}

type CustomMass = {
  clientID: string
  color: 'gold' | 'green' | 'red' | 'rose' | 'violet' | 'white'
  date: string
  titleEnglish: string
  titleVietnamese: string
}

type CyclePlanResponse = {
  mode?: GeneratorMode
  sourceYear?: number
  targetYear?: number
  sourceStartDate?: string
  sourceEndDate?: string
  targetStartDate: string
  targetEndDate: string
  years?: number[]
  existingDraftCount?: number
  items: PlanItem[]
  counts: Record<PlanStatus, number>
  created?: Array<{ date: string; id: number; title: string }>
  published?: boolean
  publishedExistingDrafts?: number
  message?: string | null
}

const RANK_LABELS: Record<string, string> = {
  solemnity: 'Solemnity',
  sunday: 'Sunday',
  feast: 'Feast',
  memorial: 'Memorial',
  'optional-memorial': 'Optional Memorial',
  weekday: 'Weekday',
}

function getDefaultDailyLiturgicalYear(): number {
  const now = new Date()
  // Advent I starts in late November / early December of the preceding civil year.
  return now.getUTCMonth() >= 10 ? now.getUTCFullYear() + 1 : now.getUTCFullYear()
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00.000Z`))
}

async function requestCyclePlan(
  action: 'generate' | 'preview',
  mode: GeneratorMode,
  targetYear?: number,
  customMasses?: CustomMass[],
  options?: { publish?: boolean; publishExistingDrafts?: boolean },
): Promise<CyclePlanResponse> {
  const response = await fetch('/api/liturgical-days/generate-cycle', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action,
      customMasses,
      mode,
      publish: options?.publish,
      publishExistingDrafts: options?.publishExistingDrafts,
      targetYear,
    }),
  })
  const result = (await response.json()) as CyclePlanResponse & { message?: string }

  if (!response.ok) {
    throw new Error(result.message || 'The liturgical cycle request failed.')
  }

  return result
}

export function LiturgicalCycleGenerator() {
  const { user } = useAuth()
  const defaultRenewalYear = new Date().getUTCFullYear() + 3
  const [mode, setMode] = useState<GeneratorMode>('daily-year')
  const [targetYear, setTargetYear] = useState(getDefaultDailyLiturgicalYear)
  const [publishDaily, setPublishDaily] = useState(true)
  const [publishExistingDrafts, setPublishExistingDrafts] = useState(false)
  const [customMasses, setCustomMasses] = useState<CustomMass[]>([])
  const [plan, setPlan] = useState<CyclePlanResponse | null>(null)
  const [loadingAction, setLoadingAction] = useState<'generate' | 'preview' | null>(null)

  const displayedItems = useMemo(() => {
    if (!plan) return []

    return [...plan.items].sort((left, right) => {
      return (
        (left.targetDate || '').localeCompare(right.targetDate || '') ||
        left.title.localeCompare(right.title)
      )
    })
  }, [plan])

  async function preview() {
    setLoadingAction('preview')

    try {
      const result = await requestCyclePlan('preview', mode, targetYear, customMasses)
      setPlan(result)
      toast.success(
        mode === 'foundation'
          ? 'Initial A–B–C foundation preview ready.'
          : mode === 'daily-year'
            ? `Full-year daily preview ready for liturgical year ${targetYear}.`
            : `Preview ready for liturgical year ${targetYear}.`,
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Preview failed.')
    } finally {
      setLoadingAction(null)
    }
  }

  async function generate() {
    const canPublishDraftsOnly =
      mode === 'daily-year' &&
      publishDaily &&
      publishExistingDrafts &&
      (plan?.existingDraftCount ?? 0) > 0

    if (
      !plan ||
      (plan.counts.ready === 0 && !canPublishDraftsOnly) ||
      ((mode === 'renewal' || mode === 'daily-year') && plan.targetYear !== targetYear)
    ) {
      return
    }

    const confirmationMessage =
      mode === 'daily-year'
        ? [
            plan.counts.ready > 0
              ? `Create ${plan.counts.ready} ${publishDaily ? 'published' : 'draft'} daily Liturgical Day${plan.counts.ready === 1 ? '' : 's'} for liturgical year ${targetYear}`
              : null,
            publishDaily && publishExistingDrafts && (plan.existingDraftCount ?? 0) > 0
              ? `publish ${plan.existingDraftCount} existing draft${plan.existingDraftCount === 1 ? '' : 's'} in ${targetYear}`
              : null,
          ]
            .filter(Boolean)
            .join(' and ') + '? Existing titles, notes, and song sets will not be overwritten.'
        : `Create ${plan.counts.ready} draft Liturgical Day${plan.counts.ready === 1 ? '' : 's'} for ${mode === 'foundation' ? 'the 2026–2028 A–B–C foundation' : targetYear}? Existing records will not be overwritten.`

    const confirmed = window.confirm(confirmationMessage)

    if (!confirmed) {
      return
    }

    setLoadingAction('generate')

    try {
      const result = await requestCyclePlan(
        'generate',
        mode,
        targetYear,
        customMasses,
        mode === 'daily-year'
          ? { publish: publishDaily, publishExistingDrafts }
          : undefined,
      )
      setPlan(result)
      toast.success(
        result.message ||
          (mode === 'daily-year' && publishDaily
            ? 'Full-year liturgical days published.'
            : 'Draft liturgical cycle created.'),
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Generation failed.')
    } finally {
      setLoadingAction(null)
    }
  }

  function addCustomMass() {
    setCustomMasses((current) => [
      ...current,
      {
        clientID: `custom-${Date.now()}`,
        color: 'white',
        date: '',
        titleEnglish: '',
        titleVietnamese: '',
      },
    ])
    setPlan(null)
  }

  function updateCustomMass(clientID: string, changes: Partial<CustomMass>) {
    setCustomMasses((current) =>
      current.map((mass) => (mass.clientID === clientID ? { ...mass, ...changes } : mass)),
    )
    setPlan(null)
  }

  function removeCustomMass(clientID: string) {
    setCustomMasses((current) => current.filter((mass) => mass.clientID !== clientID))
    setPlan(null)
  }

  if (!hasRole(user, ['administrator', 'calendar-manager'])) return null

  return (
    <section
      className="liturgical-cycle-generator"
      aria-labelledby="liturgical-cycle-generator-title"
    >
      <div className="liturgical-cycle-generator__intro">
        <div>
          <p className="liturgical-cycle-generator__eyebrow">LITURGICAL CALENDAR</p>
          <h2 id="liturgical-cycle-generator-title">
            {mode === 'daily-year'
              ? 'Generate every day for a liturgical year'
              : mode === 'foundation'
                ? 'Complete the initial A–B–C foundation'
                : 'Generate the next liturgical cycle'}
          </h2>
          <p>
            {mode === 'daily-year'
              ? 'Populate all Sundays, solemnities, feasts, memorials, and weekdays for an entire liturgical year offline from the Roman calendar — no KPV window needed. Existing dates are preserved, and rolling KPV sync will attach Vietnamese reading citations automatically.'
              : mode === 'foundation'
                ? 'Create the three foundational liturgical years: Year A begins with Advent I on November 30, 2025, followed by Years B and C. Every new entry remains a draft until you review and publish it.'
                : 'Reuse the matching A, B, or C cycle from three years earlier. Dates are recalculated from the United States Roman calendar, and every new entry remains a draft until you review and publish it.'}
          </p>
        </div>

        <div className="liturgical-cycle-generator__form">
          <fieldset className="liturgical-cycle-generator__modes">
            <legend>Setup type</legend>
            <label>
              <input
                checked={mode === 'daily-year'}
                name="liturgical-cycle-mode"
                onChange={() => {
                  setMode('daily-year')
                  setTargetYear(getDefaultDailyLiturgicalYear())
                  setPlan(null)
                }}
                type="radio"
              />
              Full-year daily calendar
            </label>
            <label>
              <input
                checked={mode === 'foundation'}
                name="liturgical-cycle-mode"
                onChange={() => {
                  setMode('foundation')
                  setPlan(null)
                }}
                type="radio"
              />
              Initial A–B–C Setup
            </label>
            <label>
              <input
                checked={mode === 'renewal'}
                name="liturgical-cycle-mode"
                onChange={() => {
                  setMode('renewal')
                  setTargetYear(defaultRenewalYear)
                  setPlan(null)
                }}
                type="radio"
              />
              Future three-year renewal
            </label>
          </fieldset>

          {mode === 'renewal' || mode === 'daily-year' ? (
            <label htmlFor="liturgical-cycle-target-year">Liturgical year ending in</label>
          ) : null}
          <div className="liturgical-cycle-generator__controls">
            {mode === 'renewal' || mode === 'daily-year' ? (
              <input
                id="liturgical-cycle-target-year"
                inputMode="numeric"
                min={mode === 'renewal' ? 1973 : 1970}
                max={2100}
                onChange={(event) => {
                  setTargetYear(Number(event.target.value))
                  setPlan(null)
                }}
                type="number"
                value={targetYear}
              />
            ) : null}
            <button disabled={loadingAction !== null} onClick={preview} type="button">
              {loadingAction === 'preview'
                ? 'Preparing…'
                : mode === 'daily-year'
                  ? 'Preview full year'
                  : mode === 'foundation'
                    ? 'Preview initial setup'
                    : 'Preview renewal'}
            </button>
          </div>
          <small>
            {mode === 'daily-year'
              ? 'Example: 2027 generates all 364 days from Advent I (Nov 29, 2026) through Nov 27, 2027. Existing entries are never overwritten.'
              : mode === 'foundation'
                ? 'Adds Sundays, solemnities, Ash Wednesday, and the Paschal Triduum for 2026–2028. Existing entries are preserved.'
                : 'Example: 2029 covers Advent 2028 through the final Saturday before Advent 2029 and reuses Year A content from 2026.'}
          </small>
        </div>
      </div>

      {mode === 'foundation' ? (
        <div className="liturgical-cycle-generator__custom-masses">
          <div className="liturgical-cycle-generator__custom-heading">
            <div>
              <h3>Custom Masses</h3>
              <p>
                Add parish or cultural celebrations before generating. They will be placed among the
                standard celebrations by date and created as editable drafts.
              </p>
            </div>
            <button onClick={addCustomMass} type="button">
              Add custom Mass
            </button>
          </div>

          {customMasses.length ? (
            <div className="liturgical-cycle-generator__custom-list">
              {customMasses.map((mass, index) => (
                <fieldset key={mass.clientID}>
                  <legend>Custom Mass {index + 1}</legend>
                  <label>
                    Date
                    <input
                      max="2028-12-02"
                      min="2025-11-30"
                      onChange={(event) =>
                        updateCustomMass(mass.clientID, { date: event.target.value })
                      }
                      required
                      type="date"
                      value={mass.date}
                    />
                  </label>
                  <label>
                    Vietnamese title
                    <input
                      onChange={(event) =>
                        updateCustomMass(mass.clientID, {
                          titleVietnamese: event.target.value,
                        })
                      }
                      placeholder="Tết Nguyên Đán"
                      required
                      type="text"
                      value={mass.titleVietnamese}
                    />
                  </label>
                  <label>
                    English title <small>Optional</small>
                    <input
                      onChange={(event) =>
                        updateCustomMass(mass.clientID, { titleEnglish: event.target.value })
                      }
                      placeholder="Vietnamese New Year"
                      type="text"
                      value={mass.titleEnglish}
                    />
                  </label>
                  <label>
                    Liturgical color
                    <select
                      onChange={(event) =>
                        updateCustomMass(mass.clientID, {
                          color: event.target.value as CustomMass['color'],
                        })
                      }
                      value={mass.color}
                    >
                      <option value="white">White</option>
                      <option value="gold">Gold</option>
                      <option value="red">Red</option>
                      <option value="green">Green</option>
                      <option value="violet">Violet</option>
                      <option value="rose">Rose</option>
                    </select>
                  </label>
                  <button
                    className="liturgical-cycle-generator__remove"
                    onClick={() => removeCustomMass(mass.clientID)}
                    type="button"
                  >
                    Remove
                  </button>
                </fieldset>
              ))}
            </div>
          ) : (
            <p className="liturgical-cycle-generator__custom-empty">
              No custom Masses added. You can add them now or create individual Liturgical Days
              later.
            </p>
          )}
        </div>
      ) : null}

      {plan ? (
        <div className="liturgical-cycle-generator__preview">
          <div className="liturgical-cycle-generator__summary">
            <div>
              <span>Ready</span>
              <strong>{plan.counts.ready}</strong>
            </div>
            <div>
              <span>Already present</span>
              <strong>{plan.counts.conflict}</strong>
            </div>
            <div>
              <span>Needs review</span>
              <strong>{plan.counts.unmatched}</strong>
            </div>
            <div className="liturgical-cycle-generator__range">
              <span>Target range</span>
              <strong>
                {formatDate(plan.targetStartDate)} – {formatDate(plan.targetEndDate)}
              </strong>
            </div>
          </div>

          {plan.message ? (
            <p className="liturgical-cycle-generator__notice">{plan.message}</p>
          ) : null}

          {plan.created?.length || (plan.publishedExistingDrafts ?? 0) > 0 ? (
            <p className="liturgical-cycle-generator__success">
              {plan.mode === 'daily-year'
                ? plan.message ||
                  `${plan.created?.length ?? 0} daily Liturgical Days were processed.`
                : `${plan.created?.length ?? 0} drafts were created. Review them in the Liturgical Days list before publishing.`}
            </p>
          ) : null}

          {displayedItems.length ? (
            <div className="liturgical-cycle-generator__table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Celebration</th>
                    <th>
                      {mode === 'daily-year'
                        ? 'Rank'
                        : mode === 'foundation'
                          ? 'Cycle'
                          : 'Source date'}
                    </th>
                    <th>{mode === 'renewal' ? 'New date' : 'Date'}</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedItems.map((item) => (
                    <tr key={`${item.calendarKey}-${item.targetDate || 'unmatched'}`}>
                      <td>
                        <strong>{item.title}</strong>
                        {item.reason ? <small>{item.reason}</small> : null}
                      </td>
                      <td>
                        {mode === 'daily-year'
                          ? (item.rank && RANK_LABELS[item.rank]) || item.rank || '—'
                          : mode === 'foundation'
                            ? item.kind === 'custom'
                              ? 'Custom'
                              : `Year ${item.liturgicalYear === 2026 ? 'A' : item.liturgicalYear === 2027 ? 'B' : 'C'}`
                            : item.sourceDate
                              ? formatDate(item.sourceDate)
                              : '—'}
                      </td>
                      <td>{item.targetDate ? formatDate(item.targetDate) : '—'}</td>
                      <td>
                        <span
                          className={`liturgical-cycle-generator__status liturgical-cycle-generator__status--${item.status}`}
                        >
                          {item.status === 'ready'
                            ? 'Ready'
                            : item.status === 'conflict'
                              ? 'Already present'
                              : 'Review manually'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {!plan.created?.length &&
          !(plan.publishedExistingDrafts ?? 0) &&
          (plan.counts.ready > 0 ||
            (mode === 'daily-year' && (plan.existingDraftCount ?? 0) > 0)) ? (
            <div className="liturgical-cycle-generator__actions">
              <div className="liturgical-cycle-generator__action-details">
                <p>
                  {mode === 'daily-year'
                    ? 'Every day gets its liturgical color, cycle, Vietnamese title, and KPV/USCCB links. Run Đồng bộ Bài đọc KPV periodically to fill in inline reading citations as KPV opens new dates.'
                    : mode === 'foundation'
                      ? 'The standard Vietnamese readings link is included. Parish song selections, preparation notes, and events remain empty for editorial review.'
                      : 'Preparation notes and parish events are intentionally not copied. Conflicts and unmatched celebrations remain untouched.'}
                </p>

                {mode === 'daily-year' ? (
                  <div className="liturgical-cycle-generator__options">
                    <label>
                      <input
                        checked={publishDaily}
                        onChange={(event) => {
                          const checked = event.target.checked
                          setPublishDaily(checked)
                          if (!checked) setPublishExistingDrafts(false)
                        }}
                        type="checkbox"
                      />
                      Publish generated days immediately (show on public calendars right away)
                    </label>
                    {publishDaily && (plan.existingDraftCount ?? 0) > 0 ? (
                      <label>
                        <input
                          checked={publishExistingDrafts}
                          onChange={(event) => setPublishExistingDrafts(event.target.checked)}
                          type="checkbox"
                        />
                        Also publish {plan.existingDraftCount} existing draft day
                        {plan.existingDraftCount === 1 ? '' : 's'} in {targetYear} (keeps existing
                        titles, notes, and songs)
                      </label>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <button
                disabled={
                  loadingAction !== null ||
                  (plan.counts.ready === 0 &&
                    !(mode === 'daily-year' && publishDaily && publishExistingDrafts))
                }
                onClick={generate}
                type="button"
              >
                {loadingAction === 'generate'
                  ? publishDaily && mode === 'daily-year'
                    ? 'Generating & publishing…'
                    : 'Creating drafts…'
                  : mode === 'daily-year'
                    ? plan.counts.ready > 0
                      ? `Generate ${plan.counts.ready} ${publishDaily ? 'published' : 'draft'} day${plan.counts.ready === 1 ? '' : 's'}`
                      : `Publish ${plan.existingDraftCount ?? 0} existing draft${plan.existingDraftCount === 1 ? '' : 's'}`
                    : `Generate ${plan.counts.ready} drafts`}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
