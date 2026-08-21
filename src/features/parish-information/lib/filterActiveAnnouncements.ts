type SchedulableAnnouncement = {
  deactivateAt?: string | null
  enabled?: boolean | null
}

export function filterActiveAnnouncements<T extends SchedulableAnnouncement>(
  items: T[] | null | undefined,
  now = new Date(),
): T[] {
  const nowTime = now.getTime()

  return (items ?? []).filter((item) => {
    if (item.enabled === false) return false
    if (!item.deactivateAt) return true

    const deactivateTime = new Date(item.deactivateAt).getTime()
    return Number.isNaN(deactivateTime) || deactivateTime > nowTime
  })
}
