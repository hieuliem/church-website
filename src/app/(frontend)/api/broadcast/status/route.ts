import { NextResponse } from 'next/server'

import { getBroadcastHealth } from '@/integrations/broadcast/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const health = await getBroadcastHealth()

    return NextResponse.json(health, {
      headers: {
        'Cache-Control': 'no-store',
      },
    })
  } catch (error) {
    console.error('[BroadcastStatus] Health check failed.', error)

    return NextResponse.json(
      {
        status: 'offline',
        message: 'The broadcast health check could not be completed.',
        checkedAt: new Date().toISOString(),
      },
      {
        status: 503,
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    )
  }
}
