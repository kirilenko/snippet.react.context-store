import { useAppSelector } from '@modules/redux-counters/store'

import { ReduxCountersState } from './redux-counters.slice'

export const useReduxCountersSelector = (
  stateFieldName: keyof ReduxCountersState,
) => useAppSelector((state) => state.reduxCountersSlice[stateFieldName])
