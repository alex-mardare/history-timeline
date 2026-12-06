import {
  Badge,
  CloseButton,
  Combobox,
  Group,
  InputBase,
  Text,
  useCombobox
} from '@mantine/core'
import { Search } from 'lucide-react'
import { Dispatch, SetStateAction, useRef, useState } from 'react'
import { useShallow } from 'zustand/shallow'

import { useLocationBoundarySearch } from '@/hooks/useLocationBoundarySearch'
import { useLocationSearch } from '@/hooks/useLocationSearch'
import { useStateStore } from '@/providers/storeProvider'
import { Location, LocationBoundary } from '@/types'
import { coordinatesFormatter } from '@/utils/formatter'
import { filterDuplicateLocations } from '@/utils/locationFilters'
import { mapLocationSubLabel } from '@/utils/locationMapper'

interface LocationSearchBarProps {
  searchText: string
  setSearchText: Dispatch<SetStateAction<string>>
}

type OnClickFocusEvent =
  React.FocusEvent<HTMLInputElement> | React.MouseEvent<HTMLInputElement>

function LocationSearchBar({
  searchText,
  setSearchText
}: LocationSearchBarProps) {
  const comboboxStore = useCombobox({
    onDropdownClose: () => comboboxStore.resetSelectedOption()
  })
  const setLocationBoundary = useStateStore(
    useShallow((state) => state.setLocationBoundary)
  )
  const [locations, setLocations] = useState<Location[]>([])
  const { searchLocationBoundary } = useLocationBoundarySearch()
  const { searchLocations } = useLocationSearch(setLocations)

  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  const clearLocationSearch = () => {
    setSearchText('')
    setLocations([])
  }

  const loadLocationLimits = (location: Location) => {
    searchLocationBoundary(location).then((result) => {
      if (result?.length > 0) {
        const locationBoundary: LocationBoundary = {
          bounding_box: result[0].boundingbox.map((coord: string) =>
            parseFloat(coord)
          ),
          coordinates: coordinatesFormatter(result[0].geojson.coordinates),
          country_code: result[0].address.country_code.toUpperCase(),
          location_name: location.name,
          location_type: location.type,
          type: result[0].geojson.type
        }
        setLocationBoundary(locationBoundary)
      }
    })
  }

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchValue = event.target.value
    if (searchValue.length > 0) {
      comboboxStore.openDropdown()
      comboboxStore.updateSelectedOptionIndex()
      setSearchText(event.currentTarget.value)

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      timeoutRef.current = setTimeout(() => {
        searchLocations(searchValue)
      }, 500)
    } else {
      clearLocationSearch()
      comboboxStore.closeDropdown()
    }
  }

  const onClickComboboxOption = (selectedLocation: Location) => {
    loadLocationLimits(selectedLocation)
  }

  const onClickFocus = (event: OnClickFocusEvent) => {
    const targetElement = event.target as HTMLInputElement
    if (targetElement.value.length > 0) {
      comboboxStore.openDropdown()
    }
  }

  const onOptionSubmit = (value: string) => {
    setSearchText(value)
    comboboxStore.closeDropdown()
  }

  const renderComboboxOptions = () => {
    if (locations.length > 0) {
      return filterDuplicateLocations(locations).map((location: Location) => {
        const subLabel = mapLocationSubLabel(location)
        return (
          <Combobox.Option
            key={location.osm_id}
            onClick={() => {
              onClickComboboxOption(location)
            }}
            value={location.name}
          >
            <Group justify="space-between" wrap="nowrap">
              <Group gap="sm" wrap="nowrap" style={{ flex: 1 }}>
                <div style={{ overflow: 'hidden' }}>
                  <Text size="sm" fw={500} truncate>
                    {location.name}
                  </Text>
                  {subLabel && (
                    <Text size="xs" c="dimmed" truncate>
                      {subLabel}
                    </Text>
                  )}
                </div>
              </Group>

              <Badge
                variant="light"
                color="gray"
                size="xs"
                style={{ flexShrink: 0 }}
              >
                {location.type.toUpperCase()}
              </Badge>
            </Group>
          </Combobox.Option>
        )
      })
    } else {
      return <Combobox.Empty>Nothing found</Combobox.Empty>
    }
  }
  const renderInputBaseRightSection = () => {
    if (searchText.length > 0) {
      return (
        <CloseButton
          aria-label="Clear value"
          onClick={() => clearLocationSearch()}
          onMouseDown={(
            event: React.MouseEvent<HTMLButtonElement, MouseEvent>
          ) => event.preventDefault()}
          size="sm"
        />
      )
    }
  }

  return (
    <Combobox onOptionSubmit={onOptionSubmit} store={comboboxStore}>
      <Combobox.Target>
        <InputBase
          leftSection={<Search />}
          onChange={onChange}
          onClick={onClickFocus}
          onFocus={onClickFocus}
          placeholder="Search locations"
          rightSection={renderInputBaseRightSection()}
          value={searchText}
        />
      </Combobox.Target>
      <Combobox.Dropdown>
        <Combobox.Options>{renderComboboxOptions()}</Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  )
}

export { LocationSearchBar }
