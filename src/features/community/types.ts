export type CommunityImage = {
  url: string
  alt: string
}

export type CommunityStory = {
  eyebrow: string
  title: string
  description: string
  href: string
  ctaLabel: string
  image?: CommunityImage | null
}

export type MinistryInvitation = {
  id: string
  eyebrow: string
  title: string
  description: string
  href: string
  ctaLabel: string
  image?: CommunityImage | null
}

export type CommunitySectionData = {
  truth: string
  truthCaption: string
  featuredStory: CommunityStory
  ministries: MinistryInvitation[]
  closingHeading: string
  closingDescription: string
  closingHref: string
  closingCTALabel: string
}
