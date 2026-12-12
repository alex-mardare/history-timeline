import { createStore } from 'zustand/vanilla'

import {
  HistoricalEvent,
  LocationBoundary,
  MapCenter,
  SearchType
} from '@/types'

export type Actions = {
  resetLocationHistoricalEvents: () => void
  setActiveEventId: (eventId: number) => void
  setAllMapHistoricalEvents: (historicalEvents: HistoricalEvent[]) => void
  setCurrentMapHistoricalEvents: (historicalEvents: HistoricalEvent[]) => void
  setEventsCalculatedCenter: (center: MapCenter) => void
  setLocationHistoricalEvents: (historicalEvents: HistoricalEvent[]) => void
  setLocationBoundary: (locationBoundary: LocationBoundary | null) => void
  setMapCenter: (mapCenter: MapCenter) => void
  setSearchType: (searchType: SearchType) => void
}
export type State = {
  activeEventId: number
  allMapHistoricalEvents: Map<number, HistoricalEvent>
  currentMapHistoricalEvents: Map<number, HistoricalEvent>
  eventsCalculatedCenter: MapCenter
  locationHistoricalEvents: Map<number, HistoricalEvent>
  locationBoundary: LocationBoundary | null
  mapCenter: MapCenter
  searchType: SearchType
}
export type Store = State & Actions

export const defaultInitState: State = {
  activeEventId: 0,
  allMapHistoricalEvents: new Map(),
  currentMapHistoricalEvents: new Map(),
  eventsCalculatedCenter: { lat: 0, long: 0, zoom: 0 },
  locationHistoricalEvents: new Map(),
  locationBoundary: null,
  mapCenter: { lat: 0, long: 0, zoom: 0 },
  searchType: 'event'
}

export const createStateStore = (initState: State = defaultInitState) => {
  return createStore<Store>()((set) => ({
    ...initState,
    resetLocationHistoricalEvents: () =>
      set({ locationHistoricalEvents: new Map() }),
    setActiveEventId: (eventId: number) => set({ activeEventId: eventId }),
    setAllMapHistoricalEvents: (historicalEvents: HistoricalEvent[]) =>
      set({
        allMapHistoricalEvents: new Map(
          historicalEvents.map((event) => [event.id, event])
        )
      }),
    setCurrentMapHistoricalEvents: (historicalEvents: HistoricalEvent[]) =>
      set({
        currentMapHistoricalEvents: new Map(
          historicalEvents.map((event) => [event.id, event])
        )
      }),
    setEventsCalculatedCenter: (center: MapCenter) =>
      set({ eventsCalculatedCenter: center }),
    setLocationBoundary: (locationBoundary: LocationBoundary | null) =>
      set({ locationBoundary: locationBoundary }),
    setLocationHistoricalEvents: (historicalEvents: HistoricalEvent[]) =>
      set({
        locationHistoricalEvents: new Map(
          historicalEvents.map((event) => [event.id, event])
        )
      }),
    setMapCenter: (mapCenter: MapCenter) => set({ mapCenter: mapCenter }),
    setSearchType: (searchType: SearchType) => set({ searchType: searchType })
  }))
}
