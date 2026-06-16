import { FC } from 'react'

import {
  FastContextCountersBeforeReact18State,
  useFastContextCountersBeforeReact18,
} from '../fast-context-counters.context'

type IncrementButtonProps = {
  stateFieldName: keyof FastContextCountersBeforeReact18State
}

export const IncrementButton: FC<IncrementButtonProps> = ({
  stateFieldName,
}) => {
  const { set, snapshot } = useFastContextCountersBeforeReact18(stateFieldName)

  return (
    <button
      className="rounded bg-teal-500 px-4 py-2 font-bold text-white hover:bg-teal-700"
      onClick={() => {
        set(snapshot + 1)
      }}
      type="button"
    >
      Increment {stateFieldName}
    </button>
  )
}
