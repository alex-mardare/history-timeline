import { NextResponse } from 'next/server'

import { URLs } from '@/constants'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get('q')?.trim()

  if (!query) {
    return NextResponse.json({ error: 'Missing search query' }, { status: 400 })
  }

  const photonUrl = new URL(URLs.PHOTON_KOMOOT)
  photonUrl.searchParams.set('q', query)
  photonUrl.searchParams.set('limit', '10')
  photonUrl.searchParams.set('lang', 'en')

  try {
    const response = await fetch(photonUrl, {
      headers: { Accept: 'application/json' }
    })

    if (!response.ok) {
      console.error('Photon location search failed:', response.status)
      return NextResponse.json(
        { error: 'Location search provider failed' },
        { status: 502 }
      )
    }

    return NextResponse.json(await response.json())
  } catch (error) {
    console.error('Could not load Photon location data:', error)
    return NextResponse.json(
      { error: 'Location search provider is unavailable' },
      { status: 502 }
    )
  }
}
