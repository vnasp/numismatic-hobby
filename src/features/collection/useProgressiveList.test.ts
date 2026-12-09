import { act, renderHook } from '@testing-library/react'
import { useProgressiveList } from './useProgressiveList'

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void

/** Observadores vivos: el test decide cuándo el centinela entra a la vista. */
let observers: { callback: Callback; disconnected: boolean }[] = []

class FakeObserver {
  record: { callback: Callback; disconnected: boolean }
  constructor(callback: Callback) {
    this.record = { callback, disconnected: false }
    observers.push(this.record)
  }
  observe() {}
  disconnect() {
    this.record.disconnected = true
  }
}

function reachEnd() {
  const live = observers.filter((o) => !o.disconnected)
  act(() => live.forEach((o) => o.callback([{ isIntersecting: true }])))
}

const hundred = Array.from({ length: 100 }, (_, i) => i)

function renderList(items: number[], resetKey = '') {
  return renderHook(
    ({ list, key }) => useProgressiveList(list, { step: 40, resetKey: key }),
    { initialProps: { list: items, key: resetKey } },
  )
}

/** Monta el centinela, como lo haría el `ref` del `<div>` al final de la grilla. */
function mountSentinel(result: { current: { sentinel: (node: HTMLElement | null) => void } }) {
  act(() => result.current.sentinel(document.createElement('div')))
}

beforeEach(() => {
  observers = []
  vi.stubGlobal('IntersectionObserver', FakeObserver)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

test('monta la primera tanda y suma otra cada vez que se llega al final', () => {
  const { result } = renderList(hundred)
  mountSentinel(result)
  expect(result.current.visible).toHaveLength(40)
  expect(result.current.hasMore).toBe(true)

  reachEnd()
  expect(result.current.visible).toHaveLength(80)

  reachEnd()
  expect(result.current.visible).toHaveLength(100)
  expect(result.current.hasMore).toBe(false)
})

test('vuelve a la primera tanda al cambiar el filtro', () => {
  const { result, rerender } = renderList(hundred, 'a')
  mountSentinel(result)
  reachEnd()
  expect(result.current.visible).toHaveLength(80)

  rerender({ list: hundred.slice(0, 90), key: 'b' })
  expect(result.current.visible).toHaveLength(40)
})

test('conserva lo montado si la lista cambia pero el filtro no', () => {
  // Marcar una favorita reemplaza la lista: no debe devolver al principio.
  const { result, rerender } = renderList(hundred, 'a')
  mountSentinel(result)
  reachEnd()

  rerender({ list: [...hundred], key: 'a' })
  expect(result.current.visible).toHaveLength(80)
})

test('sin IntersectionObserver monta todo', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const { result } = renderList(hundred)
  expect(result.current.visible).toHaveLength(100)
  expect(result.current.hasMore).toBe(false)
})
