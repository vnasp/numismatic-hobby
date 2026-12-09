import { useEffect, useState } from 'react'

interface Options {
  /** Cuántos elementos montar de entrada y en cada tanda. */
  step?: number
  /**
   * Cuándo volver a la primera tanda: al cambiar el filtro o el orden. No es
   * la lista misma porque marcar una favorita también la reemplaza, y eso no
   * debe devolver a quien está abajo al principio de la grilla.
   */
  resetKey?: string
  /** Cuánto antes de llegar al final se monta la tanda siguiente. */
  rootMargin?: string
}

/**
 * Monta una lista larga de a tandas a medida que se acerca el final.
 *
 * La colección llega entera en una sola consulta —los filtros, el orden y los
 * recuentos se calculan sobre todas las monedas—, pero montar sus 500+ fichas
 * de una vez bloquea el hilo principal varios segundos. Esto reparte ese
 * trabajo: la primera tanda se ve al instante y las demás se montan cuando el
 * centinela, un elemento al final de la grilla, entra en el margen.
 *
 * Tras cada tanda se vuelve a observar: si el centinela sigue a la vista
 * (pantallas altas, scroll rápido), el observador lo avisa de nuevo y entra
 * otra tanda, cada una en su propia tarea.
 *
 * Sin `IntersectionObserver` (jsdom, navegadores viejos) monta todo.
 */
export function useProgressiveList<T>(
  items: T[],
  { step = 48, resetKey = '', rootMargin = '1200px 0px' }: Options = {},
) {
  const [shown, setShown] = useState({ key: resetKey, count: step })
  // Estado y no ref: el centinela recién aparece cuando hay datos, y el
  // efecto tiene que enterarse para empezar a observarlo.
  const [node, sentinel] = useState<HTMLElement | null>(null)

  // Ajustar el estado al cambiar la clave durante el render, y no en un
  // efecto, evita pintar un cuadro con la cantidad vieja.
  let count = shown.count
  if (shown.key !== resetKey) {
    count = step
    setShown({ key: resetKey, count })
  }

  const supported = typeof IntersectionObserver !== 'undefined'
  const hasMore = supported && count < items.length

  useEffect(() => {
    if (!hasMore || !node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        setShown((current) => ({ ...current, count: current.count + step }))
      },
      { rootMargin },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [node, hasMore, count, step, rootMargin])

  return {
    visible: hasMore ? items.slice(0, count) : items,
    hasMore,
    sentinel,
  }
}
