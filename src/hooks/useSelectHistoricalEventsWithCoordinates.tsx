'use client'

import { notifications } from '@mantine/notifications'
import { PostgrestError } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { useShallow } from 'zustand/shallow'

import { useStateStore } from '@/providers/storeProvider'
import { calculateMapCenter } from '@/utils/mapUtils'
import { noHistoricalEventsLoading } from '@/utils/notifications'
import { supabaseClient } from '@/utils/supabaseClient'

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
      const { data, error } = await supabaseClient
        .from('historical_events')
        .select(
          `id, name, eventDate:event_date, eventTime:event_time, description, latitude, longitude, eventLocation:event_location, realLocation:approximate_real_location,
                historicalEventCategory:historical_event_categories(name),
                historicalState:historical_states(name)
                `
        )
        .not('latitude', 'is', null)
        .not('longitude', 'is', null)
      if (error) {
        setError(error)
        const handleNoData = () => {
          notifications.show(noHistoricalEventsLoading)
        }
        handleNoData()
      } else {
        if (data) {
          setAllMapHistoricalEvents(data)
          setCurrentMapHistoricalEvents(data)

          const calculatedCenter = calculateMapCenter(data)
          setMapCenter(calculatedCenter)
          setEventsCalculatedCenter(calculatedCenter)
        }
      }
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
