/* eslint-disable @typescript-eslint/no-explicit-any -- Payload field schemas are traversed dynamically. */
import fs from 'node:fs/promises'
import path from 'node:path'

import configPromise from '../src/payload.config.ts'

const projectRoot = process.cwd()
const sourceURL = process.env.TRANSFER_SOURCE_URL || 'http://localhost:3000'
const productionURL = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
const apply = process.argv.includes('--apply')
let authorization = ''

const collectionOrder = [
  'categories',
  'pages',
  'posts',
  'bulletins',
  'livestreams',
  'event-splashes',
] as const
const globalOrder = ['header', 'footer', 'homepage', 'contact-page'] as const

type Json = any
type IDMap = Map<string, string | number>

const maps = new Map<string, IDMap>()
const sourceCollections = new Map<string, Json[]>()
const sourceGlobals = new Map<string, Json>()

function idMap(slug: string): IDMap {
  let map = maps.get(slug)
  if (!map) {
    map = new Map()
    maps.set(slug, map)
  }
  return map
}

async function fetchJSON(url: string): Promise<Json> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Source request failed (${response.status}): ${url}`)
  return response.json()
}

async function productionRequest(pathname: string, init: RequestInit = {}): Promise<Json> {
  const headers = new Headers(init.headers)
  if (authorization) headers.set('authorization', authorization)
  const response = await fetch(`${productionURL}${pathname}`, { ...init, headers })
  const text = await response.text()
  let body: Json = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = text
  }
  if (!response.ok) {
    throw new Error(
      `Production request failed (${response.status}) ${pathname}: ${JSON.stringify(body)}`,
    )
  }
  return body
}

async function readSource(): Promise<void> {
  for (const slug of ['media', ...collectionOrder]) {
    const response = await fetchJSON(`${sourceURL}/api/${slug}?limit=1000&depth=0&sort=createdAt`)
    sourceCollections.set(slug, response.docs || [])
  }

  for (const slug of globalOrder) {
    sourceGlobals.set(slug, await fetchJSON(`${sourceURL}/api/globals/${slug}?depth=0`))
  }
}

function relationID(value: Json): string | number | null {
  if (value === null || value === undefined) return null
  if (typeof value === 'object') return value.id ?? value.value ?? null
  return value
}

function mapRelation(relationTo: string, value: Json, allowMissing: boolean): Json {
  if (value === null || value === undefined) return value
  const sourceID = relationID(value)
  if (sourceID === null) return null
  const destinationID = idMap(relationTo).get(String(sourceID))
  if (destinationID !== undefined) return destinationID
  if (allowMissing) return undefined
  throw new Error(`No destination mapping for ${relationTo}:${sourceID}`)
}

function remapRichText(value: Json, allowMissing: boolean): Json {
  if (Array.isArray(value)) {
    return value
      .map((item) => remapRichText(item, allowMissing))
      .filter((item) => item !== undefined)
  }
  if (!value || typeof value !== 'object') return value

  const output: Json = {}
  for (const [key, child] of Object.entries(value)) {
    output[key] = remapRichText(child, allowMissing)
  }

  if (typeof output.relationTo === 'string' && 'value' in output) {
    const mapped = mapRelation(output.relationTo, output.value, allowMissing)
    if (mapped === undefined) return undefined
    output.value = mapped
  }
  return output
}

function transformFields(fields: Json[], source: Json, allowMissing: boolean): Json {
  const output: Json = {}

  const assignNested = (nested: Json) => {
    for (const [key, value] of Object.entries(nested)) {
      if (value !== undefined) output[key] = value
    }
  }

  for (const field of fields || []) {
    if (field.type === 'tabs') {
      for (const tab of field.tabs || []) {
        if (tab.name) {
          const value = source?.[tab.name]
          if (value !== undefined)
            output[tab.name] = transformFields(tab.fields, value || {}, allowMissing)
        } else {
          assignNested(transformFields(tab.fields, source, allowMissing))
        }
      }
      continue
    }

    if (['row', 'collapsible'].includes(field.type)) {
      assignNested(transformFields(field.fields, source, allowMissing))
      continue
    }

    if (!field.name) continue
    const value = source?.[field.name]
    if (value === undefined) continue

    if (field.type === 'group') {
      output[field.name] = transformFields(field.fields, value || {}, allowMissing)
    } else if (field.type === 'array') {
      output[field.name] = Array.isArray(value)
        ? value.map((row) => ({ ...transformFields(field.fields, row, allowMissing), id: row.id }))
        : value
    } else if (field.type === 'blocks') {
      output[field.name] = Array.isArray(value)
        ? value.map((block) => {
            const blockConfig = (field.blocks || []).find(
              (item: Json) => item.slug === block.blockType,
            )
            if (!blockConfig) return remapRichText(block, allowMissing)
            return {
              ...transformFields(blockConfig.fields, block, allowMissing),
              blockType: block.blockType,
              blockName: block.blockName,
              id: block.id,
            }
          })
        : value
    } else if (field.type === 'upload') {
      output[field.name] = mapRelation(field.relationTo, value, allowMissing)
    } else if (field.type === 'relationship') {
      if (Array.isArray(value)) {
        output[field.name] = value
          .map((item) => {
            if (Array.isArray(field.relationTo)) {
              const relationTo = item.relationTo
              const mapped = mapRelation(relationTo, item.value, allowMissing)
              return mapped === undefined ? undefined : { relationTo, value: mapped }
            }
            return mapRelation(field.relationTo, item, allowMissing)
          })
          .filter((item) => item !== undefined)
      } else if (Array.isArray(field.relationTo)) {
        const relationTo = value.relationTo
        const mapped = mapRelation(relationTo, value.value, allowMissing)
        output[field.name] = mapped === undefined ? undefined : { relationTo, value: mapped }
      } else {
        output[field.name] = mapRelation(field.relationTo, value, allowMissing)
      }
    } else if (field.type === 'richText') {
      output[field.name] = remapRichText(value, allowMissing)
    } else if (field.name !== 'populatedAuthors') {
      output[field.name] = value
    }
  }

  if (source?._status) output._status = source._status
  return output
}

function collectionFields(payload: Json, slug: string): Json[] {
  const config = payload.config.collections.find((item: Json) => item.slug === slug)
  if (!config) throw new Error(`Missing destination collection config: ${slug}`)
  return config.fields
}

function globalFields(payload: Json, slug: string): Json[] {
  const config = payload.config.globals.find((item: Json) => item.slug === slug)
  if (!config) throw new Error(`Missing destination global config: ${slug}`)
  return config.fields
}

function findExisting(docs: Json[], slug: string, doc: Json): Json | null {
  if (slug === 'categories' || slug === 'pages' || slug === 'posts') {
    return docs.find((item) => item.slug === doc.slug) || null
  } else if (slug === 'bulletins') {
    return docs.find((item) => item.issueDate === doc.issueDate) || null
  } else if (slug === 'livestreams') {
    return (
      docs.find((item) => item.youtubeURL === doc.youtubeURL && item.startAt === doc.startAt) ||
      null
    )
  } else if (slug === 'event-splashes') {
    return docs.find((item) => item.title === doc.title && item.startsAt === doc.startsAt) || null
  }
  return null
}

async function mapProductionUsers(): Promise<void> {
  const users = await productionRequest('/api/migration-transfer', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ action: 'users' }),
  })
  const hints = new Map<string, string>()
  for (const post of sourceCollections.get('posts') || []) {
    for (const author of post.populatedAuthors || []) hints.set(String(author.id), author.name)
  }

  for (const [sourceID, name] of hints) {
    const matches = users.docs.filter((user: Json) => user.name === name)
    const destination =
      matches.length === 1 ? matches[0] : users.docs.length === 1 ? users.docs[0] : null
    if (!destination) throw new Error(`Could not safely match source author ${name}`)
    idMap('users').set(sourceID, destination.id)
  }
}

async function transferMedia(): Promise<number> {
  let created = 0
  const existing = (await productionRequest('/api/media?limit=1000&depth=0')).docs || []
  for (const doc of sourceCollections.get('media') || []) {
    const matched = existing.find((item: Json) => item.filename === doc.filename)
    if (matched) {
      idMap('media').set(String(doc.id), matched.id)
      continue
    }

    const filePath = path.join(projectRoot, 'public/media', doc.filename)
    const data = await fs.readFile(filePath)
    const form = new FormData()
    form.append(
      '_payload',
      JSON.stringify({
        action: 'media',
        data: {
          alt: doc.alt,
          caption: doc.caption,
          editorialCaption: doc.editorialCaption,
          credit: doc.credit,
          location: doc.location,
          takenAt: doc.takenAt,
        },
      }),
    )
    form.append('file', new File([data], doc.filename, { type: doc.mimeType }))
    const response = await productionRequest('/api/migration-transfer', {
      method: 'POST',
      body: form,
    })
    const destination = response.doc || response
    idMap('media').set(String(doc.id), destination.id)
    created += 1
    console.log(`media ${doc.filename}`)
  }
  return created
}

async function transferCollections(payload: Json): Promise<number> {
  let created = 0
  for (const slug of collectionOrder) {
    const fields = collectionFields(payload, slug)
    const existing = (await productionRequest(`/api/${slug}?limit=1000&depth=0`)).docs || []
    for (const doc of sourceCollections.get(slug) || []) {
      let destination = findExisting(existing, slug, doc)
      if (!destination) {
        const response = await productionRequest('/api/migration-transfer', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            action: 'create',
            collection: slug,
            data: transformFields(fields, doc, true),
          }),
        })
        destination = response.doc || response
        created += 1
        console.log(`${slug} ${doc.slug || doc.title || doc.id}`)
      }
      idMap(slug).set(String(doc.id), destination.id)
    }
  }

  for (const slug of collectionOrder) {
    const fields = collectionFields(payload, slug)
    for (const doc of sourceCollections.get(slug) || []) {
      const destinationID = idMap(slug).get(String(doc.id))
      await productionRequest('/api/migration-transfer', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          collection: slug,
          id: destinationID,
          data: transformFields(fields, doc, false),
        }),
      })
    }
  }
  return created
}

async function transferGlobals(payload: Json): Promise<void> {
  for (const slug of globalOrder) {
    const source = sourceGlobals.get(slug)
    await productionRequest('/api/migration-transfer', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        action: 'global',
        global: slug,
        data: transformFields(globalFields(payload, slug), source, false),
      }),
    })
    console.log(`global ${slug}`)
  }
}

await readSource()

const inventory = Object.fromEntries([
  ...[...sourceCollections.entries()].map(([slug, docs]) => [slug, docs.length]),
  ...globalOrder.map((slug) => [`global:${slug}`, sourceGlobals.has(slug) ? 1 : 0]),
])
console.log(JSON.stringify({ sourceURL, apply, inventory }, null, 2))

if (!apply) process.exit(0)
if (!productionURL.startsWith('https://'))
  throw new Error('Invalid production NEXT_PUBLIC_SERVER_URL')
if (!process.env.MIGRATION_SECRET) throw new Error('Missing temporary MIGRATION_SECRET')

authorization = `Bearer ${process.env.MIGRATION_SECRET}`
const payload = { config: await configPromise }
await mapProductionUsers()
const mediaCreated = await transferMedia()
const docsCreated = await transferCollections(payload)
await transferGlobals(payload)
console.log(JSON.stringify({ complete: true, mediaCreated, docsCreated }, null, 2))

process.exit(0)
