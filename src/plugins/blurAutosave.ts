import type { Plugin } from 'payload'

const blurAutosaveComponent = '/admin/BlurAutosave#BlurAutosave'

function disableIntervalAutosave(
  drafts: boolean | { autosave?: boolean | { interval?: number } } | undefined,
) {
  if (!drafts || (drafts !== true && drafts.autosave === false)) return null
  const draftOptions = drafts === true ? {} : drafts

  return {
    ...draftOptions,
    autosave: false,
  }
}

export const blurAutosavePlugin: Plugin = (config) => ({
  ...config,
  collections: config.collections?.map((collection) => {
    const versions = collection.versions
    if (!versions || versions === true) return collection

    const drafts = versions.drafts
    if (!drafts) return collection

    const blurDrafts = disableIntervalAutosave(drafts)
    if (!blurDrafts) return collection

    return {
      ...collection,
      versions: {
        ...versions,
        drafts: blurDrafts,
      },
      admin: {
        ...collection.admin,
        components: {
          ...collection.admin?.components,
          edit: {
            ...collection.admin?.components?.edit,
            beforeDocumentControls: [
              ...(collection.admin?.components?.edit?.beforeDocumentControls ?? []),
              blurAutosaveComponent,
            ],
          },
        },
      },
    }
  }),
  globals: config.globals?.map((global) => {
    const versions = global.versions
    if (!versions || versions === true) return global

    const drafts = versions.drafts
    if (!drafts) return global

    const blurDrafts = disableIntervalAutosave(drafts)
    if (!blurDrafts) return global

    return {
      ...global,
      versions: {
        ...versions,
        drafts: blurDrafts,
      },
      admin: {
        ...global.admin,
        components: {
          ...global.admin?.components,
          elements: {
            ...global.admin?.components?.elements,
            beforeDocumentControls: [
              ...(global.admin?.components?.elements?.beforeDocumentControls ?? []),
              blurAutosaveComponent,
            ],
          },
        },
      },
    }
  }),
})
