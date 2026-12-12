import { useState } from 'react'
import { useShallow } from 'zustand/shallow'

import { ActionIconButton } from '@/components/buttons/action-icon-button/ActionIconButton'
import { SplitMapPinsIcon } from '@/components/icons/SplitMapPinsIcon'
import { useStateStore } from '@/providers/storeProvider'

function ChangeLocationEventsVisibility() {
  const {
    setCurrentMapHistoricalEvents,
    allMapHistoricalEvents,
    locationHistoricalEvents
  } = useStateStore(
    useShallow((state) => ({
      setCurrentMapHistoricalEvents: state.setCurrentMapHistoricalEvents,
      allMapHistoricalEvents: state.allMapHistoricalEvents,
      locationHistoricalEvents: state.locationHistoricalEvents
    }))
  )
  const [showRemainingEvents, setShowRemainingEvents] = useState(true)

  const onClick = () => {
    if (showRemainingEvents) {
      setCurrentMapHistoricalEvents(
        Array.from(locationHistoricalEvents.values())
      )
    } else {
      setCurrentMapHistoricalEvents(Array.from(allMapHistoricalEvents.values()))
    }
    setShowRemainingEvents(!showRemainingEvents)
  }

  return (
    <ActionIconButton
      Icon={SplitMapPinsIcon}
      label={
        showRemainingEvents ? 'Hide remaining events' : 'Show remaining events'
      }
      onClick={onClick}
    />
  )
}

export { ChangeLocationEventsVisibility }
