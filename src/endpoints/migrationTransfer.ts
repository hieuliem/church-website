import crypto from 'node:crypto'

import type { CollectionSlug, Endpoint, GlobalSlug } from 'payload'

const allowedCollections = new Set<CollectionSlug>([
  'categories',
  'pages',
  'posts',
  'bulletins',
  'livestreams',
  'event-splashes',
])

const allowedGlobals = new Set<GlobalSlug>(['header', 'footer', 'homepage', 'contact-page'])

type MigrationBody = {
  action?: 'create' | 'global' | 'media' | 'update' | 'users'
  collection?: CollectionSlug
  data?: Record<string, unknown>
  global?: GlobalSlug
  id?: number | string
}

function isAuthorized(header: string | null): boolean {
  const secret = process.env.MIGRATION_SECRET
  const supplied = header?.startsWith('Bearer ') ? header.slice(7) : ''
  if (!secret || !supplied || secret.length !== supplied.length) return false
  return crypto.timingSafeEqual(Buffer.from(secret), Buffer.from(supplied))
}

export const migrationTransferEndpoint: Endpoint = {
  path: '/migration-transfer',
  method: 'post',
  handler: async (req) => {
    if (!isAuthorized(req.headers.get('authorization'))) {
      return Response.json({ message: 'Not found.' }, { status: 404 })
    }

    try {
      const body = (req.data || (req.json ? await req.json() : {})) as MigrationBody

      if (body.action === 'users') {
        const result = await req.payload.find({
          collection: 'users',
          depth: 0,
          limit: 100,
          overrideAccess: true,
        })

        return Response.json({
          docs: result.docs.map((user) => ({ id: user.id, name: user.name })),
        })
      }

      if (body.action === 'media') {
        if (!req.file) {
          return Response.json({ message: 'A media file is required.' }, { status: 400 })
        }

        const existing = await req.payload.find({
          collection: 'media',
          depth: 0,
          limit: 1,
          overrideAccess: true,
          where: { filename: { equals: req.file.name } },
        })

        if (existing.docs[0]) return Response.json({ doc: existing.docs[0], reused: true })

        const doc = await req.payload.create({
          collection: 'media',
          context: { disableRevalidate: true },
          data: body.data || {},
          depth: 0,
          file: req.file,
          overrideAccess: true,
        })

        return Response.json({ doc })
      }

      if (body.action === 'create' && body.collection && allowedCollections.has(body.collection)) {
        const doc = await req.payload.create({
          collection: body.collection,
          context: { disableRevalidate: true },
          data: body.data || {},
          depth: 0,
          draft: false,
          overrideAccess: true,
        })

        return Response.json({ doc })
      }

      if (
        body.action === 'update' &&
        body.collection &&
        body.id !== undefined &&
        allowedCollections.has(body.collection)
      ) {
        const doc = await req.payload.update({
          collection: body.collection,
          id: body.id,
          context: { disableRevalidate: true },
          data: body.data || {},
          depth: 0,
          draft: false,
          overrideAccess: true,
        })

        return Response.json({ doc })
      }

      if (body.action === 'global' && body.global && allowedGlobals.has(body.global)) {
        const doc = await req.payload.updateGlobal({
          slug: body.global,
          context: { disableRevalidate: true },
          data: body.data || {},
          depth: 0,
          overrideAccess: true,
        })

        return Response.json({ doc })
      }

      return Response.json({ message: 'Invalid migration operation.' }, { status: 400 })
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'Production migration operation failed.' })
      return Response.json({ message: 'Migration operation failed.' }, { status: 500 })
    }
  },
}
