import { Dispatch, SetStateAction, useRef } from 'react'

import type { Location, PhotonLocation } from '@/types'
import { locationSearchFormatter } from '@/utils/formatter'
import { filterLocationTypeByCountry } from '@/utils/locationFilters'
import { mapPhotonLocation } from '@/utils/locationMapper'

export const useLocationSearch = (
  setLocations: Dispatch<SetStateAction<Location[]>>
) => {
  const abortControllerRef = useRef<AbortController | null>(null)

  const searchLocations = async (locationName: string) => {
    setLocations([])
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    const abortController = new AbortController()
    abortControllerRef.current = abortController
    try {
      const formattedLocationName = locationSearchFormatter(locationName)
      const params = new URLSearchParams({ q: formattedLocationName })
      const response = await fetch(`/api/location-search?${params}`, {
        signal: abortController.signal
      })

      if (!response.ok) {
        throw new Error(`Location search failed with status ${response.status}`)
      }

      const data = await response.json()
      data?.features?.forEach((feature: PhotonLocation) => {
        if (!!filterLocationTypeByCountry(feature)) {
          setLocations((prevLocations: Location[]) => [
            ...prevLocations,
            mapPhotonLocation(feature)
          ])
        }
      })
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return
      }
      console.error('Could not load location data:', error)
    }
  }

  return { searchLocations }
}
