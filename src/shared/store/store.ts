import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

type S = Record<string, unknown>

type Listener<State extends S> = (state: State) => void

type Store<State extends S> = {
  getState: () => State
  setState: (patch: Partial<State>) => void
  subscribe: (fieldName: keyof State, listener: Listener<State>) => () => void
}

export const createStore = <State extends S>(
  initialState: State,
): Store<State> => {
  let currentState = initialState

  const listeners = new Map<keyof State, Set<Listener<State>>>()

  return {
    getState: (): State => currentState,
    setState: (patch) => {
      currentState = { ...currentState, ...patch }
      Object.keys(patch).forEach((key) => {
        listeners.get(key as keyof State)?.forEach((listener) => listener(currentState))
      })
    },
    subscribe: (fieldName, listener) => {
      if (!listeners.has(fieldName)) {
        listeners.set(fieldName, new Set())
      }
      listeners.get(fieldName)!.add(listener)
      return () => listeners.get(fieldName)!.delete(listener)
    },
  }
}

type Snapshot<State extends S> = State[keyof State]

type UseSnapshot<State extends S> = (
  stateFieldName: keyof State,
) => Snapshot<State>

// required React >= 18:
export const snapshotHookCreator = <State extends S>(
  store: Store<State>,
): UseSnapshot<State> => (stateFieldName) => {
  const selector = useCallback((state: State) => state[stateFieldName], [
    stateFieldName,
  ])

  const subscribeToField = useCallback(
    (onStoreChange: () => void) => store.subscribe(stateFieldName, onStoreChange),
    [stateFieldName],
  )

  return useSyncExternalStore(subscribeToField, () => selector(store.getState()))
}

// for React < 18:
export const snapshot17HookCreator = <State extends S>(
  store: Store<State>,
): UseSnapshot<State> => (stateFieldName) => {
  const selector = useCallback((state: State) => state[stateFieldName], [
    stateFieldName,
  ])

  const [snapshot, setSnapshot] = useState<Snapshot<State>>(
    selector(store.getState()),
  )

  useEffect(
    () => store.subscribe(stateFieldName, (state) => setSnapshot(selector(state))),
    [selector, stateFieldName],
  )

  return snapshot
}
