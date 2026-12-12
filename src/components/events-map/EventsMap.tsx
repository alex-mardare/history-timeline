import 'leaflet/dist/leaflet.css'

import { useEffect, useState } from 'react'
import { GeoJSON, MapContainer, TileLayer, ZoomControl } from 'react-leaflet'
import { useShallow } from 'zustand/shallow'

import { EventCard } from '@/components/event-display/EventCard'
import { EventMarkers } from '@/components/events-map/EventMarkers'
import { MapController } from '@/components/events-map/MapController'
import { EventsTimeline } from '@/components/events-timeline/EventsTimeline'
import { SearchArea } from '@/components/search-area/SearchArea'
import { MAP_ZOOM_LEVEL } from '@/constants'
import { useStateStore } from '@/providers/storeProvider'
import type { HistoricalEvent } from '@/types'

import styles from './EventsMap.module.css'

function EventsMap(): React.JSX.Element {
  const {
    activeEventId,
    currentMapHistoricalEvents,
    locationHistoricalEvents,
    locationBoundary,
    mapCenter
  } = useStateStore(
    useShallow((state) => ({
      activeEventId: state.activeEventId,
      currentMapHistoricalEvents: state.currentMapHistoricalEvents,
      locationHistoricalEvents: state.locationHistoricalEvents,
      locationBoundary: state.locationBoundary,
      mapCenter: state.mapCenter
    }))
  )
  const [activeEvent, setActiveEvent] = useState<HistoricalEvent | undefined>(
    undefined
  )

  const historicalEvents = Array.from(currentMapHistoricalEvents.values())

  useEffect(() => {
    setActiveEvent(locationHistoricalEvents.get(activeEventId))
  }, [activeEventId, locationHistoricalEvents])

  return (
    <>
      <SearchArea {...{ historicalEvents }} />
      <MapContainer
        center={[mapCenter?.lat, mapCenter?.long]}
        className={styles['events-map-container']}
        zoom={MAP_ZOOM_LEVEL.DEFAULT_ZOOM_LEVEL}
        zoomControl={false}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <EventMarkers {...{ historicalEvents }} />
        <ZoomControl position="topright" />
        <MapController />
        {locationBoundary && (
          <GeoJSON
            data={locationBoundary}
            key={locationBoundary.country_code}
            style={{
              color: '#228be6',
              weight: 3,
              opacity: 1,
              fillColor: '#228be6',
              fillOpacity: 0.35
            }}
          />
        )}
        {locationBoundary && (
          <EventsTimeline locationBoundary={locationBoundary} />
        )}
        <EventCard event={activeEvent} />
      </MapContainer>
    </>
  )
}

export default EventsMap
