'use client'

import { notifications } from '@mantine/notifications'
import { PostgrestError } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { useShallow } from 'zustand/shallow'

import { useStateStore } from '@/providers/storeProvider'
import { calculateMapCenter } from '@/utils/mapUtils'
import { noHistoricalEventsLoading } from '@/utils/notifications'
import { getHistoricalEventsWithCoordinates } from '@/queries/historicalEvents'
import { HistoricalEvent } from '@/types'

const useSelectHistoricalEventsWithCoordinates = () => {
  const [error, setError] = useState<PostgrestError | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  const {
    setAllMapHistoricalEvents,
    setCurrentMapHistoricalEvents,
    setEventsCalculatedCenter,
    setMapCenter
  } = useStateStore(
    useShallow((state) => ({
      setAllMapHistoricalEvents: state.setAllMapHistoricalEvents,
      setCurrentMapHistoricalEvents: state.setCurrentMapHistoricalEvents,
      setEventsCalculatedCenter: state.setEventsCalculatedCenter,
      setMapCenter: state.setMapCenter
    }))
  )

  useEffect(() => {
    async function selectHistoricalEvents() {
      setIsLoading(true)
      const handleQuery = async (
        query: ReturnType<typeof getHistoricalEventsWithCoordinates>
      ) => {
        const { data, error } = await query
        if (error) {
          setError(error)
          const handleNoData = () => {
            notifications.show(noHistoricalEventsLoading)
          }
          handleNoData()
        } else if (data) {
          const formattedEvents: HistoricalEvent[] = data.map((event) => ({
            ...event,
            presentCountry:
              event.historical_events_present_countries?.[0]
                ?.present_countries ?? null
          }))

          setAllMapHistoricalEvents(formattedEvents)
          setCurrentMapHistoricalEvents(formattedEvents)

          const calculatedCenter = calculateMapCenter(formattedEvents)
          setMapCenter(calculatedCenter)
          setEventsCalculatedCenter(calculatedCenter)
        }
      }

      await handleQuery(getHistoricalEventsWithCoordinates())
    }

    selectHistoricalEvents().finally(() => setIsLoading(false))
  }, [
    setAllMapHistoricalEvents,
    setCurrentMapHistoricalEvents,
    setEventsCalculatedCenter,
    setMapCenter
  ])

  return { isLoading, error }
}

export { useSelectHistoricalEventsWithCoordinates }
