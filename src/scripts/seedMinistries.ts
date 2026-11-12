import 'dotenv/config'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

const ministries = [
  { title: 'Ca đoàn Seraphim', slug: 'ca-doan-seraphim', calendarGroup: 'seraphim' as const },
  { title: 'Ca đoàn Ave Maria', slug: 'ca-doan-ave-maria', calendarGroup: 'ave-maria' as const },
  { title: 'Ca đoàn Teresa', slug: 'ca-doan-teresa', calendarGroup: 'teresa' as const },
  { title: 'Ca đoàn TNTT', slug: 'ca-doan-tntt', calendarGroup: 'tntt' as const },
]

const payload = await getPayload({ config: configPromise })

for (const ministry of ministries) {
  const existing = await payload.find({
    collection: 'ministries',
    limit: 1,
    overrideAccess: true,
    pagination: false,
    where: { slug: { equals: ministry.slug } },
  })

  if (existing.docs.length) {
    payload.logger.info(`${ministry.title} already exists; leaving it unchanged.`)
    continue
  }

  const matchingMedia = await payload.find({
    collection: 'media',
    limit: 1,
    overrideAccess: true,
    pagination: false,
    where: { alt: { equals: ministry.title } },
  })

  await payload.create({
    collection: 'ministries',
    context: { disableRevalidate: true },
    draft: false,
    overrideAccess: true,
    data: {
      ...ministry,
      heroImage: matchingMedia.docs[0]?.id,
      introduction:
        ministry.calendarGroup === 'tntt'
          ? 'Cùng nhau dùng thánh nhạc phụng vụ để phục vụ và đồng hành với đời sống đức tin của giới trẻ.'
          : ministry.calendarGroup === 'seraphim'
            ? 'Phục Vụ trong Lòng Mến'
            : 'Cùng nhau dùng thánh nhạc phụng vụ để phục vụ phụng vụ và nâng đỡ đời sống cầu nguyện của cộng đoàn.',
      mission:
        ministry.calendarGroup === 'seraphim'
          ? 'Cùng nhau, qua thánh nhạc trong Phụng Vụ, tôn vinh Chúa và phục vụ đời sống cầu nguyện của cộng đoàn.'
          : `${ministry.title} quy tụ các ca viên để cầu nguyện, tập hát và phục vụ Thánh lễ trong tinh thần hiệp nhất.`,
      _status: 'published',
    },
  })

  payload.logger.info(`Created ${ministry.title}.`)
}

await payload.destroy()
