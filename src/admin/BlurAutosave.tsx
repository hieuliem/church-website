'use client'

import {
  useConfig,
  useDocumentInfo,
  useForm,
  useFormModified,
  useFormProcessing,
  useFormSubmitted,
  useLocale,
} from '@payloadcms/ui'
import { formatAdminURL, hasDraftValidationEnabled } from 'payload/shared'
import { useEffect, useRef, useState } from 'react'

export function BlurAutosave() {
  const { config } = useConfig()
  const {
    collectionSlug,
    docConfig,
    globalSlug,
    id,
    mostRecentVersionIsAutosaved,
    setMostRecentVersionIsAutosaved,
    setUnpublishedVersionCount,
  } = useDocumentInfo()
  const { formRef, isValid, setBackgroundProcessing, submit } = useForm()
  const modified = useFormModified()
  const processing = useFormProcessing()
  const submitted = useFormSubmitted()
  const locale = useLocale()
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const savingRef = useRef(false)
  const pendingSaveRef = useRef(false)
  const mountedRef = useRef(true)
  const stateRef = useRef({
    collectionSlug,
    docConfig,
    globalSlug,
    id,
    isValid,
    modified,
    mostRecentVersionIsAutosaved,
    processing,
    setBackgroundProcessing,
    setMostRecentVersionIsAutosaved,
    setUnpublishedVersionCount,
    submit,
    submitted,
  })

  useEffect(() => {
    stateRef.current = {
      collectionSlug,
      docConfig,
      globalSlug,
      id,
      isValid,
      modified,
      mostRecentVersionIsAutosaved,
      processing,
      setBackgroundProcessing,
      setMostRecentVersionIsAutosaved,
      setUnpublishedVersionCount,
      submit,
      submitted,
    }
  })

  useEffect(() => {
    mountedRef.current = true
    const form = formRef.current
    if (!form) return

    const save = async () => {
      timeoutRef.current = null
      const current = stateRef.current
      if (!current.modified || !current.id || current.processing) return
      if (savingRef.current) {
        pendingSaveRef.current = true
        return
      }

      const validateOnDraft = current.docConfig
        ? hasDraftValidationEnabled(current.docConfig)
        : false
      if (current.submitted && !current.isValid && validateOnDraft) return

      let url: string | undefined
      let method: 'PATCH' | 'POST' | undefined
      if (current.collectionSlug) {
        url = formatAdminURL({
          apiRoute: config.routes.api,
          path: `/${current.collectionSlug}/${current.id}`,
        })
        method = 'PATCH'
      } else if (current.globalSlug) {
        url = formatAdminURL({
          apiRoute: config.routes.api,
          path: `/globals/${current.globalSlug}`,
        })
        method = 'POST'
      }
      if (!url || !method) return

      const params = new URLSearchParams({
        autosave: 'true',
        depth: '0',
        draft: 'true',
        'fallback-locale': 'null',
      })
      if (locale.code) params.set('locale', locale.code)

      savingRef.current = true
      setSaving(true)
      setSaveError(null)
      current.setBackgroundProcessing(true)

      try {
        const result = await current.submit({
          acceptValues: { overrideLocalChanges: false },
          action: `${url}?${params.toString()}`,
          context: {
            getDocPermissions: false,
            incrementVersionCount: !current.mostRecentVersionIsAutosaved,
          },
          disableFormWhileProcessing: false,
          disableSuccessStatus: true,
          method,
          overrides: { _status: 'draft' },
          skipValidation: !validateOnDraft,
        })

        if (result?.res.ok && !current.mostRecentVersionIsAutosaved) {
          current.setMostRecentVersionIsAutosaved(true)
          current.setUnpublishedVersionCount((count) => count + 1)
        } else if (result && !result.res.ok && mountedRef.current) {
          setSaveError('Could not save changes. Check for field errors and try again.')
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error'
        if (mountedRef.current) setSaveError(`Could not save changes: ${message}`)
      } finally {
        current.setBackgroundProcessing(false)
        savingRef.current = false
        if (mountedRef.current) setSaving(false)
        if (pendingSaveRef.current) {
          pendingSaveRef.current = false
          timeoutRef.current = setTimeout(() => {
            void save()
          }, 150)
        }
      }
    }

    const handleFocusOut = (event: FocusEvent) => {
      const target = event.target
      if (!(target instanceof HTMLElement) || !form.contains(target)) return
      if (event.relatedTarget instanceof HTMLElement && event.relatedTarget.closest('.doc-controls')) {
        return
      }

      const isEditable =
        target.isContentEditable ||
        (target instanceof HTMLInputElement &&
          !['hidden', 'button', 'submit', 'reset', 'file'].includes(target.type)) ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      if (!isEditable) return

      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => {
        void save()
      }, 150)
    }

    form.addEventListener('focusout', handleFocusOut)

    return () => {
      mountedRef.current = false
      form.removeEventListener('focusout', handleFocusOut)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [config.routes.api, formRef, locale.code])

  return saving || saveError ? (
    <span aria-live="polite" role={saveError ? 'alert' : 'status'}>
      {saveError ?? 'Saving…'}
    </span>
  ) : null
}
