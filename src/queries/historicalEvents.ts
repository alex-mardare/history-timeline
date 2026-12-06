import { supabaseClient } from '@/utils/supabaseClient'
import { LocationBoundary } from '@/types'

const getHistoricalEventsByPresentCountry = (countryCode: string) =>
  supabaseClient
    .from('historical_events')
    .select(
      `id, name, eventDate:event_date, eventTime:event_time, description, latitude, longitude, eventLocation:event_location, realLocation:approximate_real_location,
        historicalEventCategory:historical_event_categories(name),
        historicalState:historical_states(name),
        historical_events_present_countries!inner(present_countries!inner(name, country_code))`
    )
    .eq(
      'historical_events_present_countries.present_countries.country_code',
      countryCode
    )
    .order('event_date_sort_key', { ascending: true })

const getHistoricalEventsByBoundingBox = (
  boundingBox: LocationBoundary['bounding_box'],
  countryCode: string,
  locationName: string
) => {
  const [south, north, west, east] = boundingBox
  const escapedLocationName = locationName
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')

  return supabaseClient
    .from('historical_events')
    .select(
      `id, name, eventDate:event_date, eventTime:event_time, description, latitude, longitude, eventLocation:event_location, realLocation:approximate_real_location,
        historicalEventCategory:historical_event_categories(name),
        historicalState:historical_states(name),
        historical_events_present_countries(present_countries(name, country_code))`
    )
    .or(
      `and(latitude.gte.${south},latitude.lte.${north},longitude.gte.${west},longitude.lte.${east}),event_location.eq."${escapedLocationName}"`
    )
    .eq(
      'historical_events_present_countries.present_countries.country_code',
      countryCode
    )
    .order('event_date_sort_key', { ascending: true })
}

export { getHistoricalEventsByBoundingBox, getHistoricalEventsByPresentCountry }
