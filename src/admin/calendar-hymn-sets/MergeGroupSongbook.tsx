'use client'

import { useState } from 'react'
import { Button, useDocumentInfo, useField } from '@payloadcms/ui'

type MergeResponse = {
  error?: string
  songbookPDFURL?: string
}

export function MergeGroupSongbook() {
  const { id } = useDocumentInfo()
  const { setValue } = useField<string>({ path: 'songbookPDFURL' })
  const [isMerging, setIsMerging] = useState(false)
  const [message, setMessage] = useState('')

  async function mergeSongbook() {
    if (!id) return

    setIsMerging(true)
    setMessage('')

    try {
      const response = await fetch(`/api/calendar-hymn-sets/${id}/merge-songbook`, {
        method: 'POST',
        credentials: 'same-origin',
      })
      const result = (await response.json()) as MergeResponse

      if (!response.ok) {
        throw new Error(result.error || `Could not combine PDFs (${response.status}).`)
      }
      if (!result.songbookPDFURL) {
        throw new Error('The combined PDF was created, but its URL was not returned.')
      }

      setValue(result.songbookPDFURL)
      setMessage('Combined PDF saved to Group Songbook PDF.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not combine the hymn PDFs.')
    } finally {
      setIsMerging(false)
    }
  }

  return (
    <div className="field-type">
      <Button buttonStyle="secondary" disabled={!id || isMerging} onClick={mergeSongbook}>
        {isMerging ? 'Combining PDFs…' : 'Combine Hymn PDFs'}
      </Button>
      {!id ? (
        <p className="field-description">Save this song set before combining its hymn PDFs.</p>
      ) : message ? (
        <p aria-live="polite" className="field-description">
          {message}
        </p>
      ) : null}
    </div>
  )
}
