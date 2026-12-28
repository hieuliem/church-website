'use client'

import { useState } from 'react'
import { Button, useDocumentInfo, useField } from '@payloadcms/ui'

import { getGoogleDriveFileID } from '@/features/calendar/lib/hymnAudio'

type ImportResponse = {
  error?: string
  filename?: string
  mediaId?: number | string
  mediaURL?: string
}

export function ImportDriveMP3() {
  const { id } = useDocumentInfo()
  const { value: mp3URL } = useField<string>({ path: 'mp3URL' })
  const { setValue: setMP3 } = useField<number | string | null>({ path: 'mp3' })
  const [isImporting, setIsImporting] = useState(false)
  const [message, setMessage] = useState('')

  const hasDriveLink = Boolean(getGoogleDriveFileID(mp3URL))

  async function importFromDrive() {
    if (!id || !hasDriveLink) return

    setIsImporting(true)
    setMessage('')

    try {
      const response = await fetch(`/api/hymns/${id}/import-drive-mp3`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: mp3URL }),
      })
      const result = (await response.json()) as ImportResponse

      if (!response.ok) {
        throw new Error(result.error || `Could not import MP3 (${response.status}).`)
      }
      if (!result.mediaId) {
        throw new Error('MP3 was downloaded, but the Media ID was not returned.')
      }

      setMP3(result.mediaId)
      setMessage(
        `Imported ${result.filename ?? 'MP3'} into Media and linked it to Song MP3 File. Save/publish when ready.`,
      )
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not import MP3 from Google Drive.')
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <div className="field-type">
      <Button
        buttonStyle="secondary"
        disabled={!id || !hasDriveLink || isImporting}
        onClick={importFromDrive}
      >
        {isImporting ? 'Importing MP3 from Drive…' : 'Import MP3 from Google Drive'}
      </Button>

      {!id ? (
        <p className="field-description">
          Save this hymn first, then paste a Google Drive MP3 link above to import it directly into
          Media.
        </p>
      ) : !hasDriveLink ? (
        <p className="field-description">
          Paste a Google Drive file link in Song Audio Link above to copy the MP3 directly into
          Media for reliable playback across all browsers.
        </p>
      ) : message ? (
        <p aria-live="polite" className="field-description">
          {message}
        </p>
      ) : null}
    </div>
  )
}
