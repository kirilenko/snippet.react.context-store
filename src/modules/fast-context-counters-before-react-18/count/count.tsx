import { FC } from 'react'

import {
  FastContextCountersBeforeReact18State,
  useFastContextCountersBeforeReact18,
} from '../fast-context-counters.context'

type CountProps = {
  stateFieldName: keyof FastContextCountersBeforeReact18State
}

export const Count: FC<CountProps> = ({ stateFieldName }) => {
  // eslint-disable-next-line no-console
  console.log(
    '%c• FastContextCountersBeforeReact18.Count.render:',
    'color: teal',
    stateFieldName,
  )

  const { snapshot: count } = useFastContextCountersBeforeReact18(
    stateFieldName,
  )

  return (
    <div className="m-4">
      {stateFieldName}: <span className="text-blue-500">{count}</span>
    </div>
  )
}
