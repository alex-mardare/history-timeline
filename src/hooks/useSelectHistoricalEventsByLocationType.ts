'use client'

import { notifications } from '@mantine/notifications'
import { PostgrestError } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { useShallow } from 'zustand/shallow'

import { ACCEPTED_OSM_VALUES } from '@/constants'
import {
  getHistoricalEventsByBoundingBox,
  getHistoricalEventsByPresentCountry
} from '@/queries/historicalEvents'
import { useStateStore } from '@/providers/storeProvider'
import { HistoricalEvent, LocationBoundary } from '@/types'
import { isPointInBoundary } from '@/utils/geometry'
import { noHistoricalEventsLoading } from '@/utils/notifications'

const useSelectHistoricalEventsByLocationType = (
  locationBoundary: LocationBoundary
) => {
  const { bounding_box, country_code, location_name, location_type } =
    locationBoundary
  const [south, north, west, east] = bounding_box
  const [historicalEvents, setHistoricalEvents] = useState<HistoricalEvent[]>(
    []
  )
  const [error, setError] = useState<PostgrestError | Error | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const { addLocationHistoricalEvents } = useStateStore(
    useShallow((state) => ({
      addLocationHistoricalEvents: state.addLocationHistoricalEvents
    }))
  )

  useEffect(() => {
    async function selectHistoricalEvents() {
      setIsLoading(true)
      const handleQuery = async (
        query: ReturnType<typeof getHistoricalEventsByPresentCountry>
      ) => {
        const { data, error } = await query
        if (error) {
          setError(error)
          notifications.show(noHistoricalEventsLoading)
        } else if (data) {
          const formattedEvents: HistoricalEvent[] = data.map((event) => ({
            ...event,
            presentCountry:
              event.historical_events_present_countries?.[0]
                ?.present_countries ?? null
          }))
          const eventsInBoundary =
            location_type === ACCEPTED_OSM_VALUES.COUNTRY
              ? formattedEvents
              : formattedEvents.filter(
                  (event) =>
                    event.eventLocation === location_name ||
                    (event.latitude !== null &&
                      event.longitude !== null &&
                      isPointInBoundary(
                        [event.longitude, event.latitude],
                        locationBoundary
                      ))
                )
          eventsInBoundary.forEach((event: HistoricalEvent) => {
            addLocationHistoricalEvents(event)
          })
          setHistoricalEvents(eventsInBoundary)
        }
      }

      if (location_type === ACCEPTED_OSM_VALUES.COUNTRY) {
        await handleQuery(getHistoricalEventsByPresentCountry(country_code))
      } else {
        await handleQuery(
          getHistoricalEventsByBoundingBox(
            [south, north, west, east],
            country_code,
            location_name
          )
        )
      }
    }

    selectHistoricalEvents()
      .catch((caughtError: unknown) => {
        const boundaryError =
          caughtError instanceof Error
            ? caughtError
            : new Error('Could not filter events by the selected boundary')
        setError(boundaryError)
        notifications.show({
          ...noHistoricalEventsLoading,
          message: boundaryError.message
        })
      })
      .finally(() => setIsLoading(false))
  }, [
    addLocationHistoricalEvents,
    east,
    location_type,
    north,
    country_code,
    locationBoundary,
    south,
    west
  ])

  return { historicalEvents, isLoading, error }
}

export { useSelectHistoricalEventsByLocationType }
