import {
  createContext,
  FC,
  PropsWithChildren,
  useCallback,
  useContext,
  useRef,
  useSyncExternalStore,
} from 'react'

export const createFastContext = <State extends Record<string, unknown>>(
  initialState: State,
) => {
  type FastContextValue = {
    get: () => State
    set: (value: Partial<State>) => void
    subscribe: (callback: () => void) => () => void
  }

  const useFastContextValue = (): FastContextValue => {
    const stateRef = useRef<State>(initialState)

    const get = useCallback(() => stateRef.current, [])

    const subscribers = useRef(new Set<() => void>())

    const set = useCallback((value: Partial<State>) => {
      stateRef.current = { ...stateRef.current, ...value }
      subscribers.current.forEach((callback) => callback())
    }, [])

    const subscribe = useCallback((callback: () => void) => {
      subscribers.current.add(callback)
      return () => subscribers.current.delete(callback)
    }, [])

    return {
      get,
      set,
      subscribe,
    }
  }

  const FastContext = createContext<FastContextValue | null>(null)

  const FastContextProvider: FC<PropsWithChildren> = ({ children }) => (
    <FastContext.Provider value={useFastContextValue()}>
      {children}
    </FastContext.Provider>
  )

  type UseFastContextResult<K extends keyof State> = {
    snapshot: State[K]
    set: (value: State[K]) => void
  }

  const useFastContext = <K extends keyof State>(
    fieldName: K,
  ): UseFastContextResult<K> => {
    const fastContext = useContext(FastContext)
    if (!fastContext) {
      throw new Error('Fast context not found')
    }

    const snapshot = useSyncExternalStore(
      fastContext.subscribe,
      () => fastContext.get()[fieldName],
      () => initialState[fieldName],
    )

    return {
      set: (value: State[K]) =>
        fastContext.set(({ [fieldName]: value } as unknown) as Partial<State>),
      snapshot,
    }
  }

  return {
    FastContextProvider,
    useFastContext,
  }
}
