import { createFastContextBeforeReact18 } from '@shared/fast-context'

export type FastContextCountersBeforeReact18State = {
  value1: number
  value2: number
}

export const {
  FastContextProvider: FastContextCountersBeforeReact18Provider,
  useFastContext: useFastContextCountersBeforeReact18,
} = createFastContextBeforeReact18<FastContextCountersBeforeReact18State>({
  value1: 0,
  value2: 0,
})
