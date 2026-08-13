import crypto from 'node:crypto'

import type { Endpoint } from 'payload'

const ministryMedia = new Map([
  ['FMI.jpg', 'Dòng Con Đức Mẹ Vô Nhiễm'],
  ['HCBMCG.jpg', 'Hội Các Bà Mẹ Công Giáo'],
  ['HDDM.jpg', 'Huynh Đoàn Giáo Dân Đaminh'],
  ['HSD.jpg', 'Hiệp Sĩ Đoàn'],
  ['LMTT.jpg', 'Liên Minh Thánh Tâm'],
  ['SERAPHIM.jpg', 'Ca Đoàn Seraphim'],
  ['SERVER.jpg', 'Ban Lễ Sinh'],
  ['TERESA.jpg', 'Ca Đoàn Teresa'],
  ['TNTT.jpg', 'Thiếu Nhi Thánh Thể'],
  ['TSC.jpg', 'Thanh Sinh Công'],
  ['VSL.jpg', 'Trường Thánh Vinh-Sơn Liêm'],
])

function isAuthorized(header: string | null): boolean {
  const secret = process.env.MIGRATION_SECRET
  const supplied = header?.startsWith('Bearer ') ? header.slice(7) : ''

  if (!secret || !supplied || secret.length !== supplied.length) return false

  return crypto.timingSafeEqual(Buffer.from(secret), Buffer.from(supplied))
}

export const ministryMediaTransferEndpoint: Endpoint = {
  path: '/ministry-media-transfer',
  method: 'post',
  handler: async (req) => {
    if (!isAuthorized(req.headers.get('authorization'))) {
      return Response.json({ message: 'Not found.' }, { status: 404 })
    }

    if (!req.formData) {
      return Response.json({ message: 'Invalid multipart request.' }, { status: 400 })
    }

    const form = await req.formData()
    const fileValue = form.get('file')

    if (!(fileValue instanceof File)) {
      return Response.json({ message: 'A media file is required.' }, { status: 400 })
    }

    const alt = ministryMedia.get(fileValue.name)

    if (!alt || fileValue.type !== 'image/jpeg') {
      return Response.json({ message: 'That file is not allowed.' }, { status: 400 })
    }

    const folders = await req.payload.find({
      collection: 'payload-folders',
      limit: 1,
      overrideAccess: true,
      where: { name: { equals: 'hoi-doan' } },
    })
    const folder =
      folders.docs[0] ??
      (await req.payload.create({
        collection: 'payload-folders',
        data: { folderType: ['media'], name: 'hoi-doan' },
        overrideAccess: true,
      }))

    const existing = await req.payload.find({
      collection: 'media',
      limit: 1,
      overrideAccess: true,
      where: {
        and: [{ folder: { equals: folder.id } }, { filename: { equals: fileValue.name } }],
      },
    })

    if (existing.docs[0]) {
      return Response.json({ filename: fileValue.name, reused: true })
    }

    const data = Buffer.from(await fileValue.arrayBuffer())

    await req.payload.create({
      collection: 'media',
      data: { alt, folder: folder.id },
      file: {
        data,
        mimetype: fileValue.type,
        name: fileValue.name,
        size: data.byteLength,
      },
      overrideAccess: true,
    })

    return Response.json({ filename: fileValue.name, uploaded: true })
  },
}
