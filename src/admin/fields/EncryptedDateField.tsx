'use client'

import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'

import './EncryptedDateField.css'

export function EncryptedDateField({ field, path }: TextFieldClientProps) {
  const { errorMessage, setValue, showError, value } = useField<string>({ path })
  const description =
    typeof field.admin?.description === 'string' ? field.admin.description : undefined
  const readOnly = field.admin?.readOnly === true

  return (
    <div className={`encrypted-date-field field-type text${showError ? ' error' : ''}`}>
      <FieldLabel
        htmlFor={`field-${path.replaceAll('.', '__')}`}
        label={field.label}
        path={path}
        required={field.required}
      />
      <FieldError message={errorMessage} path={path} showError={showError} />
      <input
        disabled={readOnly}
        id={`field-${path.replaceAll('.', '__')}`}
        max="2100-12-31"
        min="1900-01-01"
        onChange={(event) => setValue(event.target.value)}
        type="date"
        value={value || ''}
      />
      {description ? (
        <FieldDescription description={description} marginPlacement="bottom" path={path} />
      ) : null}
    </div>
  )
}
