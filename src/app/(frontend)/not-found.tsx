import React from 'react'

import { CMSLink } from '@/components/Link'

export default function NotFound() {
  return (
    <div className="container py-28">
      <div className="prose max-w-none">
        <h1 style={{ marginBottom: 0 }}>404</h1>
        <p className="mb-4">This page could not be found.</p>
      </div>
      <CMSLink type="custom" url="/" label="Go home" appearance="default" />
    </div>
  )
}
