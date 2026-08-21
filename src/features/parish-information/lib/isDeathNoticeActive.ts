type ScheduledDeathNotice = {
  enabled?: boolean | null
  endsAt?: string | null
  startsAt?: string | null
}

export function isDeathNoticeActive(
  notice: ScheduledDeathNotice | null | undefined,
  now = new Date(),
): boolean {
  if (!notice || notice.enabled !== true) return false

  const nowTime = now.getTime()
  const startsAt = notice.startsAt ? new Date(notice.startsAt).getTime() : null
  const endsAt = notice.endsAt ? new Date(notice.endsAt).getTime() : null

  if (startsAt !== null && !Number.isNaN(startsAt) && nowTime < startsAt) return false
  if (endsAt !== null && !Number.isNaN(endsAt) && nowTime >= endsAt) return false

  return true
}
