import {
  createContext,
  FC,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'

export const createFastContextBeforeReact18 = <
  State extends Record<string, unknown>
>(
  initialState: State,
) => {
  type FastContextValue = {
    get: () => State
    set: (value: Partial<State>) => void
    subscribe: (fieldName: keyof State, callback: () => void) => () => void
  }

  const useFastContextValue = (): FastContextValue => {
    const stateRef = useRef<State>(initialState)

    const get = useCallback(() => stateRef.current, [])

    const subscribers = useRef(new Map<keyof State, Set<() => void>>())

    const set = useCallback((value: Partial<State>) => {
      stateRef.current = { ...stateRef.current, ...value }
      Object.keys(value).forEach((key) => {
        subscribers.current.get(key as keyof State)?.forEach((cb) => cb())
      })
    }, [])

    const subscribe = useCallback(
      (fieldName: keyof State, callback: () => void) => {
        if (!subscribers.current.has(fieldName)) {
          subscribers.current.set(fieldName, new Set())
        }
        subscribers.current.get(fieldName)!.add(callback)
        return () => subscribers.current.get(fieldName)!.delete(callback)
      },
      [],
    )

    return { get, set, subscribe }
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

    // Works fine in React 17 (synchronous rendering).
    // In React 18 concurrent mode (e.g. inside startTransition), React can pause
    // rendering mid-tree. If the store is mutated during that pause, components
    // that already rendered will show the old value while components that render
    // after the pause will show the new value — TEARING.
    const [snapshot, setSnapshot] = useState<State[K]>(
      () => fastContext.get()[fieldName],
    )

    useEffect(
      () =>
        fastContext.subscribe(fieldName, () =>
          setSnapshot(fastContext.get()[fieldName]),
        ),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [fastContext, fieldName],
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
