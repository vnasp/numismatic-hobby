import { Suspense, lazy } from 'react'

const FlightPathAnimation = lazy(() => import('./FlightPath'))

export function FlightPath({ className }: { className?: string }) {
  return (
    <Suspense fallback={null}>
      <FlightPathAnimation className={className} />
    </Suspense>
  )
}
