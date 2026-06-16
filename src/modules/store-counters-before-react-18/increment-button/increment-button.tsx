import { FC } from 'react'

import { State, store } from '../store-counters.store'

type IncrementButtonProps = {
  stateFieldName: keyof State
}

export const IncrementButton: FC<IncrementButtonProps> = ({
  stateFieldName,
}) => (
  <button
    className="rounded bg-yellow-500 px-4 py-2 font-bold text-white hover:bg-yellow-700"
    onClick={() => {
      store.setState({ [stateFieldName]: store.getState()[stateFieldName] + 1 })
    }}
    type="button"
  >
    Increment {stateFieldName}
  </button>
)
