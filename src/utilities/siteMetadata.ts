export const SITE_NAME = 'CHỨNG NHÂN'
export const SITE_TITLE = 'CHỨNG NHÂN | Vietnamese Martyrs Catholic Church'
export const SITE_DESCRIPTION =
  'The digital publication and online home of the Vietnamese Martyrs parish community.'

export const withSiteName = (title?: string | null) =>
  title ? `${title} | ${SITE_NAME}` : SITE_TITLE
