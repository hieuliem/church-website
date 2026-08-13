export type VisitDetailIcon = 'church' | 'clock' | 'map' | 'users'

export type VisitDetailData = {
  id: string
  icon: VisitDetailIcon
  eyebrow: string
  title: string
  description: string
}

export type VisitMassTime = {
  day: string
  times: {
    time: string
    language?: string
  }[]
}

export type VisitSectionData = {
  eyebrow: string
  heading: string
  introduction: string

  parishName: string
  address: string
  directionsURL: string

  massTimes: VisitMassTime[]
  details: VisitDetailData[]

  primaryCTALabel: string
  primaryCTAHref: string
  secondaryCTALabel: string
  secondaryCTAHref: string
}
