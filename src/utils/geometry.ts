import { LocationBoundary, NestedPosition, Position } from '@/types'

type LinearRing = Position[]
type PolygonCoordinates = LinearRing[]

const isPosition = (coordinates: NestedPosition): coordinates is Position =>
  Array.isArray(coordinates) &&
  coordinates.length >= 2 &&
  typeof coordinates[0] === 'number' &&
  typeof coordinates[1] === 'number'

const isLinearRing = (coordinates: NestedPosition): coordinates is LinearRing =>
  Array.isArray(coordinates) &&
  coordinates.length >= 4 &&
  coordinates.every(
    (position) => typeof position !== 'number' && isPosition(position)
  )

const isPolygonCoordinates = (
  coordinates: NestedPosition
): coordinates is PolygonCoordinates =>
  Array.isArray(coordinates) &&
  coordinates.length > 0 &&
  coordinates.every((ring) => typeof ring !== 'number' && isLinearRing(ring))

const getRingPosition = (
  point: Position,
  ring: LinearRing
): 'inside' | 'outside' | 'boundary' => {
  const [longitude, latitude] = point
  let inside = false

  for (
    let index = 0, previous = ring.length - 1;
    index < ring.length;
    previous = index, index++
  ) {
    const [currentLongitude, currentLatitude] = ring[index]
    const [previousLongitude, previousLatitude] = ring[previous]
    const cross =
      (latitude - currentLatitude) * (previousLongitude - currentLongitude) -
      (longitude - currentLongitude) * (previousLatitude - currentLatitude)
    const tolerance = 1e-10

    if (
      Math.abs(cross) <= tolerance &&
      longitude >= Math.min(currentLongitude, previousLongitude) - tolerance &&
      longitude <= Math.max(currentLongitude, previousLongitude) + tolerance &&
      latitude >= Math.min(currentLatitude, previousLatitude) - tolerance &&
      latitude <= Math.max(currentLatitude, previousLatitude) + tolerance
    ) {
      return 'boundary'
    }

    const crossesLatitude =
      currentLatitude > latitude !== previousLatitude > latitude
    if (
      crossesLatitude &&
      longitude <
        ((previousLongitude - currentLongitude) *
          (latitude - currentLatitude)) /
          (previousLatitude - currentLatitude) +
          currentLongitude
    ) {
      inside = !inside
    }
  }

  return inside ? 'inside' : 'outside'
}

const isPointInPolygon = (point: Position, polygon: PolygonCoordinates) => {
  const [longitude, latitude] = point
  const anchorLongitude = polygon[0][0][0]
  let adjustedLongitude = longitude
  while (adjustedLongitude - anchorLongitude > 180) adjustedLongitude -= 360
  while (adjustedLongitude - anchorLongitude < -180) adjustedLongitude += 360

  const adjustedPoint: Position = [adjustedLongitude, latitude]
  const outerRingPosition = getRingPosition(adjustedPoint, polygon[0])
  if (outerRingPosition === 'outside') return false
  if (outerRingPosition === 'boundary') return true

  return !polygon.slice(1).some((ring) => {
    const ringPosition = getRingPosition(adjustedPoint, ring)
    return ringPosition === 'inside'
  })
}

const isPointInBoundary = (
  point: Position,
  boundary: LocationBoundary
): boolean => {
  if (boundary.type === 'Polygon') {
    if (!isPolygonCoordinates(boundary.coordinates)) {
      throw new Error('Invalid Polygon boundary coordinates')
    }
    return isPointInPolygon(point, boundary.coordinates)
  }

  if (boundary.type === 'MultiPolygon') {
    if (
      !Array.isArray(boundary.coordinates) ||
      boundary.coordinates.length === 0 ||
      !boundary.coordinates.every(
        (polygon) =>
          typeof polygon !== 'number' && isPolygonCoordinates(polygon)
      )
    ) {
      throw new Error('Invalid MultiPolygon boundary coordinates')
    }
    return boundary.coordinates.some((polygon) =>
      isPointInPolygon(point, polygon)
    )
  }

  throw new Error(`Unsupported boundary geometry: ${boundary.type}`)
}

export { isPointInBoundary }
