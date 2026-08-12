import type { Homepage } from '@/payload-types'

import type { VisitDetailIcon, VisitSectionData } from '../types'

const visitIcons: VisitDetailIcon[] = ['church', 'clock', 'map', 'users']

function isVisitDetailIcon(value: unknown): value is VisitDetailIcon {
  return typeof value === 'string' && visitIcons.includes(value as VisitDetailIcon)
}

export function mapHomepageVisit(visit: Homepage['visit']): VisitSectionData | null {
  if (
    !visit ||
    visit.enabled === false ||
    !visit.eyebrow ||
    !visit.heading ||
    !visit.introduction ||
    !visit.parishName ||
    !visit.address ||
    !visit.directionsURL ||
    !visit.primaryCTALabel ||
    !visit.primaryCTAHref ||
    !visit.secondaryCTALabel ||
    !visit.secondaryCTAHref
  ) {
    return null
  }

  return {
    eyebrow: visit.eyebrow,
    heading: visit.heading,
    introduction: visit.introduction,

    parishName: visit.parishName,
    address: visit.address,
    directionsURL: visit.directionsURL,

    massTimes: (visit.massTimes ?? [])
      .filter(
        (
          entry,
        ): entry is typeof entry & {
          day: string
        } => Boolean(entry.day),
      )
      .map((entry) => ({
        day: entry.day,
        times: (entry.times ?? [])
          .map((item) => item.time)
          .filter((time): time is string => Boolean(time)),
      }))
      .filter((entry) => entry.times.length > 0),

    details: (visit.details ?? [])
      .filter(
        (
          detail,
        ): detail is typeof detail & {
          key: string
          eyebrow: string
          title: string
          description: string
        } =>
          Boolean(
            detail.key &&
            detail.eyebrow &&
            detail.title &&
            detail.description &&
            isVisitDetailIcon(detail.icon),
          ),
      )
      .slice(0, 3)
      .map((detail) => ({
        id: detail.key,
        icon: isVisitDetailIcon(detail.icon) ? detail.icon : 'map',
        eyebrow: detail.eyebrow,
        title: detail.title,
        description: detail.description,
      })),

    primaryCTALabel: visit.primaryCTALabel,
    primaryCTAHref: visit.primaryCTAHref,

    secondaryCTALabel: visit.secondaryCTALabel,
    secondaryCTAHref: visit.secondaryCTAHref,
  }
}
