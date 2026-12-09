import { useEffect, useId, useRef } from 'react'
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'

/**
 * La ruta de `public/avion-numavia.svg`, con su rizo, en las coordenadas de su
 * `viewBox`.
 */
const ROUTE = 'M4 77 C45 73 83 49 81 29 C79 6 45 16 58 41 S124 64 181 21'

/** El avión, apuntando hacia +x y centrado en el origen. */
const PLANE =
  'M22 2c-1-1-3-.25-4 1l-5 5L3 5 1 7l8 5-4 5-4-.5L0 18l5 2 2 4 1.5-1-.5-4 5-4 5 8 2-2-3-10 5-5q2-3 0-4'
const PLANE_SHAPE = 'translate(13 0) rotate(45) scale(1.33) translate(-12 -12)'

const DURATION = 3.2
/** Despega lento, acelera en el rizo y se posa suave al final. */
const EASE = [0.37, 0.12, 0.28, 1] as const

interface Props {
  className?: string
}

/**
 * El avión de Numavia trazando su ruta sobre el banner.
 *
 * Una sola animación de Motion mueve un progreso de 0 a 1, y de ese número
 * salen las dos cosas que se ven: la estela, que se revela con una máscara
 * (la línea es punteada, y animar su `pathLength` directamente le borraría
 * los puntos), y el avión, que se ubica en el punto de la ruta que
 * corresponde y gira según la tangente, así entra al rizo de costado y sale
 * de él boca arriba.
 *
 * Con «reducir movimiento» se dibuja directamente el final: la ruta completa
 * y el avión posado.
 */
export function FlightPath({ className }: Props) {
  // Los ids de React traen signos (`:`, `«`) que dentro de `url(#…)` no se
  // resuelven igual en todos los navegadores.
  const maskId = `estela-${useId().replace(/[^\w-]/g, '')}`
  const reduceMotion = useReducedMotion()
  const progress = useMotionValue(reduceMotion ? 1 : 0)
  const route = useRef<SVGPathElement>(null)
  const plane = useRef<SVGGElement>(null)

  useEffect(() => {
    const path = route.current
    const node = plane.current
    // jsdom no implementa la geometría de SVG: en los tests no hay vuelo.
    if (!path || !node || typeof path.getTotalLength !== 'function') return

    const length = path.getTotalLength()
    const place = (value: number) => {
      const at = Math.min(Math.max(value, 0), 1) * length
      const point = path.getPointAtLength(at)
      // La tangente se mide hacia atrás al final de la ruta, donde no hay
      // un punto más adelante con el cual compararla.
      const ahead = path.getPointAtLength(Math.min(at + 0.5, length))
      const behind = path.getPointAtLength(Math.max(at - 0.5, 0))
      const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI
      node.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle})`)
    }

    place(progress.get())
    const unsubscribe = progress.on('change', place)
    const flight = reduceMotion
      ? null
      : animate(progress, 1, { duration: DURATION, ease: EASE, delay: 0.35 })

    return () => {
      unsubscribe()
      flight?.stop()
    }
  }, [progress, reduceMotion])

  return (
    <svg className={className} viewBox="-6 -17 230 116" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-6" y="-17" width="230" height="116">
          <motion.path
            d={ROUTE}
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            style={{ pathLength: progress }}
          />
        </mask>
      </defs>

      {/* Trazado invisible del que se lee la geometría del vuelo. */}
      <path ref={route} d={ROUTE} stroke="none" />

      <path
        d={ROUTE}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="5 7"
        mask={`url(#${maskId})`}
      />

      {/* Arranca en el inicio de la ruta, antes de que el efecto la mida. */}
      <g ref={plane} transform="translate(4 77)">
        <path d={PLANE} transform={PLANE_SHAPE} fill="currentColor" />
      </g>
    </svg>
  )
}
