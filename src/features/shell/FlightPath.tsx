import { useId } from 'react'

const ROUTE = 'M4 77 C45 73 83 49 81 29 C79 6 45 16 58 41 S124 64 181 21'

const PLANE =
  'M22 2c-1-1-3-.25-4 1l-5 5L3 5 1 7l8 5-4 5-4-.5L0 18l5 2 2 4 1.5-1-.5-4 5-4 5 8 2-2-3-10 5-5q2-3 0-4'
const PLANE_SHAPE = 'translate(13 0) rotate(45) scale(1.33) translate(-12 -12)'

/**
 * Dónde queda el avión al aterrizar: el final de la ruta, mirando en la
 * dirección del último tramo (de su punto de control, 124 64, a 181 21).
 */
const LANDED = `translate(181 21) rotate(${(Math.atan2(21 - 64, 181 - 124) * 180) / Math.PI})`

/**
 * El vuelo dura 3,2 s tras una espera de 0,35 s. SMIL no tiene `delay` que
 * congele el primer cuadro, así que la espera va dentro de la animación: un
 * primer tramo lineal que no avanza y después el tramo con la curva de vuelo.
 */
const TIMING = {
  begin: '0s',
  dur: '3.55s',
  fill: 'freeze',
  calcMode: 'spline',
  keyTimes: '0;0.0986;1',
  keySplines: '0 0 1 1;0.37 0.12 0.28 1',
} as const

interface Props {
  className?: string
  /**
   * Vuela una y otra vez, para usarlo como indicador de carga. La espera
   * inicial queda entre vuelo y vuelo: el avión vuelve al punto de partida y
   * sale de nuevo, con la estela borrada.
   */
  loop?: boolean
}

/**
 * El avión que traza su ruta sobre el banner.
 *
 * Anima con SMIL (`<animateMotion>` y `<animate>`), que es del navegador:
 * no carga una librería ni corre JS en cada cuadro, así que no le compite el
 * hilo principal a la grilla que se está montando debajo. El avión y la
 * estela comparten los mismos tiempos y avanzan juntos.
 *
 * SMIL no obedece `prefers-reduced-motion`; por eso con movimiento reducido
 * se dibuja directamente aterrizado, sin elementos de animación.
 */
export function FlightPath({ className, loop = false }: Props) {
  const maskId = `estela-${useId().replace(/[^\w-]/g, '')}`
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  const timing = loop ? { ...TIMING, repeatCount: 'indefinite' } : TIMING

  return (
    <svg className={className} viewBox="-6 -17 230 116" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-6" y="-17" width="230" height="116">
          <path
            d={ROUTE}
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={still ? 0 : 1}
          >
            {!still && <animate attributeName="stroke-dashoffset" values="1;1;0" {...timing} />}
          </path>
        </mask>
      </defs>

      <path
        d={ROUTE}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="5 7"
        mask={`url(#${maskId})`}
      />

      {/* `animateMotion` suma su movimiento a la `transform` del grupo, así
          que mientras vuela el grupo no lleva una propia. */}
      <g transform={still ? LANDED : undefined}>
        {!still && <animateMotion path={ROUTE} rotate="auto" keyPoints="0;0;1" {...timing} />}
        <path d={PLANE} transform={PLANE_SHAPE} fill="currentColor" />
      </g>
    </svg>
  )
}
