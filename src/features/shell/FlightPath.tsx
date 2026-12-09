import { useEffect, useId, useRef } from 'react'
import { animate } from 'motion'

const ROUTE = 'M4 77 C45 73 83 49 81 29 C79 6 45 16 58 41 S124 64 181 21'

const PLANE =
  'M22 2c-1-1-3-.25-4 1l-5 5L3 5 1 7l8 5-4 5-4-.5L0 18l5 2 2 4 1.5-1-.5-4 5-4 5 8 2-2-3-10 5-5q2-3 0-4'
const PLANE_SHAPE = 'translate(13 0) rotate(45) scale(1.33) translate(-12 -12)'

const DURATION = 3.2
const EASE = [0.37, 0.12, 0.28, 1] as const

interface Props {
  className?: string
}

export default function FlightPath({ className }: Props) {
  const maskId = `estela-${useId().replace(/[^\w-]/g, '')}`
  const route = useRef<SVGPathElement>(null)
  const trail = useRef<SVGPathElement>(null)
  const plane = useRef<SVGGElement>(null)

  useEffect(() => {
    const path = route.current
    const reveal = trail.current
    const node = plane.current
    if (!path || !reveal || !node || typeof path.getTotalLength !== 'function') return

    const length = path.getTotalLength()
    const draw = (value: number) => {
      const progress = Math.min(Math.max(value, 0), 1)
      reveal.setAttribute('stroke-dashoffset', String(1 - progress))

      const at = progress * length
      const point = path.getPointAtLength(at)
      const ahead = path.getPointAtLength(Math.min(at + 0.5, length))
      const behind = path.getPointAtLength(Math.max(at - 0.5, 0))
      const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI
      node.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle})`)
    }

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      draw(1)
      return
    }

    draw(0)
    const flight = animate(0, 1, { duration: DURATION, ease: EASE, delay: 0.35, onUpdate: draw })
    return () => flight.stop()
  }, [])

  return (
    <svg className={className} viewBox="-6 -17 230 116" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-6" y="-17" width="230" height="116">
          <path
            ref={trail}
            d={ROUTE}
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1}
          />
        </mask>
      </defs>

      <path ref={route} d={ROUTE} stroke="none" />

      <path
        d={ROUTE}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="5 7"
        mask={`url(#${maskId})`}
      />

      <g ref={plane} transform="translate(4 77)">
        <path d={PLANE} transform={PLANE_SHAPE} fill="currentColor" />
      </g>
    </svg>
  )
}
