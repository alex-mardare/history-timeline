import {
  CloseButton,
  Combobox,
  Group,
  Image,
  InputBase,
  Text,
  useCombobox
} from '@mantine/core'
import { Search } from 'lucide-react'
import { Dispatch, SetStateAction, useEffect, useState } from 'react'
import { useShallow } from 'zustand/shallow'

import { DROPDOWM_OPTIONS_LIMIT, MAP_ZOOM_LEVEL } from '@/constants'
import { useStateStore } from '@/providers/storeProvider'
import { HistoricalEvent } from '@/types'

import styles from './EventSearchBar.module.css'

interface EventSearchBarProps {
  historicalEvents: HistoricalEvent[]
  searchText: string
  setSearchText: Dispatch<SetStateAction<string>>
}

type OnClickFocusEvent =
  React.FocusEvent<HTMLInputElement> | React.MouseEvent<HTMLInputElement>

function EventSearchBar({
  historicalEvents,
  searchText,
  setSearchText
}: EventSearchBarProps) {
  const comboboxStore = useCombobox({
    onDropdownClose: () => comboboxStore.resetSelectedOption()
  })
  const { currentMapHistoricalEvents, mapCenter, setMapCenter } = useStateStore(
    useShallow((state) => ({
      currentMapHistoricalEvents: state.currentMapHistoricalEvents,
      mapCenter: state.mapCenter,
      setMapCenter: state.setMapCenter
    }))
  )

  const [events, setEvents] = useState<HistoricalEvent[]>([])

  useEffect(() => {
    setEvents(
      historicalEvents.filter(
        (event: HistoricalEvent) => event.latitude && event.longitude
      )
    )
  }, [historicalEvents])

  const centerMapOnEvent = (eventId: number) => {
    const selectedEvent = currentMapHistoricalEvents.get(eventId)
    setMapCenter({
      lat: selectedEvent?.latitude ?? mapCenter.lat,
      long: selectedEvent?.longitude ?? mapCenter.long,
      zoom: MAP_ZOOM_LEVEL.EVENT_ZOOM_LEVEL
    })
  }
  const filterEventNames = () => {
    const result: HistoricalEvent[] = []
    for (let i = 0; i < events.length; i++) {
      if (result.length === DROPDOWM_OPTIONS_LIMIT) {
        break
      }
      if (
        events[i].name.toLowerCase().includes(searchText.toLowerCase().trim())
      ) {
        result.push(events[i])
      }
    }
    return result
  }
  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.value.length > 0) {
      comboboxStore.openDropdown()
      comboboxStore.updateSelectedOptionIndex()
      setSearchText(event.currentTarget.value)
    } else {
      setSearchText('')
      comboboxStore.closeDropdown()
    }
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
    const filteredOptions = filterEventNames()
    if (filteredOptions.length > 0) {
      return filteredOptions.map((option: HistoricalEvent) => (
        <Combobox.Option
          key={option.id}
          onClick={() => {
            centerMapOnEvent(option.id)
          }}
          value={option.name}
        >
          <Group justify="space-between">
            <Text size="sm">{option.name}</Text>
            <Image
              alt="Historical event flag"
              className={styles['option-flag']}
              src={`/assets/flags/${option.presentCountry?.name}.png`}
            ></Image>
          </Group>
        </Combobox.Option>
      ))
    } else {
      return <Combobox.Empty>Nothing found</Combobox.Empty>
    }
  }
  const renderInputBaseRightSection = () => {
    if (searchText.length > 0) {
      return (
        <CloseButton
          aria-label="Clear value"
          onClick={() => setSearchText('')}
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
          placeholder="Search events"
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

export { EventSearchBar }
